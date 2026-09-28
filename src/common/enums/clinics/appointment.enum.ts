export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum CancellationType {
  FREE = 'free', // 24h or more before the appointment 
  LATE_NO_REFUND = 'late_no_refund', // less than 24h before
}

export enum CancelledBy {
  PATIENT = 'patient',
  SYSTEM = 'system',
}

export enum RefundStatus {
  PENDING = 'pending', // issued to the provider, money not arrived yet 
  SETTLED = 'settled',
  FAILED = 'failed',
}


export const CANCELLATION_TOAST = {
  [CancellationType.FREE]: 'Cancelled successfully! No fees will be charged.',
  [CancellationType.LATE_NO_REFUND]:
    'Appointment cancelled! No refund available as cancellation was made less than 24 hours before the scheduled time.',
};