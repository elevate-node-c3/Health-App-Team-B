import { CancellationType } from '@common/enums';

export class AppointmentCancelledEvent {
  constructor(
    public readonly appointmentId: string,
    public readonly userId: string,
    public readonly doctorClinicId: string,
    public readonly startsAt: Date,
    public readonly cancellationType: CancellationType,
    public readonly cancelledAt: Date,
  ) {}
}