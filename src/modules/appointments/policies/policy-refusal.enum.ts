export enum PolicyRefusal {
  ALREADY_CANCELLED = 'ALREADY_CANCELLED',
  ALREADY_COMPLETED = 'ALREADY_COMPLETED',
  MARKED_NO_SHOW = 'MARKED_NO_SHOW',
  PAYMENT_IN_PROGRESS = 'PAYMENT_IN_PROGRESS',
  ALREADY_STARTED = 'ALREADY_STARTED',

  NOT_RESCHEDULABLE_STATUS = 'NOT_RESCHEDULABLE_STATUS',
  ALREADY_RESCHEDULED = 'ALREADY_RESCHEDULED',
  TOO_LATE_TO_RESCHEDULE = 'TOO_LATE_TO_RESCHEDULE',

  SLOT_IN_PAST = 'SLOT_IN_PAST',
  SLOT_OUT_OF_RANGE = 'SLOT_OUT_OF_RANGE',
  SAME_SLOT = 'SAME_SLOT',
}

export type PolicyDecision = { allowed: true } | { allowed: false; reason: PolicyRefusal };

export const ALLOWED: PolicyDecision = { allowed: true };

export const refuse = (reason: PolicyRefusal): PolicyDecision => ({ allowed: false, reason });