import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './appointment.entity';
import { BaseRepository } from '@common';
import {
  DayOfWeek,
  DoctorClinicWorkingHour,
} from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { HoldDto } from './dto/hold.dto';

@Injectable()
export class AppointmentRepository extends BaseRepository<Appointment> {
  constructor(
    @InjectRepository(Appointment) appointmentRepo: Repository<Appointment>,
    @InjectRepository(DoctorClinicWorkingHour)
    private readonly workingHourRepo: Repository<DoctorClinicWorkingHour>,
  ) {
    super(appointmentRepo);
  }

  findOwnedWithDetails(appointmentId: string, userId: string) {
    return this.getOne(
      { id: appointmentId, user: { id: userId } },
      { relations: { doctor: true, doctorClinic: { clinic: true } } },
    );
  }

  findWorkingHour(doctorClinicId: string, dayOfWeek: DayOfWeek) {
    return this.workingHourRepo.findOne({ where: { doctorClinic: { id: doctorClinicId }, dayOfWeek } });
  }
  
  createNewAppointment(appointment:HoldDto){
    return this.create(appointment)
  }

}





