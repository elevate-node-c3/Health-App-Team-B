import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Between, FindOptionsWhere, In, LessThanOrEqual, MoreThan, MoreThanOrEqual, Raw, Repository } from 'typeorm';
import { Doctor } from './doctor.entity';
import { BaseRepository } from '@shared/repositories';
import { FilterDoctorDto } from '@modules/doctors/dto/filter-doctor.dto';
import { DoctorClinic } from '@database/models';
import { AppointmentStatus } from '@common/enums/clinics/appointment.enum';
import {
  DayOfWeek,
  DoctorClinicWorkingHour,
} from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { Appointment } from '@modules/appointments/appointment.entity';
import { AppointmentHold, AppointmentHoldStatus } from '@modules/appointment-holds/appointment-hold.entity';
import { DoctorSpecialization } from '@common/enums';

@Injectable()
export class DoctorsRepository extends BaseRepository<Doctor> {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,

    @InjectRepository(Appointment)
    private readonly appointmentRepo: Repository<Appointment>,

    @InjectRepository(DoctorClinic)
    private readonly doctorClinicRepo: Repository<DoctorClinic>,

    @InjectRepository(DoctorClinicWorkingHour)
    private readonly workingHourRepo: Repository<DoctorClinicWorkingHour>,

    @InjectRepository(AppointmentHold)
    private readonly appointmentHoldRepo: Repository<AppointmentHold>,
  ) {
    super(doctorRepo);
  }

  async findFiltered(dto: FilterDoctorDto): Promise<[Doctor[], number]> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const where: FindOptionsWhere<Doctor> = { isActive: true };
    if (dto.specialization) where.specialization = dto.specialization;
    if (dto.title) where.title = dto.title;
    if (dto.gender) where.gender = dto.gender;
    if (dto.minRating !== undefined) where.ratingAvg = MoreThanOrEqual(dto.minRating);

    // buildClinicFilter returns undefined when no clinic filter is set,
    // so doctors without clinics still show up in that case
    const clinicFilter = this.buildClinicFilter(dto);
    if (clinicFilter) where.doctorClinics = clinicFilter;

    return this.doctorRepo.findAndCount({
      where,
      order: { ratingAvg: { direction: 'DESC', nulls: 'LAST' }, id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  private buildClinicFilter(dto: FilterDoctorDto): FindOptionsWhere<DoctorClinic> | undefined {
    const hasClinicFilter =
      dto.placeType || dto.governorate || dto.city || dto.minPrice !== undefined || dto.maxPrice !== undefined;

    if (!hasClinicFilter) return undefined;

    return {
      isActive: true,
      fee: this.range(dto.minPrice, dto.maxPrice),
      clinic: {
        isActive: true,
        placeType: dto.placeType,
        clinicLocations: this.locationFilter(dto),
      },
    };
  }

  private range(min?: number, max?: number) {
    if (min !== undefined && max !== undefined) return Between(min, max);
    if (min !== undefined) return MoreThanOrEqual(min);
    if (max !== undefined) return LessThanOrEqual(max);
    return undefined;
  }

  private locationFilter({ governorate, city }: FilterDoctorDto) {
    if (!governorate && !city) return undefined;

    const location = {
      ...(governorate && { governorate }),
      ...(city && { city }),
    };

    return Raw((alias) => `${alias} @> CAST(:location AS jsonb)`, {
      location: JSON.stringify([location]),
    });
  }

  async getTopDoctors() {
    const doctors = await this.doctorRepo
      .createQueryBuilder('doctor')
      .innerJoinAndSelect('doctor.doctorClinics', 'doctorClinic', 'doctorClinic.isActive = :active', {
        active: true,
      })
      .innerJoinAndSelect('doctorClinic.clinic', 'clinic', 'clinic.isActive = :active', {
        active: true,
      })
      .where('doctor.isActive = :active', { active: true })
      .orderBy('doctor.ratingAvg', 'DESC', 'NULLS LAST')
      .addOrderBy('doctor.patientsCount', 'DESC')
      .addOrderBy('doctor.id', 'ASC')
      .addOrderBy('doctorClinic.fee', 'ASC')
      .take(10)
      .getMany();

    return doctors.map((doctor) => {
      const doctorClinic = doctor.doctorClinics[0];

      return {
        id: doctor.id,
        name: doctor.fullName,
        photoUrl: doctor.photoUrl,
        title: doctor.title,
        specialization: doctor.specialization,
        rating: Number(doctor.ratingAvg),
        fee: Number(doctorClinic.fee),
        clinic: {
          id: doctorClinic.clinic.id,
          name: doctorClinic.clinic.name,
          location: doctorClinic.clinic.clinicLocations,
        },
      };
    });
  }

  async getUpcomingAppointment(userId: string) {
    return this.appointmentRepo
      .createQueryBuilder('appointment')

      .leftJoinAndSelect('appointment.doctor', 'doctor')

      .leftJoinAndSelect('appointment.doctorClinic', 'doctorClinic')

      .leftJoinAndSelect('doctorClinic.clinic', 'clinic')

      .where('appointment.user_id = :userId', {
        userId,
      })

      .andWhere('appointment.appointmentDate >= CURRENT_DATE')

      .andWhere('appointment.status IN (:...statuses)', {
        statuses: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
      })

      .orderBy('appointment.appointmentDate', 'ASC')
      .addOrderBy('appointment.startTime', 'ASC')

      .getOne();
  }

  async getDoctorProfile(doctorId: string) {
    const doctor = await this.getOne(
      {
        id: doctorId,
        isActive: true,
      },
      {
        relations: {
          doctorClinics: {
            clinic: true,
          },
        },
      },
    );

    if (!doctor) {
      return null;
    }

    const clinics = doctor.doctorClinics.map((doctorClinic) => {
      return {
        id: doctorClinic.clinicId,
        name: doctorClinic.clinic.name,
        fee: Number(doctorClinic.fee),
      };
    });

    return {
      id: doctor.id,
      name: doctor.fullName,
      photoUrl: doctor.photoUrl,
      title: doctor.title,
      specialization: doctor.specialization,
      university: doctor.university,
      patientsCount: doctor.patientsCount,
      yearsExperience: doctor.yearsExperience,
      rating: Number(doctor.ratingAvg),
      clinics,
    };
  }

  async getDoctorAvailability(doctorId: string, clinicId: string, from: string, to: string) {
    const doctorClinic = await this.doctorClinicRepo.findOne({
      where: {
        doctor: {
          id: doctorId,
          isActive: true,
        },
        clinic: {
          id: clinicId,
        },
        isActive: true,
      },
    });

    if (!doctorClinic) {
      return null;
    }

    const workingHours = await this.workingHourRepo.find({
      where: {
        doctorClinic: {
          id: doctorClinic.id,
        },
      },
    });

    const appointments = await this.appointmentRepo.find({
      where: {
        doctorClinic: {
          id: doctorClinic.id,
        },
        appointmentDate: Between(from, to),
        status: In([AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED]),
      },
    });

    const activeHolds = await this.appointmentHoldRepo.find({
      where: {
        doctorClinic: {
          id: doctorClinic.id,
        },
        appointmentDate: Between(from, to),
        status: AppointmentHoldStatus.ACTIVE,
        expiresAt: MoreThan(new Date()),
      },
    });

    const currentDate = new Date(from);
    const endDate = new Date(to);
    const days: Date[] = [];
    while (currentDate <= endDate) {
      days.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const weekDays: DayOfWeek[] = [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
    ];

    const daysResult: object[] = [];
    const now = new Date();

    const cairoTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(now);

    const cairoDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
    }).format(now);

    days.forEach((day) => {
      const currentDayOfWeek = weekDays[day.getDay()];
      const workingHour = workingHours.find((workingHour) => {
        return workingHour.dayOfWeek === currentDayOfWeek;
      });

      const morning: object[] = [];
      const afternoon: object[] = [];
      const night: object[] = [];
      const date = day.toISOString().split('T')[0];

      if (!workingHour) {
        daysResult.push({ date, dayOfWeek: currentDayOfWeek, morning, afternoon, night });
        return;
      }

      const startMinutes = timeByMinutes(workingHour.startTime);
      const endMinutes = timeByMinutes(workingHour.endTime);

      for (
        let minutes = startMinutes;
        minutes + doctorClinic.slotDuration <= endMinutes;
        minutes += doctorClinic.slotDuration
      ) {
        const time = minutesToTime(minutes);

        const isPast = date === cairoDate && time < cairoTime;
        if (isPast) {
          continue;
        }

        const isTaken =
          appointments.some((appointment) => {
            return appointment.appointmentDate === date && normalizeTime(appointment.startTime) === time;
          }) ||
          activeHolds.some((hold) => {
            return hold.appointmentDate === date && normalizeTime(hold.startTime) === time;
          });

        if (minutes < 12 * 60) {
          morning.push({
            time,
            status: isTaken ? 'taken' : 'available',
          });
        } else if (minutes < 17 * 60) {
          afternoon.push({
            time,
            status: isTaken ? 'taken' : 'available',
          });
        } else {
          night.push({
            time,
            status: isTaken ? 'taken' : 'available',
          });
        }
      }

      daysResult.push({ date, dayOfWeek: currentDayOfWeek, morning, afternoon, night });
    });

    function normalizeTime(time: string) {
      return time.slice(0, 5);
    }

    function timeByMinutes(time: string) {
      const [hours, minutes] = time.split(':');

      const hourNumber = Number(hours);
      const minuteNumber = Number(minutes);

      const totalMinutes = hourNumber * 60 + minuteNumber;

      return totalMinutes;
    }

    function minutesToTime(totalMinutes: number) {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }

    return {
      clinicId: doctorClinic.clinicId,
      fee: Number(doctorClinic.fee),
      days: daysResult,
    };
  }

  async getAvailability( specialty: DoctorSpecialization,date: string ) {
    const doctors = await this.doctorRepo.find({
      where: {
        specialization: specialty,
        isActive: true,
      },
      relations: {
        doctorClinics: {
          clinic: true,
        },
      },
    });

    const result = [];

    for (const doctor of doctors) {
      for (const doctorClinic of doctor.doctorClinics) {
        if (!doctorClinic.isActive || !doctorClinic.clinic.isActive) {
          continue;
        }

        const availability = await this.getDoctorAvailability(
          doctor.id,
          doctorClinic.clinicId,
          date,
          date,
        );

        if (!availability) continue;

        const availableSlots = availability.days
          .flatMap((day: any) => [
            ...day.morning,
            ...day.afternoon,
            ...day.night,
          ])
          .filter((slot: any) => slot.status === 'available');

        if (availableSlots.length === 0) continue;

        result.push({
          doctorId: doctor.id,
          doctorName: doctor.fullName,
          specialization: doctor.specialization,
          clinicId: doctorClinic.clinicId,
          clinicName: doctorClinic.clinic.name,
          fee: Number(doctorClinic.fee),
          date,
          slots: availableSlots,
        });
      }
    }

    return result;
  }

}
