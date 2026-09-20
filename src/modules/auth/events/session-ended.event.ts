export type SessionEndReason = 'manual' | 'all_devices' | 'password_reset' | 'expired';

export class SessionEndedEvent {
  constructor(
    public readonly userId: string,
    public readonly reason: SessionEndReason,
    public readonly endedAt: Date = new Date(),
  ) {}
}
