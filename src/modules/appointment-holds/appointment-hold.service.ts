import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AppointmentHoldRepository } from './appointment-hold.repository';
import { CreateAppointmentHoldDto } from './dto';
import { User } from '@modules/users';
import { InjectRepository } from '@nestjs/typeorm';
import { DoctorClinic } from '@database';
import { In, MoreThan, Repository } from 'typeorm';
import {
  DayOfWeek,
  DoctorClinicWorkingHour,
} from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { Appointment } from '@modules/appointments/appointment.entity';
import { AppointmentStatus } from '@common/enums';
import { AppointmentHold, AppointmentHoldStatus } from './appointment-hold.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class AppointmentHoldService {
  constructor(
    @InjectRepository(DoctorClinic)
    private readonly doctorClinicRepository: Repository<DoctorClinic>,

    private readonly appointmentHoldRepository: AppointmentHoldRepository,

    @InjectQueue('appointment-hold-expiration')
    private readonly appointmentHoldQueue: Queue,
  ) {}

  async createHold(dto: CreateAppointmentHoldDto, user: User) {
    if (!user.isVerified) {
      throw new ForbiddenException({ message: 'Email must be verified before creating a hold' });
    }

    return this.doctorClinicRepository.manager.transaction(async (manager) => {
      const doctorClinic = await manager.findOne(DoctorClinic, {
        where: {
          id: dto.doctorClinicId,
          isActive: true,
          doctor: {
            isActive: true,
          },
          clinic: {
            isActive: true,
          },
        },
        relations: {
          doctor: true,
          clinic: true,
        },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!doctorClinic) {
        throw new NotFoundException('Doctor clinic not found');
      }
      const date = new Date(`${dto.appointmentDate}T12:00:00Z`);

      const weekDays: DayOfWeek[] = [
        DayOfWeek.SUNDAY,
        DayOfWeek.MONDAY,
        DayOfWeek.TUESDAY,
        DayOfWeek.WEDNESDAY,
        DayOfWeek.THURSDAY,
        DayOfWeek.FRIDAY,
        DayOfWeek.SATURDAY,
      ];

      const requestedDay = weekDays[date.getUTCDay()];

      const workingHour = await manager.findOne(DoctorClinicWorkingHour, {
        where: {
          doctorClinic: {
            id: doctorClinic.id,
          },
          dayOfWeek: requestedDay,
        },
      });

      if (!workingHour) {
        throw new BadRequestException('Doctor is not working on the selected date');
      }

      const requestedMinutes = this.timeToMinutes(dto.startTime);
      const startMinutes = this.timeToMinutes(workingHour.startTime);
      const endMinutes = this.timeToMinutes(workingHour.endTime);

      if (requestedMinutes < startMinutes || requestedMinutes + doctorClinic.slotDuration > endMinutes) {
        throw new BadRequestException('Selected time is outside doctor working hours');
      }

      if ((requestedMinutes - startMinutes) % doctorClinic.slotDuration !== 0) {
        throw new BadRequestException('Selected time is not a valid appointment slot');
      }

      const appointment = await manager.findOne(Appointment, {
        where: {
          doctorClinic: {
            id: doctorClinic.id,
          },
          appointmentDate: dto.appointmentDate,
          startTime: dto.startTime,
          status: In([AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING]),
        },
      });

      if (appointment) {
        throw new ConflictException('Selected slot is already booked');
      }

      const activeHold = await manager.findOne(AppointmentHold, {
        where: {
          doctorClinic: {
            id: doctorClinic.id,
          },
          appointmentDate: dto.appointmentDate,
          startTime: dto.startTime,
          status: AppointmentHoldStatus.ACTIVE,
          expiresAt: MoreThan(new Date()),
        },
      });

      if (activeHold) {
        throw new ConflictException('Selected slot is temporarily held');
      }

      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      const hold = manager.create(AppointmentHold, {
        user,
        doctorClinic,
        appointmentDate: dto.appointmentDate,
        startTime: dto.startTime,
        price: Number(doctorClinic.fee),
        expiresAt,
        status: AppointmentHoldStatus.ACTIVE,
        extensionUsed: false,
      });

      const savedHold = await manager.save(AppointmentHold, hold);

      const delay = savedHold.expiresAt.getTime() - Date.now();

      await this.appointmentHoldQueue.add(
        'expire-hold',
        {
          holdId: savedHold.id,
        },
        {
          delay,
          jobId: savedHold.id,
        },
      );

      return {
        id: savedHold.id,
        expiresAt: savedHold.expiresAt,
        price: savedHold.price,
      };
    });
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);

    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      throw new BadRequestException('Invalid time format');
    }

    return hours * 60 + minutes;
  }

  async expireHold(holdId: string) {
    const result = await this.appointmentHoldRepository
      .createQueryBuilder('hold')
      .update(AppointmentHold)
      .set({
        status: AppointmentHoldStatus.EXPIRED,
      })
      .where('"id" = :holdId', { holdId })
      .andWhere('"status" = :status', {
        status: AppointmentHoldStatus.ACTIVE,
      })
      .andWhere('"expiresAt" <= NOW()')
      .execute();

    return result.affected ?? 0;
  }

  async extendHoldFor3DS(holdId: string, userId: string) {
    const result = await this.appointmentHoldRepository
      .createQueryBuilder('hold')
      .update(AppointmentHold)
      .set({
        expiresAt: () => `"expiresAt" + INTERVAL '5 minutes'`,
        extensionUsed: true,
      })
      .where('"id" = :holdId', { holdId })
      .andWhere('"user_id" = :userId', { userId })
      .andWhere('"status" = :status', {
        status: AppointmentHoldStatus.ACTIVE,
      })
      .andWhere('"extensionUsed" = false')
      .andWhere('"expiresAt" > NOW()')
      .execute();

    if (!result.affected) {
      throw new ConflictException('Hold cannot be extended');
    }

    const hold = await this.appointmentHoldRepository.getOne({
      id: holdId,
    });

    if (!hold) {
      throw new NotFoundException('Hold not found');
    }

    const job = await this.appointmentHoldQueue.getJob(holdId);

    if (!job) {
      throw new NotFoundException('Expiration job not found');
    }

    const delay = hold.expiresAt.getTime() - Date.now();

    await job.changeDelay(delay);

    return {
      id: hold?.id,
      expiresAt: hold?.expiresAt,
      extensionUsed: hold?.extensionUsed,
    };
  }

  async consumeHold(holdId: string, userId: string) {
    const result = await this.appointmentHoldRepository
      .createQueryBuilder('hold')
      .update(AppointmentHold)
      .set({
        status: AppointmentHoldStatus.CONSUMED,
      })
      .where('"id" = :holdId', { holdId })
      .andWhere('"user_id" = :userId', { userId })
      .andWhere('"status" = :status', {
        status: AppointmentHoldStatus.ACTIVE,
      })
      .andWhere('"expiresAt" > NOW()')
      .execute();

    if (!result.affected) {
      throw new ConflictException('Hold cannot be consumed');
    }

    const hold = await this.appointmentHoldRepository.getOne({
      id: holdId,
    });

    return {
      id: hold?.id,
      status: hold?.status,
      price: hold?.price,
    };
  }
}
