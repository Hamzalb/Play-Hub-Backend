import { Schema, model, Document, Types } from 'mongoose';

export interface IBranch extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  address: string;
  phone?: string;
  timezone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const branchSchema = new Schema<IBranch>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:      { type: String, required: true, trim: true },
    address:   { type: String, required: true },
    phone:     { type: String },
    timezone:  { type: String, default: 'UTC' },
    isActive:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

branchSchema.index({ companyId: 1, name: 1 });

export const Branch = model<IBranch>('Branch', branchSchema);
