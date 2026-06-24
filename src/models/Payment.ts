import { Schema, model, Document, Types } from 'mongoose';
import { PaymentStatus, PaymentProvider } from '../types';

export interface IPayment extends Document {
  _id: Types.ObjectId;
  orderId: Types.ObjectId;
  branchId: Types.ObjectId;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  status: PaymentStatus;
  externalRef?: string;
  rawResponse?: unknown;
  refundRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId:     { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    branchId:    { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    provider:    { type: String, enum: ['mock', 'whish'], required: true },
    amount:      { type: Number, required: true, min: 0 },
    currency:    { type: String, default: 'USD' },
    status:      { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
    externalRef: { type: String },
    rawResponse: { type: Schema.Types.Mixed },
    refundRef:   { type: String },
  },
  { timestamps: true }
);

export const Payment = model<IPayment>('Payment', paymentSchema);
