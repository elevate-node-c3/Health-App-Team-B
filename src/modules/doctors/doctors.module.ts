import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from './doctor.entity';
import { DoctorsController } from './doctors.controller';
import { DoctorsRepository } from './doctors.repository';
import { DoctorsService } from './doctors.service';
import { CustomerModule } from '@modules/customer/customer.module';
import { UsersModule } from '@modules/users';
import { DoctorClinic } from '@database';
import { DoctorClinicWorkingHour } from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { Appointment } from '@modules/appointments/appointment.entity';
import { AppointmentHold } from '@modules/appointment-holds/appointment-hold.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Doctor,DoctorClinic,DoctorClinicWorkingHour,Appointment,AppointmentHold]), CustomerModule, UsersModule],
  controllers: [DoctorsController],
  providers: [DoctorsService, DoctorsRepository,],
  exports: [DoctorsService],
})
export class DoctorsModule {}
