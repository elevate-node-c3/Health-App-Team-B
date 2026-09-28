import { z } from 'zod';
import { PolicyRefusal } from '../policies/policy-refusal.enum';

export const RescheduleAppointmentSchema = z.strictObject(
  {
    newStartsAt: z.iso.datetime({ offset: true, error: 'newStartsAt must be an ISO date-time with timezone' }),
  },
  PolicyRefusal.ONLY_TIME_CAN_CHANGE,
);

export type RescheduleAppointmentDto = z.infer<typeof RescheduleAppointmentSchema>;