export class GuestPromotedEvent {
  constructor(
    public readonly guestId: string,
    public readonly userId: string,
    public readonly via: 'register' | 'login',
  ) {}
}
