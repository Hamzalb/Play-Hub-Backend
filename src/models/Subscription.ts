import { Schema, model, Document, Types } from 'mongoose';

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'pending';

export interface ISubscription extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  memberId: Types.ObjectId;
  planId: Types.ObjectId;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    companyId:  { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    memberId:   { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    planId:     { type: Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    status:     { type: String, enum: ['active', 'expired', 'cancelled', 'pending'], default: 'pending' },
    startDate:  { type: Date, required: true },
    endDate:    { type: Date, required: true },
    autoRenew:  { type: Boolean, default: false },
  },
  { timestamps: true }
);

subscriptionSchema.index({ memberId: 1, status: 1 });
subscriptionSchema.index({ endDate: 1, status: 1 }); // for expiry scan cron

export const Subscription = model<ISubscription>('Subscription', subscriptionSchema);
