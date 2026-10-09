import { BadRequestException, ConflictException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { DataSource, IsNull, QueryFailedError } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AppointmentStatus, CANCELLATION_TOAST, CancellationType, CancelledBy, RefundStatus } from '@common/enums';
import { CancellationQuote } from '@common/constant/appointments/cancellation-quote.constant';
import { Refund, RefundRepository } from '@database';
import { DayOfWeek } from '@database/models/DoctorClinicWorkingHour/DoctorClinicWorkingHour/DoctorClinicWorkingHour.entity';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { CancelAppointmentDto, RescheduleAppointmentDto } from './dto';
import {
  AppointmentCancelledEvent,
  AppointmentRescheduledEvent,
  RefundIssuedEvent,
  RefundSettledEvent,
} from './events';
import { PolicyRefusal } from './policies/policy-refusal.enum';
import {
  BOOKING_HORIZON_MS,
  CANCELLATION_GRACE_MS,
  FREE_CANCELLATION_WINDOW_MS,
  MINUTE_MS,
  RESCHEDULE_WINDOW_MS,
} from './policies/policy.constant';
import { FakeRefundProvider } from './refunds/fake-refund.provider';
import { HoldDto } from './dto/hold.dto';
import { NotificationService as RabbitMqPublisher } from '@infrastructure/messaging/notification.service';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    private readonly refundRepository: RefundRepository,
    private readonly refundProvider: FakeRefundProvider,
    private readonly eventEmitter: EventEmitter2,
    private readonly dataSource: DataSource,
    private readonly rabbitMqPublisher: RabbitMqPublisher,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async createNewAppointment(dataOfAppointment: HoldDto) {
    return await this.appointmentRepository.createNewAppointment(dataOfAppointment);
  }

  async isReminderStillValid(appointmentId: string, userId: string, expectedStartsAt: string): Promise<boolean> {
    const appointment = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);

    if (!appointment) return false;

    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      return false;
    }

    const expectedTime = new Date(expectedStartsAt).getTime();

    return Number.isFinite(expectedTime) && appointment.startsAt.getTime() === expectedTime;
  }

  async previewCancel(userId: string, appointmentId: string) {
    const appointment = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!appointment) {
      throw new NotFoundException(PolicyRefusal.APPOINTMENT_NOT_FOUND);
    }

    const now = new Date();
    this.checkCanCancel(appointment, now);
    const cancellationType = this.getCancelType(appointment.startsAt, now);

    // Save what we are promising, for 2 minutes. Redis deletes the key by itself when it expires.
    const quoteId = randomUUID();
    const quote: CancellationQuote = {
      userId,
      appointmentId,
      cancellationType,
      appointmentStartsAt: appointment.startsAt.toISOString(),
    };

    await this.cache.set(this.quoteKey(quoteId), quote, CANCELLATION_GRACE_MS);

    return {
      quoteId,
      expiresAt: new Date(now.getTime() + CANCELLATION_GRACE_MS),
      cancellationType, // Full Refund or No Refund, for display
      refundAmount: cancellationType === CancellationType.FREE ? Number(appointment.paidAmount ?? 0) : 0,
      appointment: {
        id: appointment.id,
        doctorName: appointment.doctor.fullName,
        clinicName: appointment.doctorClinic.clinic.name,
        startsAt: appointment.startsAt, // exact moment (UTC), for calculations
        date: appointment.appointmentDate, // "2026-09-27", Cairo local, for display
        time: appointment.startTime.slice(0, 5), // "10:30", Cairo local, for display
      },
    };
  }

  async cancel(userId: string, appointmentId: string, dto: CancelAppointmentDto) {
    const appointment = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!appointment) throw new NotFoundException(PolicyRefusal.APPOINTMENT_NOT_FOUND);

    const now = new Date();
    this.checkCanCancel(appointment, now);

    const { cancellationType, quoteHonoured } = await this.getFinalCancelType(appointment, userId, dto.quoteId, now);

    const refund = await this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        Appointment,
        { id: appointment.id, status: AppointmentStatus.CONFIRMED, startsAt: appointment.startsAt },
        {
          status: AppointmentStatus.CANCELLED,
          cancelledAt: now,
          cancelledBy: CancelledBy.PATIENT,
          cancellationType,
          cancellationQuoteHonoured: quoteHonoured,
        },
      );

      if (result.affected === 0) throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);

      const paid = Number(appointment.paidAmount ?? 0);
      if (cancellationType === CancellationType.FREE && paid > 0) {
        return manager.save(
          Refund,
          manager.create(Refund, { appointment: { id: appointment.id }, amount: paid.toFixed(2) }),
        );
      }
      return null;
    });

    this.eventEmitter.emit(
      'appointment.cancelled',
      new AppointmentCancelledEvent(
        appointment.id,
        userId,
        appointment.doctorClinic.id,
        appointment.startsAt,
        cancellationType,
        now,
      ),
    );

    if (refund) await this.sendRefund(refund, appointment);

    const latest = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!latest || latest.status !== AppointmentStatus.CANCELLED) {
      throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);
    }

    return this.toCancelResponse(latest);
  }

  async reschedule(userId: string, appointmentId: string, dto: RescheduleAppointmentDto) {
    const appointment = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!appointment) throw new NotFoundException(PolicyRefusal.APPOINTMENT_NOT_FOUND);

    const newStartsAt = new Date(dto.newStartsAt);
    const now = new Date();
    this.checkCanReschedule(appointment, newStartsAt, now);
    await this.checkSlotOffered(appointment, newStartsAt);

    const duration = appointment.endsAt.getTime() - appointment.startsAt.getTime();
    const newEndsAt = new Date(newStartsAt.getTime() + duration);
    const start = this.toCairoDateAndTime(newStartsAt);
    const end = this.toCairoDateAndTime(newEndsAt);

    try {
      const affected = await this.appointmentRepository.updateAll(
        {
          id: appointment.id,
          status: AppointmentStatus.CONFIRMED,
          startsAt: appointment.startsAt,
          rescheduledAt: IsNull(),
        },
        {
          startsAt: newStartsAt,
          endsAt: newEndsAt,
          appointmentDate: start.date,
          startTime: start.time,
          endTime: end.time,
          rescheduledAt: now,
          previousStartsAt: appointment.startsAt,
        },
      );

      if (affected === 0) throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as any)?.code === '23505') {
        throw new ConflictException(PolicyRefusal.SLOT_TAKEN);
      }
      throw error;
    }

    this.eventEmitter.emit(
      'appointment.rescheduled',
      new AppointmentRescheduledEvent(
        appointment.id,
        userId,
        appointment.doctorClinic.id,
        appointment.startsAt,
        newStartsAt,
        now,
      ),
    );

    const latest = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!latest || latest.startsAt.getTime() !== newStartsAt.getTime()) {
      throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);
    }

    void this.rabbitMqPublisher
      .emit('appointment.rescheduled', {
        eventId: `appointment.rescheduled:${appointment.id}:${newStartsAt.getTime()}`,
        appointmentId: appointment.id,
        userId,
        doctorName: latest.doctor.fullName,
        startsAt: latest.startsAt.toISOString(),
      })
      .catch((error) => {
        this.logger.error(
          'Failed to publish appointment.rescheduled',
          error instanceof Error ? error.stack : String(error),
        );
      });

    return this.toRescheduleResponse(latest);
  }

  async settleRefund(refundId: string) {
    const settledAt = new Date();
    const affected = await this.refundRepository.updateAll(
      { id: refundId, status: RefundStatus.PENDING },
      { status: RefundStatus.SETTLED, settledAt },
    );
    if (affected === 0) return;

    this.eventEmitter.emit('refund.settled', new RefundSettledEvent(refundId, settledAt));
  }

  private checkCanCancel(appointment: Appointment, now: Date) {
    switch (appointment.status) {
      case AppointmentStatus.CANCELLED:
        throw new ConflictException(PolicyRefusal.ALREADY_CANCELLED);
      case AppointmentStatus.COMPLETED:
        throw new ConflictException(PolicyRefusal.ALREADY_COMPLETED);
      case AppointmentStatus.NO_SHOW:
        throw new ConflictException(PolicyRefusal.MARKED_NO_SHOW);
      case AppointmentStatus.PENDING:
        throw new ConflictException(PolicyRefusal.PAYMENT_IN_PROGRESS);
    }

    // Confirmed, but the clock decides if it already started — even if the completion job has not run yet.
    if (appointment.startsAt.getTime() <= now.getTime()) {
      throw new ConflictException(PolicyRefusal.ALREADY_STARTED);
    }
  }

  private checkCanReschedule(appointment: Appointment, newStartsAt: Date, now: Date) {
    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      throw new ConflictException(PolicyRefusal.NOT_RESCHEDULABLE_STATUS);
    }

    if (appointment.rescheduledAt) {
      throw new ConflictException(PolicyRefusal.ALREADY_RESCHEDULED);
    }

    if (appointment.startsAt.getTime() - now.getTime() < RESCHEDULE_WINDOW_MS) {
      throw new ConflictException(PolicyRefusal.TOO_LATE_TO_RESCHEDULE);
    }

    if (newStartsAt.getTime() <= now.getTime()) {
      throw new ConflictException(PolicyRefusal.SLOT_IN_PAST);
    }

    if (newStartsAt.getTime() - now.getTime() > BOOKING_HORIZON_MS) {
      throw new ConflictException(PolicyRefusal.SLOT_OUT_OF_RANGE);
    }

    if (newStartsAt.getTime() === appointment.startsAt.getTime()) {
      throw new ConflictException(PolicyRefusal.SAME_SLOT);
    }
  }

  // The new time must be a real slot: an active doctor at an active clinic, inside that day's
  // working hours, and on the slot grid
  private async checkSlotOffered(appointment: Appointment, newStartsAt: Date) {
    const { doctor, doctorClinic } = appointment;

    const bookable = doctor.isActive && doctorClinic.isActive && doctorClinic.clinic.isActive;
    if (!bookable) throw new BadRequestException(PolicyRefusal.SLOT_NOT_OFFERED);

    const newStart = this.toCairoDateAndTime(newStartsAt);
    const workingHour = await this.appointmentRepository.findWorkingHour(doctorClinic.id, newStart.dayOfWeek);
    if (!workingHour) throw new BadRequestException(PolicyRefusal.SLOT_NOT_OFFERED);

    const slotStart = this.toMinutes(newStart.time);
    const dayStart = this.toMinutes(workingHour.startTime);
    const dayEnd = this.toMinutes(workingHour.endTime);

    const onWholeMinute = newStartsAt.getTime() % MINUTE_MS === 0;
    const insideHours = slotStart >= dayStart && slotStart + doctorClinic.slotDuration <= dayEnd;
    const onSlotGrid = (slotStart - dayStart) % doctorClinic.slotDuration === 0;

    if (!onWholeMinute || !insideHours || !onSlotGrid) {
      throw new BadRequestException(PolicyRefusal.SLOT_NOT_OFFERED);
    }
  }

  // The grace period: a quote from the preview wins if it is still in Redis (not expired),
  // belongs to this user and appointment, and was calculated for the appointment's current time.
  private async getFinalCancelType(appointment: Appointment, userId: string, quoteId: string | undefined, now: Date) {
    const quote = quoteId ? await this.cache.get<CancellationQuote>(this.quoteKey(quoteId)) : undefined;

    if (
      quote &&
      quote.userId === userId &&
      quote.appointmentId === appointment.id &&
      quote.appointmentStartsAt === appointment.startsAt.toISOString() // toISOString() is exact, so comparing strings is safe
    ) {
      return { cancellationType: quote.cancellationType, quoteHonoured: true };
    }

    return { cancellationType: this.getCancelType(appointment.startsAt, now), quoteHonoured: false };
  }

  private async sendRefund(refund: Refund, appointment: Appointment) {
    try {
      const { providerRefundId } = await this.refundProvider.refund(appointment.paymentId, refund.amount, refund.id);
      await this.refundRepository.updateOne({ id: refund.id }, { providerRefundId, attempts: refund.attempts + 1 });
      this.eventEmitter.emit(
        'refund.issued',
        new RefundIssuedEvent(refund.id, appointment.id, refund.amount, providerRefundId),
      );
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Refund ${refund.id} failed: ${reason}`);
      await this.refundRepository.updateOne(
        { id: refund.id },
        { status: RefundStatus.FAILED, failureReason: reason, attempts: refund.attempts + 1 },
      );
    }
  }

  // Called after the appointment is cancelled, so it can read the refund from the database.
  private async toCancelResponse(appointment: Appointment) {
    const refund = await this.refundRepository.getOne({ appointment: { id: appointment.id } });

    return {
      message: CANCELLATION_TOAST[appointment.cancellationType as CancellationType],
      appointmentId: appointment.id,
      status: appointment.status,
      cancellationType: appointment.cancellationType,
      quoteHonoured: appointment.cancellationQuoteHonoured,
      cancelledAt: appointment.cancelledAt,
      refund: refund ? { amount: Number(refund.amount), status: refund.status } : null,
    };
  }

  private toRescheduleResponse(appointment: Appointment) {
    return {
      message: 'Appointment rescheduled successfully',
      appointmentId: appointment.id,
      status: appointment.status,
      startsAt: appointment.startsAt,
      date: appointment.appointmentDate,
      time: appointment.startTime.slice(0, 5),
      doctorName: appointment.doctor.fullName,
      rescheduledAt: appointment.rescheduledAt,
      previousStartsAt: appointment.previousStartsAt,
    };
  }

  private getCancelType(startsAt: Date, now: Date): CancellationType {
    const timeLeft = startsAt.getTime() - now.getTime();
    return timeLeft >= FREE_CANCELLATION_WINDOW_MS ? CancellationType.FREE : CancellationType.LATE_NO_REFUND;
  }

  // Converts a UTC moment to Cairo local date, time and weekday.
  private toCairoDateAndTime(utcDate: Date) {
    const cairoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }); // en-CA writes "2026-10-05"
    const cairoTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const cairoDay = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'long' }); // "Saturday"

    return {
      date: cairoDate.format(utcDate),
      time: cairoTime.format(utcDate),
      dayOfWeek: cairoDay.format(utcDate).toUpperCase() as DayOfWeek, // "SATURDAY", same as the DayOfWeek enum
    };
  }

  // "09:30" or "09:30:00" -> 570
  private toMinutes(time: string) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private quoteKey(quoteId: string) {
    return `cancellation-quote:${quoteId}`;
  }
}
