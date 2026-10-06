import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AppointmentStatus } from '../../common/enums/clinics/appointment.enum';
import { BookingAction } from '../booking/bookingStatus.map';

export const ListBookingsQuerySchema = z.object({
  tab: z.enum(['all', 'upcoming', 'completed', 'cancelled']).default('all'),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  cursor: z.string().optional(),
});
export class ListBookingsQueryDto extends createZodDto(ListBookingsQuerySchema) {}

export interface BookingCard {
  id: string;
  date: string; // YYYY-MM-DD, clinic-local
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: AppointmentStatus;
  doctor: { id: string; name: string; specialty: string; photoUrl: string | null };
  clinic: { name: string; area: string };
  actions: BookingAction[];
  // null when not applicable (upcoming/cancelled). For completed, `available:false`
  // is a NORMAL answer, not an error, so the app can grey the button.
  prescription: { available: boolean } | null;
}

export interface BookingPage {
  items: BookingCard[]; // [] is a valid, well-formed empty tab
  nextCursor: string | null;
}

export interface RebookInfo {
  doctorId: string;
  doctorClinicId: string;
  doctorAvailable: boolean;
}