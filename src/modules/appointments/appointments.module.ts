import { Module } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Refund, RefundRepository } from '@database';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { UsersModule } from '@modules/users';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, Refund]), UsersModule],
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AppointmentRepository, RefundRepository],
})
export class AppointmentsModule {}
