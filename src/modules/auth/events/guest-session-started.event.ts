export class GuestSessionStartedEvent {
  constructor(
    public readonly guestId: string,
    public readonly deviceId: string,
  ) {}
}
