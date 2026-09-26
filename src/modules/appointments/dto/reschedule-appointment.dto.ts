import { z } from 'zod';

export const RescheduleAppointmentSchema = z.object({
  // Full ISO date-time WITH timezone, e.g. "2026-10-01T09:30:00+03:00" or "2026-10-01T06:30:00Z".
  newStartsAt: z.iso.datetime({ offset: true, message: 'newStartsAt must be an ISO date-time with timezone' }),
});

export type RescheduleAppointmentDto = z.infer<typeof RescheduleAppointmentSchema>;