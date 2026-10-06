import { AppointmentStatus } from '../../common/enums/clinics/appointment.enum';

export const UPCOMING: AppointmentStatus[] = [AppointmentStatus.CONFIRMED];
export const COMPLETED: AppointmentStatus[] = [AppointmentStatus.COMPLETED];
export const CANCELLED: AppointmentStatus[] = [AppointmentStatus.CANCELLED];

export type BookingTab = 'all' | 'upcoming' | 'completed' | 'cancelled';

export const TAB_STATUSES: Record<BookingTab, AppointmentStatus[]> = {
  upcoming: UPCOMING,
  completed: COMPLETED,
  cancelled: CANCELLED,
  all: [...UPCOMING, ...COMPLETED, ...CANCELLED],
};

export type BookingActionType = 'cancel' | 'reschedule' | 'download_prescription' | 'rebook';

export interface BookingAction {
  type: BookingActionType;
  enabled: boolean;
}

export interface ActionContext {
  started: boolean; 
  hasPrescription: boolean;
  doctorActive: boolean;
}

export function actionsFor(status: AppointmentStatus, ctx: ActionContext): BookingAction[] {
  if (UPCOMING.includes(status)) {
    return ctx.started
      ? []
      : [
          { type: 'cancel', enabled: true },
          { type: 'reschedule', enabled: true },
        ];
  }
  if (COMPLETED.includes(status)) {
    return [{ type: 'download_prescription', enabled: ctx.hasPrescription }];
  }
  if (CANCELLED.includes(status)) {
    return [{ type: 'rebook', enabled: ctx.doctorActive }];
  }
  return [];
}