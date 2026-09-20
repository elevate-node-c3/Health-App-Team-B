export class SessionCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly createdAt: Date = new Date(),
  ) {}
}
