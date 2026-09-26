import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './appointment.entity';
import { BaseRepository } from '@common';

@Injectable()
export class AppointmentRepository extends BaseRepository<Appointment>  {
  constructor(
    @InjectRepository(Appointment) appointmentRepo: Repository<Appointment>,
  ) {
     super(appointmentRepo);
  }



}