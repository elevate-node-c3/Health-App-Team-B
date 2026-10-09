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
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NotificationService as RabbitMqPublisher } from '@infrastructure/messaging/notification.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment, Refund, DoctorClinicWorkingHour]),
    UsersModule,
    ClientsModule.register([
      {
        name: 'NOTIFICATION-SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          queue: 'notifications-queue',
        },
      },
    ]),
  ],
  controllers: [AppointmentsController],
  providers: [
    AppointmentsService,
    AppointmentRepository,
    RefundRepository,
    FakeRefundProvider,
    AppointmentEventsListener,
    RabbitMqPublisher
  ],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
