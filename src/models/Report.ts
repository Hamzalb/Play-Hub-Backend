import { Schema, model, Document, Types } from 'mongoose';

export interface IReport extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  date: string;           // YYYY-MM-DD — one snapshot per branch per day
  totalRevenue: number;
  sessionRevenue: number;
  productRevenue: number;
  totalOrders: number;
  completedSessions: number;
  newMembers: number;
  loyaltyPointsAwarded: number;
  loyaltyPointsRedeemed: number;
  topProducts: Array<{ productId: Types.ObjectId; name: string; qty: number; revenue: number }>;
  generatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    branchId:               { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:              { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    date:                   { type: String, required: true },   // YYYY-MM-DD
    totalRevenue:           { type: Number, default: 0 },
    sessionRevenue:         { type: Number, default: 0 },
    productRevenue:         { type: Number, default: 0 },
    totalOrders:            { type: Number, default: 0 },
    completedSessions:      { type: Number, default: 0 },
    newMembers:             { type: Number, default: 0 },
    loyaltyPointsAwarded:   { type: Number, default: 0 },
    loyaltyPointsRedeemed:  { type: Number, default: 0 },
    topProducts:            [
      {
        _id: false,
        productId: { type: Schema.Types.ObjectId, ref: 'Product' },
        name:      String,
        qty:       Number,
        revenue:   Number,
      },
    ],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One report per branch per day
reportSchema.index({ branchId: 1, date: 1 }, { unique: true });

export const Report = model<IReport>('Report', reportSchema);
