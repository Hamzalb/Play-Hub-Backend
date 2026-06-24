import { PaymentAdapter } from './adapter';
import { MockAdapter } from './mock.adapter';
import { WhishAdapter } from './whish.adapter';
import { env } from '../config/env';

export function getPaymentAdapter(): PaymentAdapter {
  switch (env.PAYMENT_PROVIDER) {
    case 'mock':
      return new MockAdapter();
    case 'whish':
      return new WhishAdapter();
    default:
      throw new Error(`[Payments] Unknown provider: ${env.PAYMENT_PROVIDER}`);
  }
}

export type { PaymentAdapter };
