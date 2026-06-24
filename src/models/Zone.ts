import { Schema, model, Document, Types } from 'mongoose';

export type ZoneType = 'console' | 'pc' | 'vr' | 'arcade' | 'pool' | 'other';

export interface IZone extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  type: ZoneType;
  capacity: number;         // number of stations/seats
  pricePerHour: number;     // base price (before pricing rules)
  isActive: boolean;
  maintenanceNote?: string;
  lastMaintenanceAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const zoneSchema = new Schema<IZone>(
  {
    branchId:          { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:         { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name:              { type: String, required: true, trim: true },
    type:              { type: String, enum: ['console', 'pc', 'vr', 'arcade', 'pool', 'other'], required: true },
    capacity:          { type: Number, required: true, min: 1 },
    pricePerHour:      { type: Number, required: true, min: 0 },
    isActive:          { type: Boolean, default: true },
    maintenanceNote:   { type: String },
    lastMaintenanceAt: { type: Date },
  },
  { timestamps: true }
);

zoneSchema.index({ branchId: 1, isActive: 1 });

export const Zone = model<IZone>('Zone', zoneSchema);
