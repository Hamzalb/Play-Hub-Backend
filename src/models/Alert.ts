import { Schema, model, Document, Types } from 'mongoose';

export type AlertType = 'low_stock' | 'maintenance_due' | 'payment_overdue' | 'subscription_expiry' | 'custom';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface IAlert extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  refModel?: string;   // e.g. 'Product', 'Zone', 'Member'
  refId?: Types.ObjectId;
  isAcknowledged: boolean;
  acknowledgedBy?: Types.ObjectId;
  acknowledgedAt?: Date;
  isResolved: boolean;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const alertSchema = new Schema<IAlert>(
  {
    branchId:       { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:      { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    type:           { type: String, enum: ['low_stock', 'maintenance_due', 'payment_overdue', 'subscription_expiry', 'custom'], required: true },
    severity:       { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
    title:          { type: String, required: true },
    message:        { type: String, required: true },
    refModel:       { type: String },
    refId:          { type: Schema.Types.ObjectId },
    isAcknowledged: { type: Boolean, default: false },
    acknowledgedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    acknowledgedAt: { type: Date },
    isResolved:     { type: Boolean, default: false },
    resolvedAt:     { type: Date },
  },
  { timestamps: true }
);

alertSchema.index({ branchId: 1, isResolved: 1, createdAt: -1 });

export const Alert = model<IAlert>('Alert', alertSchema);
