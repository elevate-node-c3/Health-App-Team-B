import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NotificationService } from './notification.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'NOTIFICATION-SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'],
          // queue: 'favorites-queue',
          queue: 'notifications-queue',
        },
      },
    ]),
  ],
   controllers: [],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class MessagingModule {}