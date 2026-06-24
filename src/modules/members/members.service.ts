import { Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Member } from '../../models/Member';
import { Subscription } from '../../models/Subscription';
import { SubscriptionPlan } from '../../models/SubscriptionPlan';
import { LoyaltyTransaction } from '../../models/LoyaltyTransaction';
import { AppError } from '../../middleware/error';

// ─── Members ─────────────────────────────────────────────────────────────────

export async function listMembers(companyId: string, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  const [members, total] = await Promise.all([
    Member.find({ companyId, isActive: true }).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Member.countDocuments({ companyId, isActive: true }),
  ]);
  return { members, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}

export async function getMember(memberId: string, companyId: string) {
  const member = await Member.findOne({ _id: new Types.ObjectId(memberId), companyId }).lean();
  if (!member) throw new AppError('Member not found', 404);
  return member;
}

export async function createMember(companyId: string, dto: {
  name: string; email: string; phone?: string; password?: string;
}) {
  const existing = await Member.findOne({ email: dto.email.toLowerCase() });
  if (existing) throw new AppError('Email already registered', 409);

  const passwordHash = dto.password ? await bcrypt.hash(dto.password, 12) : undefined;
  const member = await Member.create({
    companyId,
    name: dto.name.trim(),
    email: dto.email.toLowerCase(),
    phone: dto.phone,
    passwordHash,
  });
  return member.toObject();
}

export async function updateMember(memberId: string, companyId: string, dto: Partial<{ name: string; phone: string; isActive: boolean }>) {
  const member = await Member.findOneAndUpdate(
    { _id: new Types.ObjectId(memberId), companyId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!member) throw new AppError('Member not found', 404);
  return member;
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export async function listPlans(companyId: string) {
  return SubscriptionPlan.find({ companyId, isActive: true }).sort({ price: 1 }).lean();
}

export async function createPlan(companyId: string, dto: {
  name: string; price: number; billingPeriodDays: number; features?: string[]; loyaltyMultiplier?: number;
}) {
  return (await SubscriptionPlan.create({ companyId, ...dto })).toObject();
}

export async function subscribe(companyId: string, memberId: string, planId: string) {
  const plan = await SubscriptionPlan.findOne({ _id: planId, companyId, isActive: true }).lean();
  if (!plan) throw new AppError('Plan not found', 404);

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + plan.billingPeriodDays * 24 * 60 * 60 * 1000);

  // Cancel any existing active subscription
  await Subscription.updateMany(
    { memberId, companyId, status: 'active' },
    { $set: { status: 'cancelled' } }
  );

  const sub = await Subscription.create({
    companyId,
    memberId: new Types.ObjectId(memberId),
    planId:   new Types.ObjectId(planId),
    status:   'active',
    startDate,
    endDate,
  });
  return sub.toObject();
}

export async function getMemberSubscription(memberId: string) {
  return Subscription.findOne({ memberId, status: 'active' })
    .populate('planId')
    .sort({ createdAt: -1 })
    .lean();
}

// ─── Loyalty ──────────────────────────────────────────────────────────────────

export async function getLoyaltyBalance(memberId: string) {
  const member = await Member.findById(memberId).lean();
  if (!member) throw new AppError('Member not found', 404);
  return { points: member.loyaltyPoints, totalSpend: member.totalSpend };
}

export async function getLoyaltyHistory(memberId: string) {
  return LoyaltyTransaction.find({ memberId }).sort({ createdAt: -1 }).limit(50).lean();
}

export async function adjustLoyalty(companyId: string, memberId: string, points: number, note: string) {
  const member = await Member.findById(memberId);
  if (!member) throw new AppError('Member not found', 404);
  member.loyaltyPoints = Math.max(0, member.loyaltyPoints + points);
  await member.save();
  await LoyaltyTransaction.create({
    companyId,
    memberId,
    type: 'adjustment',
    points,
    balanceAfter: member.loyaltyPoints,
    note,
  });
  return { points: member.loyaltyPoints };
}
