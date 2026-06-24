import { Schema, model, Document, Types } from 'mongoose';

export interface IShift extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  scheduledStart: Date;
  scheduledEnd: Date;
  actualStart?: Date;
  actualEnd?: Date;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const shiftSchema = new Schema<IShift>(
  {
    branchId:       { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:      { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    userId:         { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scheduledStart: { type: Date, required: true },
    scheduledEnd:   { type: Date, required: true },
    actualStart:    { type: Date },
    actualEnd:      { type: Date },
    note:           { type: String },
  },
  { timestamps: true }
);

shiftSchema.index({ branchId: 1, scheduledStart: 1 });
shiftSchema.index({ userId: 1, scheduledStart: 1 });

export const Shift = model<IShift>('Shift', shiftSchema);
