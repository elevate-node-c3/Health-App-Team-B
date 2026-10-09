import {
  BadRequestException,
  InternalServerErrorException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { StripeService } from './services/stripe.service';
import { AppointmentsService } from '@modules/appointments/appointments.service';
import { PaymentDto } from './dto/payment.dto';
import { CardService } from '../card/card.service';
import { NotificationService } from '@infrastructure/messaging/notification.service';
import { AppointmentHoldRepository } from '@modules/appointment-holds/appointment-hold.repository';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  constructor(
    // @InjectRepository(Hold)
    // private readonly holdRepository: Repository<Hold>,

    private readonly appointmentHoldRepository: AppointmentHoldRepository,
    private readonly appointmentsService: AppointmentsService,
    private readonly stripeService: StripeService,
    private readonly cardService: CardService,
    private readonly notificationService: NotificationService,
  ) {}

  async payment(paymentDto: PaymentDto, userId: string) {
    let card;

    const hold = await this.appointmentHoldRepository.getOne({ user: { id: userId } }, { relations: { user: true } });

    if (!hold) throw new NotFoundException('Hold not found');
    if (hold.expiresAt <= new Date()) throw new BadRequestException('Hold expired');

    if (paymentDto.cardId) {
      card = await this.cardService.getCard(paymentDto.cardId, userId);

      if (!card) throw new NotFoundException('Card not found');

      const now = new Date();

      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear() % 100;

      const expired =
        card.expiryYear < currentYear || (card.expiryYear === currentYear && card.expiryMonth < currentMonth);

      if (expired) throw new BadRequestException('Card expired');
    }

    const paymentIntent = await this.stripeService.payment(
      hold.price,
      paymentDto.paymentMethodId!,
      hold.id,
      paymentDto.idempotencyKey,
    );

    if (paymentIntent.status !== 'succeeded') {
      await this.appointmentHoldRepository.delete(hold);
      this.notificationService.emit('payment.failed', {
        holdId: hold.id,
        userId,
        price: hold.price,
      });
      throw new BadRequestException('Payment failed');
    }
    this.notificationService.emit('payment.succeeded', {
      paymentId: paymentIntent.id,
      userId,
      holdId: hold.id,
      price: hold.price,
    });

    if (paymentDto.saveCard) await this.createNewCard(paymentDto, userId);

    if (card) {
      await this.cardService.defaultCard(paymentDto.cardId!, userId);
    }

    return {
      message: 'success',
      statusCode: 200,
    };
  }

  async handleSuccessfulPayment(paymentIntent: Stripe.PaymentIntent) {
    const holdId = paymentIntent.metadata.holdId;

    if (!holdId) return;

    const hold = await this.appointmentHoldRepository.getOne(
      { id: holdId },
      { relations: { user: true, doctorClinic: { doctor: true } } },
    );

    if (!hold) return;

    const appointmentDate = String(hold.appointmentDate).slice(0, 10);

    const startsAt = new Date(`${appointmentDate}T${hold.startTime}`);

    const [hour, minute] = String(hold.startTime).split(':').map(Number);

    const endTotalMinutes = hour * 60 + minute + 30;

    const endTime = `${String(Math.floor(endTotalMinutes / 60) % 24).padStart(2, '0')}:${String(endTotalMinutes % 60).padStart(2, '0')}:00`;

    const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);

    const appointment = await this.appointmentsService.createNewAppointment({
      user: { id: hold.user.id },
      doctor: { id: hold.doctorClinic.doctor.id },
      doctorClinic: { id: hold.doctorClinic.id },
      appointmentDate: hold.appointmentDate,
      startTime: hold.startTime,
      endTime,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      paidAmount: hold.price.toString(),
      paymentId: paymentIntent.id,
    });

    this.notificationService.emit('appointment.booked', {
      eventId: `appointment.booked:${appointment.id}`,
      appointmentId: appointment.id,
      userId: hold.user.id,
      doctorId: hold.doctorClinic.doctor.id,
      email: hold.user.email,
      doctorName: hold.doctorClinic.doctor.fullName,
      startsAt: startsAt.toISOString(),
    });

    await this.appointmentHoldRepository.delete({ id: hold.id });
  }

  async createNewCard(paymentDto: PaymentDto, userId: string) {
    if (!paymentDto.card) throw new BadRequestException('Card details are required');

    if (!paymentDto.paymentMethodId) throw new BadRequestException('Payment method ID is required');

    const existingCard = await this.cardService.getCardByGatewayToken(paymentDto.paymentMethodId, userId);

    if (existingCard) throw new BadRequestException('Card already saved');

    const customer = await this.stripeService.getOrCreateStripeCustomer(userId);

    await this.stripeService.attachPaymentMethod(paymentDto.paymentMethodId, customer);

    const newCard = await this.cardService.createNewCard(paymentDto.card, paymentDto.paymentMethodId, userId);

    if (!newCard) throw new InternalServerErrorException('Failed to save the card. Please try again.');

    return {
      message: 'card created successfuly',
      statusCode: 200,
    };
  }
}
