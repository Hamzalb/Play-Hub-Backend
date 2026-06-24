// Payment adapter interface — plug in any gateway without touching business logic

export interface ChargeParams {
  amount: number;       // in smallest currency unit (cents / piastres)
  currency: string;
  reference: string;    // internal order ID
  description?: string;
  meta?: Record<string, unknown>;
}

export interface ChargeResult {
  externalRef: string;
  status: 'pending' | 'completed' | 'failed';
  rawResponse?: unknown;
}

export interface RefundParams {
  externalRef: string;
  amount?: number;      // partial refund if specified
}

export interface RefundResult {
  refundRef: string;
  status: 'refunded' | 'failed';
}

export interface PaymentAdapter {
  charge(params: ChargeParams): Promise<ChargeResult>;
  refund(params: RefundParams): Promise<RefundResult>;
  getStatus(externalRef: string): Promise<'pending' | 'completed' | 'failed'>;
  verifyWebhook(payload: unknown, signature: string): boolean;
}
