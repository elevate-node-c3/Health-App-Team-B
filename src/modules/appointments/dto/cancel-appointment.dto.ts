import { z } from 'zod';

export const CancelAppointmentSchema = z.object({
  // The id returned by the cancellation preview. Optional: without it the server applies the live 24h rule.
  quoteId: z.uuid({ message: 'quoteId must be a valid UUID' }).optional(),
});

export type CancelAppointmentDto = z.infer<typeof CancelAppointmentSchema>;