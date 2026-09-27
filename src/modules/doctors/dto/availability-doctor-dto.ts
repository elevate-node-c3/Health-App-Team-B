import { z } from 'zod';

export const DoctorAvailabilitySchema = z
  .object({
    clinicId: z.uuid(),
    from: z.iso.date(),
    to: z.iso.date(),
  })
  .refine((data) => data.from <= data.to, {
    path: ['to'],
    message: 'to must be greater than or equal to from',
  });

export type DoctorAvailabilityDto = z.infer<
  typeof DoctorAvailabilitySchema
>;