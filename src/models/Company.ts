import { Schema, model, Document, Types } from 'mongoose';

export interface ICompany extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  logo?: string;
  currency: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

const companySchema = new Schema<ICompany>(
  {
    name:     { type: String, required: true, trim: true },
    slug:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo:     { type: String },
    currency: { type: String, default: 'USD' },
    timezone: { type: String, default: 'UTC' },
  },
  { timestamps: true }
);

export const Company = model<ICompany>('Company', companySchema);
