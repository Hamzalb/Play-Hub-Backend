import { Schema, model, Document, Types } from 'mongoose';

export interface IMember extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;    // optional: members can self-register online
  loyaltyPoints: number;
  totalSpend: number;
  memberSince: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const memberSchema = new Schema<IMember>(
  {
    companyId:     { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:          { type: String, required: true, trim: true },
    email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone:         { type: String },
    passwordHash:  { type: String },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    totalSpend:    { type: Number, default: 0, min: 0 },
    memberSince:   { type: Date, default: Date.now },
    isActive:      { type: Boolean, default: true },
  },
  { timestamps: true }
);

memberSchema.set('toJSON', {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transform(_doc, ret: any) {
    delete ret.passwordHash;
    return ret;
  },
});

export const Member = model<IMember>('Member', memberSchema);
