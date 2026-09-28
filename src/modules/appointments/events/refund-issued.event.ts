export class RefundIssuedEvent {
  constructor(
    public readonly refundId: string,
    public readonly appointmentId: string,
    public readonly amount: string,
    public readonly providerRefundId: string,
  ) {}
}