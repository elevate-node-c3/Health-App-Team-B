import { Module } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Refund, RefundRepository } from '@database';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { UsersModule } from '@modules/users';
import { DoctorClinicWorkingHour } from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { FakeRefundProvider } from './refunds/fake-refund.provider';
import { AppointmentEventsListener } from './listeners/appointment-events.listener';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, Refund, DoctorClinicWorkingHour]), UsersModule],
  controllers: [AppointmentsController],
  providers: [
    AppointmentsService,
    AppointmentRepository,
    RefundRepository,
    FakeRefundProvider,
    AppointmentEventsListener,
  ],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
