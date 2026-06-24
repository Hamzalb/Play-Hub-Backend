import { PaymentAdapter, ChargeParams, ChargeResult, RefundParams, RefundResult } from './adapter';

// ⚠️  WHISH PAY STUB — not implemented yet.
// Wire up when Whish Money integration is approved and credentials are provided.
// Reference: https://docs.whish.money (obtain from Whish account manager)
export class WhishAdapter implements PaymentAdapter {
  async charge(_params: ChargeParams): Promise<ChargeResult> {
    throw new Error('[WhishAdapter] Not implemented — integration pending approval');
  }

  async refund(_params: RefundParams): Promise<RefundResult> {
    throw new Error('[WhishAdapter] Not implemented — integration pending approval');
  }

  async getStatus(_externalRef: string): Promise<'pending' | 'completed' | 'failed'> {
    throw new Error('[WhishAdapter] Not implemented — integration pending approval');
  }

  verifyWebhook(_payload: unknown, _signature: string): boolean {
    throw new Error('[WhishAdapter] Not implemented — integration pending approval');
  }
}
