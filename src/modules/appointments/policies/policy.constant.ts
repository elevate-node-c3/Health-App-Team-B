export const MINUTE_MS = 60 * 1000; // 1 minute in milliseconds
const HOUR_MS = 60 * MINUTE_MS; // 1 hour in milliseconds
const DAY_MS = 24 * HOUR_MS; // 1 day in milliseconds

// Constants for appointment policies
// The time window before an appointment during which a patient can cancel for free
export const FREE_CANCELLATION_WINDOW_MS = 24 * HOUR_MS;

// The time window before an appointment during which a patient can reschedule
export const RESCHEDULE_WINDOW_MS = 24 * HOUR_MS;

// The time window before an appointment during which a patient can cancel without a late fee
export const CANCELLATION_GRACE_MS = 2 * MINUTE_MS;

// The furthes time in advance a patient can book an appointment
export const BOOKING_HORIZON_MS = 30 * DAY_MS;
