import { Schema, model, Document, Types } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';

export interface IBooking extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  zoneId: Types.ObjectId;
  memberId?: Types.ObjectId;
  guestName?: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  price: number;
  status: BookingStatus;
  checkedInAt?: Date;
  orderId?: Types.ObjectId;    // linked POS order on checkout
  notes?: string;
  createdBy: Types.ObjectId;   // staff userId who created
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    branchId:        { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:       { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    zoneId:          { type: Schema.Types.ObjectId, ref: 'Zone', required: true },
    memberId:        { type: Schema.Types.ObjectId, ref: 'Member' },
    guestName:       { type: String },
    startTime:       { type: Date, required: true },
    endTime:         { type: Date, required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    price:           { type: Number, required: true, min: 0 },
    status:          { type: String, enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'], default: 'confirmed' },
    checkedInAt:     { type: Date },
    orderId:         { type: Schema.Types.ObjectId, ref: 'Order' },
    notes:           { type: String },
    createdBy:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// Compound index for availability queries (zone + time range overlap)
bookingSchema.index({ zoneId: 1, startTime: 1, endTime: 1 });
bookingSchema.index({ branchId: 1, startTime: 1, status: 1 });
bookingSchema.index({ memberId: 1, status: 1 });

export const Booking = model<IBooking>('Booking', bookingSchema);
