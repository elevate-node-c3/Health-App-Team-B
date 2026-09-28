import { Injectable } from '@nestjs/common';

@Injectable()
export class FakeRefundProvider {
  async refund(paymentId: string | null, amount: string, reference: string) {
    if (!paymentId) throw new Error('No payment found to refund');
    return { providerRefundId: `fake_refund_${reference}` };
  }
}