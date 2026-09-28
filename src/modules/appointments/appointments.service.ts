import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { AppointmentStatus, CANCELLATION_TOAST, CancellationType, CancelledBy } from '@common/enums';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { PolicyRefusal } from './policies/policy-refusal.enum';
import { CANCELLATION_GRACE_MS, FREE_CANCELLATION_WINDOW_MS } from './policies/policy.constant';
import { CancellationQuote } from '@common/constant/appointments/cancellation-quote.constant';
import { Refund, RefundRepository } from '@database';
import { DataSource } from 'typeorm';
import { CancelAppointmentDto } from './dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    private readonly refundRepository: RefundRepository,
    private readonly dataSource: DataSource,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}



  async previewCancellation(userId: string, appointmentId: string) {
    const appointment = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);
    if (!appointment) {
      throw new NotFoundException(PolicyRefusal.APPOINTMENT_NOT_FOUND);
    }

    const now = new Date();
    this.assertCancellable(appointment, now);
    const cancellationType = this.decideCancellationType(appointment.startsAt, now);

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
      cancellationType,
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
    if (appointment.status === AppointmentStatus.CANCELLED) return this.buildCancellationResult(appointment);
    

    // Checked again at confirm time. A quote never overrides this.
    const now = new Date();
    this.assertCancellable(appointment, now);

    const { cancellationType, quoteHonoured } = await this.resolveCancellationType(
      appointment,
      userId,
      dto.quoteId,
      now,
    );

    const cancelled = await this.dataSource.transaction(async (manager) => {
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
      if (result.affected === 0) {
        return false;
      }

      const paid = Number(appointment.paidAmount ?? 0);
      if (cancellationType === CancellationType.FREE && paid > 0) {
        await manager.save(
          Refund,
          manager.create(Refund, { appointment: { id: appointment.id }, amount: paid.toFixed(2) }),
        );
      }
      return true;
    });

    const latest = await this.appointmentRepository.findOwnedWithDetails(appointmentId, userId);

    // We lost the race. If the winner was another cancel, answer like the double-tap case; otherwise it was changed.
    if (!latest || latest.status !== AppointmentStatus.CANCELLED) {
      throw new ConflictException(PolicyRefusal.APPOINTMENT_CHANGED);
    }
    return this.buildCancellationResult(latest);
  }


  
  private assertCancellable(appointment: Appointment, now: Date) {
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

  // The grace period: a quote from the preview wins if it is still in Redis (not expired),
  // belongs to this user and appointment, and was calculated for the appointment's current time.
  private async resolveCancellationType(
    appointment: Appointment,
    userId: string,
    quoteId: string | undefined,
    now: Date,
  ) {
    const quote = quoteId ? await this.cache.get<CancellationQuote>(this.quoteKey(quoteId)) : undefined;

    if (
      quote &&
      quote.userId === userId &&
      quote.appointmentId === appointment.id &&
      quote.appointmentStartsAt === appointment.startsAt.toISOString() // toIsoString() is exact, so it is safe to compare strings instead of Dates
    ) {
      return { cancellationType: quote.cancellationType, quoteHonoured: true };
    }

    return { cancellationType: this.decideCancellationType(appointment.startsAt, now), quoteHonoured: false };
  }



  private async buildCancellationResult(appointment: Appointment) {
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


  // >= means exactly 24h counts as free. Real elapsed time (UTC), so daylight saving cannot shift it.
  private decideCancellationType(startsAt: Date, now: Date): CancellationType {
    const timeLeft = startsAt.getTime() - now.getTime();
    return timeLeft >= FREE_CANCELLATION_WINDOW_MS ? CancellationType.FREE : CancellationType.LATE_NO_REFUND;
  }

  private quoteKey(quoteId: string) {
    return `cancellation-quote:${quoteId}`;
  }

}
