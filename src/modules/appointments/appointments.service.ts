import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { AppointmentStatus, CancellationType } from '@common/enums';
import { Appointment } from './appointment.entity';
import { AppointmentRepository } from './appointment.repository';
import { PolicyRefusal } from './policies/policy-refusal.enum';
import { CANCELLATION_GRACE_MS, FREE_CANCELLATION_WINDOW_MS } from './policies/policy.constant';
import { CancellationQuote } from '@common/constant/appointments/cancellation-quote.constant';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  private quoteKey(quoteId: string) {
    return `cancellation-quote:${quoteId}`;
  }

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
  // >= means exactly 24h counts as free. Real elapsed time (UTC), so daylight saving cannot shift it.
  private decideCancellationType(startsAt: Date, now: Date): CancellationType {
    const timeLeft = startsAt.getTime() - now.getTime();
    return timeLeft >= FREE_CANCELLATION_WINDOW_MS ? CancellationType.FREE : CancellationType.LATE_NO_REFUND;
  }
}
