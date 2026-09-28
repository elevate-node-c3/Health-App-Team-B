export enum PolicyRefusal {
  APPOINTMENT_NOT_FOUND = 'Appointment not found',

  // cancel
  ALREADY_CANCELLED = 'Appointment is already cancelled',
  ALREADY_COMPLETED = 'Appointment is already completed',
  MARKED_NO_SHOW = 'Appointment was marked as a no-show',
  PAYMENT_IN_PROGRESS = 'Payment is still being confirmed, please try again shortly',
  ALREADY_STARTED = 'Appointment has already started',
  APPOINTMENT_CHANGED = 'Appointment was changed at the same time, please refresh and try again',

  // reschedule
  NOT_RESCHEDULABLE_STATUS = 'Only confirmed appointments can be rescheduled',
  ALREADY_RESCHEDULED = 'An appointment can only be rescheduled once',
  TOO_LATE_TO_RESCHEDULE = 'Appointments can only be rescheduled 24 hours or more before they start',
  ONLY_TIME_CAN_CHANGE = 'Rescheduling only changes the time. To change the doctor or clinic, cancel and book again',
  // new slot
  SLOT_IN_PAST = 'The new time is in the past',
  SLOT_OUT_OF_RANGE = 'The new time is too far in the future',
  SAME_SLOT = 'The new time is the same as the current time',
  SLOT_NOT_OFFERED = 'The doctor is not available at the new time',
  SLOT_TAKEN = 'This time was just taken, please choose another one',
}

export type PolicyDecision = { allowed: true } | { allowed: false; reason: PolicyRefusal };

export const ALLOWED: PolicyDecision = { allowed: true };

export const refuse = (reason: PolicyRefusal): PolicyDecision => ({ allowed: false, reason });
