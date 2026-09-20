import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Appointment } from './appointment.entity';
import { AppointmentStatus } from './appointment.enum';
import { AbstractRepository } from '../abstract.repository';

@Injectable()
export class AppointmentRepository extends AbstractRepository<Appointment>  {
  constructor(
    @InjectRepository(Appointment) appointmentRepo: Repository<Appointment>,
  ) {
     super(appointmentRepo);
  }


  async getUpcomingAppointment(userId: string) {
    return this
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