export class SuspectedCredentialReuseDetectedEvent {
  constructor(
    public readonly userId: string,
    public readonly detectedAt: Date = new Date(),
  ) {}
}
