import { Module } from '@nestjs/common';
 import { NotificationListenerController } from './notification.listener';
import { NotificationEmailService } from './services/email.service';
import { ClientsModule, Transport } from '@nestjs/microservices';



@Module({
  imports: [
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

  controllers: [
    
    NotificationListenerController, 
  ],

  providers: [
    
    NotificationEmailService
  ],
})
export class AppModule {}