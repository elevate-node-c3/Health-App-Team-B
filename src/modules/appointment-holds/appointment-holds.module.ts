import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppointmentHold } from './appointment-hold.entity';
import { AppointmentHoldService } from './appointment-hold.service';
import { AppointmentHoldRepository } from './appointment-hold.repository';
import { DoctorClinic } from '@database';
import { DoctorClinicWorkingHour } from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { Appointment } from '@modules/appointments/appointment.entity';
import { AppointmentHoldController } from './appointment-hold.controller';
import { UsersModule } from '@modules/users';
import { BullModule } from '@nestjs/bullmq';
import { AppointmentHoldProcessor } from './appointment-hold.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'appointment-hold-expiration',
    }),
    UsersModule,
    TypeOrmModule.forFeature([AppointmentHold, DoctorClinic, DoctorClinicWorkingHour, Appointment]),
  ],
  controllers: [AppointmentHoldController],
  providers: [AppointmentHoldService, AppointmentHoldRepository,AppointmentHoldProcessor],
  exports: [AppointmentHoldService,AppointmentHoldRepository],
})
export class AppointmentHoldsModule {}
