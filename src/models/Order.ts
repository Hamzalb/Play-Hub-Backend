import { Schema, model, Document, Types } from 'mongoose';
import { PaymentStatus } from '../types';

export type LineType = 'session' | 'product';

export interface IOrderLine {
  type: LineType;
  refId: Types.ObjectId;
  name: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  cashierId: Types.ObjectId;
  memberId?: Types.ObjectId;
  lines: IOrderLine[];
  subtotal: number;
  discountAmount: number;
  loyaltyRedeemed: number;   // points redeemed as currency value
  taxAmount: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentRef?: string;       // external payment reference from adapter
  createdAt: Date;
  updatedAt: Date;
}

const orderLineSchema = new Schema<IOrderLine>(
  {
    type:      { type: String, enum: ['session', 'product'], required: true },
    refId:     { type: Schema.Types.ObjectId, required: true },
    name:      { type: String, required: true },
    qty:       { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    total:     { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    branchId:        { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:       { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    cashierId:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
    memberId:        { type: Schema.Types.ObjectId, ref: 'Member' },
    lines:           [orderLineSchema],
    subtotal:        { type: Number, required: true, min: 0 },
    discountAmount:  { type: Number, default: 0, min: 0 },
    loyaltyRedeemed: { type: Number, default: 0, min: 0 },
    taxAmount:       { type: Number, default: 0, min: 0 },
    total:           { type: Number, required: true, min: 0 },
    paymentStatus:   { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
    paymentRef:      { type: String },
  },
  { timestamps: true }
);

orderSchema.index({ branchId: 1, createdAt: -1 });
orderSchema.index({ memberId: 1, createdAt: -1 });

export const Order = model<IOrder>('Order', orderSchema);
