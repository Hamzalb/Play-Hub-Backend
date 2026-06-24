import { Schema, model, Document, Types } from 'mongoose';

// Days of week: 0=Sunday, 1=Monday, …, 6=Saturday
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface ITimeWindow {
  startHour: number;   // 0-23
  startMinute: number; // 0-59
  endHour: number;
  endMinute: number;
}

export interface IPricingRule extends Document {
  _id: Types.ObjectId;
  branchId: Types.ObjectId;
  companyId: Types.ObjectId;
  zoneId?: Types.ObjectId;    // undefined = applies to all zones in branch
  name: string;
  multiplier: number;          // e.g. 1.5 = 50% peak surcharge
  daysOfWeek: DayOfWeek[];    // empty = all days
  timeWindows: ITimeWindow[];  // empty = all day
  isHoliday: boolean;          // overrides all other rules when true
  isActive: boolean;
  priority: number;            // higher = wins when multiple rules match
  createdAt: Date;
  updatedAt: Date;
}

const timeWindowSchema = new Schema<ITimeWindow>(
  {
    startHour:   { type: Number, min: 0, max: 23, required: true },
    startMinute: { type: Number, min: 0, max: 59, default: 0 },
    endHour:     { type: Number, min: 0, max: 23, required: true },
    endMinute:   { type: Number, min: 0, max: 59, default: 0 },
  },
  { _id: false }
);

const pricingRuleSchema = new Schema<IPricingRule>(
  {
    branchId:    { type: Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    companyId:   { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    zoneId:      { type: Schema.Types.ObjectId, ref: 'Zone' },
    name:        { type: String, required: true, trim: true },
    multiplier:  { type: Number, required: true, min: 0, default: 1 },
    daysOfWeek:  [{ type: Number, min: 0, max: 6 }],
    timeWindows: [timeWindowSchema],
    isHoliday:   { type: Boolean, default: false },
    isActive:    { type: Boolean, default: true },
    priority:    { type: Number, default: 0 },
  },
  { timestamps: true }
);

pricingRuleSchema.index({ branchId: 1, isActive: 1, priority: -1 });

export const PricingRule = model<IPricingRule>('PricingRule', pricingRuleSchema);
