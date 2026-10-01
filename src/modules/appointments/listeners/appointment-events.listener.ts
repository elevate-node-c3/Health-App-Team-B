import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AppointmentCancelledEvent, AppointmentRescheduledEvent, RefundIssuedEvent, RefundSettledEvent } from '../events';

@Injectable()
export class AppointmentEventsListener {
  private readonly logger = new Logger(AppointmentEventsListener.name);

  @OnEvent('appointment.cancelled')
  onCancelled(event: AppointmentCancelledEvent) {
    this.logger.log(`appointment.cancelled ${event.appointmentId} (${event.cancellationType})`);
  }

  @OnEvent('appointment.rescheduled')
  onRescheduled(event: AppointmentRescheduledEvent) {
    this.logger.log(
      `appointment.rescheduled ${event.appointmentId}: ${event.previousStartsAt.toISOString()} -> ${event.newStartsAt.toISOString()}`,
    );
  }

  @OnEvent('refund.issued')
  onRefundIssued(event: RefundIssuedEvent) {
    this.logger.log(`refund.issued ${event.refundId} (${event.amount}) for appointment ${event.appointmentId}`);
  }

  @OnEvent('refund.settled')
  onRefundSettled(event: RefundSettledEvent) {
    this.logger.log(`refund.settled ${event.refundId}`);
  }
}