import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { AppointmentHoldsModule } from '@modules/appointment-holds/appointment-holds.module';
import { AppointmentsModule } from '@modules/appointments/appointments.module';
import { StripeService } from './services/stripe.service';
import { CardsModule } from '@modules/card/cards.module';
import { CardService } from '@modules/card/card.service';
import { MessagingModule } from '@infrastructure/messaging/messaging.module';
import { UsersModule } from '@modules/users';

@Module({
  imports: [AppointmentHoldsModule,AppointmentsModule,CardsModule,MessagingModule,UsersModule],
  controllers: [PaymentController],
  providers: [PaymentService,StripeService,CardService],
})
export class PaymentModule {}
