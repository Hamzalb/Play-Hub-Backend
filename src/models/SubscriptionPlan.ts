import { Schema, model, Document, Types } from 'mongoose';

export interface ISubscriptionPlan extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  price: number;
  billingPeriodDays: number;
  features: string[];
  loyaltyMultiplier: number;  // e.g. 1.5 = earn 1.5× points
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    companyId:         { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:              { type: String, required: true, trim: true },
    price:             { type: Number, required: true, min: 0 },
    billingPeriodDays: { type: Number, required: true, min: 1 },
    features:          [{ type: String }],
    loyaltyMultiplier: { type: Number, default: 1, min: 0 },
    isActive:          { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SubscriptionPlan = model<ISubscriptionPlan>('SubscriptionPlan', subscriptionPlanSchema);
