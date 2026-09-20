import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Raw, Repository } from 'typeorm';
import { Doctor } from './doctor.entity';
import { BaseRepository } from '@shared/repositories';
import { FilterDoctorDto } from '@modules/doctors/dto/filter-doctor.dto';
import { DoctorClinic } from '@database/models';
import { AppointmentStatus } from '@database/models/appointment/appointment.enum';

@Injectable()
export class DoctorsRepository extends BaseRepository<Doctor> {
  constructor(@InjectRepository(Doctor) private readonly doctorRepo: Repository<Doctor>) {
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
    return this.doctorRepo
      .createQueryBuilder('appointment')

      .leftJoinAndSelect('appointment.doctor', 'doctor')

      .leftJoinAndSelect(
        'appointment.doctorClinic',
        'doctorClinic',
      )

      .leftJoinAndSelect(
        'doctorClinic.clinic',
        'clinic',
      )

      .leftJoinAndSelect(
        'clinic.city',
        'city',
      )

      .leftJoinAndSelect(
        'clinic.governorate',
        'governorate',
      )

      .where('appointment.user_id = :userId', {
        userId,
      })

      .andWhere('appointment.appointmentDate >= CURRENT_DATE')

      .andWhere('appointment.status IN (:...statuses)', {
        statuses: [
          AppointmentStatus.PENDING,
          AppointmentStatus.CONFIRMED,
        ],
      })

      .orderBy('appointment.appointmentDate', 'ASC')
      .addOrderBy('appointment.startTime', 'ASC')

      .getOne();
  }
}