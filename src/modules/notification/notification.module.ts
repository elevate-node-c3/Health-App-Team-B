import { Module } from '@nestjs/common';
import { NotificationListenerController } from './notification.listener';
import { NotificationEmailService } from './services/email.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NotificationRepository } from './notification.repository';
import { NotificationService } from './services/notification.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './notification.entity';
import { NotificationsController } from './notifications.controller';
import { UsersModule } from '@modules/users';
import { PushService } from './services/push.service';
import { ReminderService } from './services/reminder.service';
import { BullModule } from '@nestjs/bullmq';
import {
  NotificationService as RabbitMqPublisher,
} from '@infrastructure/messaging/notification.service';
import { ReminderProcessor } from './reminder.processor';
import { AppointmentsModule } from '@modules/appointments/appointments.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
      BullModule.registerQueue({
    name: 'reminder-queue',
  }),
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
    UsersModule,
    AppointmentsModule
  ],

  controllers: [NotificationsController,NotificationListenerController],

  providers: [NotificationEmailService, NotificationRepository, NotificationService,PushService,ReminderService,RabbitMqPublisher,ReminderProcessor],
})
export class NotificationModule {}
