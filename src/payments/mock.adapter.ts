import { PaymentAdapter, ChargeParams, ChargeResult, RefundParams, RefundResult } from './adapter';

// Mock payment adapter — simulates instant approval for dev/testing
export class MockAdapter implements PaymentAdapter {
  async charge(params: ChargeParams): Promise<ChargeResult> {
    console.log(`[MockPayment] Charging ${params.amount} ${params.currency} for ref ${params.reference}`);
    return {
      externalRef: `mock_${Date.now()}_${params.reference}`,
      status: 'completed',
    };
  }

  async refund(params: RefundParams): Promise<RefundResult> {
    console.log(`[MockPayment] Refunding ${params.externalRef}`);
    return {
      refundRef: `mock_refund_${Date.now()}`,
      status: 'refunded',
    };
  }

  async getStatus(_externalRef: string): Promise<'pending' | 'completed' | 'failed'> {
    return 'completed';
  }

  verifyWebhook(_payload: unknown, _signature: string): boolean {
    // Mock always passes webhook verification
    return true;
  }
}
