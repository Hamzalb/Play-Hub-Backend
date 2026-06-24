import { Schema, model, Document, Types } from 'mongoose';

export type LoyaltyTxType = 'earn' | 'redeem' | 'adjustment' | 'expiry';

export interface ILoyaltyTransaction extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  memberId: Types.ObjectId;
  orderId?: Types.ObjectId;
  type: LoyaltyTxType;
  points: number;         // positive = earn, negative = redeem/expire
  balanceAfter: number;
  note?: string;
  createdAt: Date;
}

const loyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
  {
    companyId:    { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    memberId:     { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    orderId:      { type: Schema.Types.ObjectId, ref: 'Order' },
    type:         { type: String, enum: ['earn', 'redeem', 'adjustment', 'expiry'], required: true },
    points:       { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    note:         { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const LoyaltyTransaction = model<ILoyaltyTransaction>('LoyaltyTransaction', loyaltyTransactionSchema);
