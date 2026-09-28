export class AppointmentRescheduledEvent {
  constructor(
    public readonly appointmentId: string,
    public readonly userId: string,
    public readonly doctorClinicId: string,
    public readonly previousStartsAt: Date,
    public readonly newStartsAt: Date,
    public readonly rescheduledAt: Date,
  ) {}
}