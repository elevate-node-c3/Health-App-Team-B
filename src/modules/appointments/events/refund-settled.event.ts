export class RefundSettledEvent {
  constructor(
    public readonly refundId: string,
    public readonly settledAt: Date,
  ) {}
}