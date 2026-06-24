import { Types } from 'mongoose';
import { PricingRule, ITimeWindow } from '../../models/PricingRule';
import { Zone } from '../../models/Zone';
import { AppError } from '../../middleware/error';

// ─── resolvePrice ─────────────────────────────────────────────────────────────

export interface PriceResolution {
  basePrice: number;
  multiplier: number;
  finalPrice: number;
  ruleName?: string;
  ruleId?: string;
}

// Lean versions of rule sub-types (Mongoose .lean() drops Document methods)
interface LeanTimeWindow {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}

interface LeanRule {
  _id: { toString(): string };
  name: string;
  multiplier: number;
  daysOfWeek: number[];
  timeWindows: LeanTimeWindow[];
  isHoliday: boolean;
  priority: number;
  isActive: boolean;
}

function minutesFromMidnight(h: number, m: number): number {
  return h * 60 + m;
}

function windowCoversTime(window: LeanTimeWindow, currentMinutes: number): boolean {
  const start = minutesFromMidnight(window.startHour, window.startMinute);
  const end   = minutesFromMidnight(window.endHour, window.endMinute);
  if (start <= end) return currentMinutes >= start && currentMinutes < end;
  return currentMinutes >= start || currentMinutes < end;
}

function ruleMatchesDatetime(rule: LeanRule, dt: Date): boolean {
  const day = dt.getDay();
  const currentMinutes = minutesFromMidnight(dt.getHours(), dt.getMinutes());

  const dayMatch = rule.daysOfWeek.length === 0 || rule.daysOfWeek.includes(day);
  const timeMatch =
    rule.timeWindows.length === 0 ||
    rule.timeWindows.some((w) => windowCoversTime(w, currentMinutes));

  return dayMatch && timeMatch;
}

export async function resolvePrice(
  zoneId: string,
  datetime: Date,
  branchId: string
): Promise<PriceResolution> {
  const zone = await Zone.findById(zoneId).lean();
  if (!zone) throw new AppError('Zone not found', 404);

  const basePrice = zone.pricePerHour;

  const rules = (await PricingRule.find({
    branchId,
    isActive: true,
    $or: [{ zoneId: new Types.ObjectId(zoneId) }, { zoneId: { $exists: false } }, { zoneId: null }],
  })
    .sort({ priority: -1 })
    .lean()) as unknown as LeanRule[];

  const holidayRule = rules.find((r) => r.isHoliday && ruleMatchesDatetime(r, datetime));
  if (holidayRule) {
    return {
      basePrice,
      multiplier: holidayRule.multiplier,
      finalPrice: parseFloat((basePrice * holidayRule.multiplier).toFixed(2)),
      ruleName: holidayRule.name,
      ruleId: holidayRule._id.toString(),
    };
  }

  const matchingRule = rules.filter((r) => !r.isHoliday).find((r) => ruleMatchesDatetime(r, datetime));
  if (!matchingRule) return { basePrice, multiplier: 1, finalPrice: basePrice };

  return {
    basePrice,
    multiplier: matchingRule.multiplier,
    finalPrice: parseFloat((basePrice * matchingRule.multiplier).toFixed(2)),
    ruleName: matchingRule.name,
    ruleId: matchingRule._id.toString(),
  };
}

// ─── PricingRule CRUD ─────────────────────────────────────────────────────────

export async function listRules(branchId: string) {
  return PricingRule.find({ branchId }).sort({ priority: -1, name: 1 }).lean();
}

export async function createRule(companyId: string, branchId: string, dto: {
  name: string;
  multiplier: number;
  daysOfWeek?: number[];
  timeWindows?: ITimeWindow[];
  zoneId?: string;
  isHoliday?: boolean;
  priority?: number;
}) {
  const rule = await PricingRule.create({
    branchId,
    companyId,
    name: dto.name,
    multiplier: dto.multiplier,
    daysOfWeek: dto.daysOfWeek ?? [],
    timeWindows: dto.timeWindows ?? [],
    zoneId: dto.zoneId ? new Types.ObjectId(dto.zoneId) : undefined,
    isHoliday: dto.isHoliday ?? false,
    priority: dto.priority ?? 0,
  });
  return rule.toObject();
}

export async function updateRule(
  ruleId: string,
  branchId: string,
  dto: Partial<{
    name: string;
    multiplier: number;
    daysOfWeek: number[];
    timeWindows: ITimeWindow[];
    isHoliday: boolean;
    priority: number;
    isActive: boolean;
  }>
) {
  const rule = await PricingRule.findOneAndUpdate(
    { _id: new Types.ObjectId(ruleId), branchId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!rule) throw new AppError('Pricing rule not found', 404);
  return rule;
}

export async function deleteRule(ruleId: string, branchId: string) {
  const result = await PricingRule.deleteOne({ _id: new Types.ObjectId(ruleId), branchId });
  if (result.deletedCount === 0) throw new AppError('Pricing rule not found', 404);
}
