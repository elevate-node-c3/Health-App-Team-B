import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { DataSource, IsNull, QueryFailedError } from 'typeorm';
import { AppointmentStatus, CANCELLATION_TOAST, CancellationType, CancelledBy } from '@common/enums';
import { CancellationQuote } from '@common/constant/appointments/cancellation-quote.constant';
import { Refund, RefundRepository } from '@database';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { CancelAppointmentDto, RescheduleAppointmentDto } from './dto';
import { PolicyRefusal } from './policies/policy-refusal.enum';
import {
  BOOKING_HORIZON_MS,
  CANCELLATION_GRACE_MS,
  FREE_CANCELLATION_WINDOW_MS,
  RESCHEDULE_WINDOW_MS,
} from './policies/policy.constant';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    private readonly refundRepository: RefundRepository,
    private readonly dataSource: DataSource,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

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

    // A second tap or a second device: answer with the result of the first cancel, not an error.
    if (appointment.status === AppointmentStatus.CANCELLED) return this.toCancelResponse(appointment);

    // Checked again at confirm time. A quote never overrides this.
    const now = new Date();
    this.checkCanCancel(appointment, now);

    const { cancellationType, quoteHonoured } = await this.getFinalCancelType(appointment, userId, dto.quoteId, now);

    await this.dataSource.transaction(async (manager) => {
      // Only succeeds if nobody changed the appointment since we read it (another cancel, or a reschedule).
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
      if (result.affected === 0) return; // someone else got there first, the reload below tells us who

      const paid = Number(appointment.paidAmount ?? 0);
      if (cancellationType === CancellationType.FREE && paid > 0) {
        await manager.save(
          Refund,
          manager.create(Refund, { appointment: { id: appointment.id }, amount: paid.toFixed(2) }),
        );
      }
    });

    // Reload to answer with what is really saved. If another request got there first:
    // another cancel → same result as a double tap; a reschedule → conflict.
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

    // Same request sent twice (double tap / retry): it is already at the new time, answer with the same success.
    if (
      appointment.status === AppointmentStatus.CONFIRMED &&
      appointment.rescheduledAt &&
      appointment.startsAt.getTime() === newStartsAt.getTime()
    ) {
      return this.toRescheduleResponse(appointment);
    }

    const now = new Date();
    this.checkCanReschedule(appointment, newStartsAt, now);

    // Keep the same length, and move the Cairo local copies together with the UTC time.
    const duration = appointment.endsAt.getTime() - appointment.startsAt.getTime();
    const newEndsAt = new Date(newStartsAt.getTime() + duration);
    const start = this.toCairo(newStartsAt);
    const end = this.toCairo(newEndsAt);

    try {
      // One UPDATE on the same row: the new time is taken and the old one released together.
      // Only succeeds if it is still confirmed, still at the old time, and never rescheduled.
      await this.appointmentRepository.updateAll(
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
    } catch (error) {
      // The unique index refused it: another active appointment already holds this doctor + time.
      // The update failed as a whole, so the original appointment is untouched.
      if (error instanceof QueryFailedError && (error.driverError as any)?.code === '23505') {
        throw new ConflictException(PolicyRefusal.SLOT_TAKEN);
      }
      throw error;
    }

    // Reload to answer with what is really saved. If it is not at the new time, another request changed it first.
    const latest = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!latest || latest.startsAt.getTime() !== newStartsAt.getTime()) {
      throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);
    }

    return this.toRescheduleResponse(latest);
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

    // BR-25: measured on the CURRENT time. The new time itself may be less than 24h away.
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

  // >= means exactly 24h counts as free. Real elapsed time (UTC), so daylight saving cannot shift it.
  private getCancelType(startsAt: Date, now: Date): CancellationType {
    const timeLeft = startsAt.getTime() - now.getTime();
    return timeLeft >= FREE_CANCELLATION_WINDOW_MS ? CancellationType.FREE : CancellationType.LATE_NO_REFUND;
  }

  // appointmentDate / startTime / endTime are Cairo local copies for display, so they must follow the new UTC time.
  private toCairo(date: Date) {
    return {
      date: new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(date), // "2026-10-05"
      time: new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(date), // "10:30"
    };
  }

  private quoteKey(quoteId: string) {
    return `cancellation-quote:${quoteId}`;
  }
}