import { z } from 'zod';

export const AppointmentIdSchema = z.object({
  id: z.uuid({ message: 'Appointment ID must be a valid UUID' }),
});

export type AppointmentIdDto = z.infer<typeof AppointmentIdSchema>;