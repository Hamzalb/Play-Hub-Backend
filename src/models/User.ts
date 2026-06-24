import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export type StaffRole = 'super_admin' | 'branch_manager' | 'staff';

export interface IUser extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  branchId?: Types.ObjectId;   // undefined for super_admin
  name: string;
  email: string;
  passwordHash: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    companyId:    { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    branchId:     { type: Schema.Types.ObjectId, ref: 'Branch', default: undefined },
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['super_admin', 'branch_manager', 'staff'], required: true },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ companyId: 1, role: 1 });
userSchema.index({ branchId: 1, role: 1 });

userSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

// Never return passwordHash in JSON responses
userSchema.set('toJSON', {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transform(_doc, ret: any) {
    delete ret.passwordHash;
    return ret;
  },
});

export const User = model<IUser>('User', userSchema);
