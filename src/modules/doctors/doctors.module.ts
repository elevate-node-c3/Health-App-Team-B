import { Appointment } from '@database/models/appointment/appointment.entity';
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

@Module({
  imports: [TypeOrmModule.forFeature([Doctor, Appointment,DoctorClinic,DoctorClinicWorkingHour,]), CustomerModule, UsersModule],
  controllers: [DoctorsController],
  providers: [DoctorsService, DoctorsRepository,],
  exports: [DoctorsService],
})
export class DoctorsModule {}
