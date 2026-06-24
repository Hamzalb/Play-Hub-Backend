import { Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../../models/User';
import { Shift } from '../../models/Shift';
import { AppError } from '../../middleware/error';

export async function listStaff(companyId: string, branchId?: string) {
  const query: Record<string, unknown> = { companyId, role: { $ne: 'super_admin' } };
  if (branchId) query['branchId'] = branchId;
  return User.find(query).sort({ name: 1 }).lean();
}

export async function createStaff(companyId: string, branchId: string, dto: {
  name: string; email: string; password: string; role: 'branch_manager' | 'staff';
}) {
  const exists = await User.findOne({ email: dto.email.toLowerCase() });
  if (exists) throw new AppError('Email already in use', 409);

  const passwordHash = await bcrypt.hash(dto.password, 12);
  return (await User.create({
    companyId, branchId: new Types.ObjectId(branchId),
    name: dto.name, email: dto.email.toLowerCase(), passwordHash, role: dto.role,
  })).toJSON();
}

export async function updateStaff(userId: string, companyId: string, dto: Partial<{ name: string; isActive: boolean }>) {
  const user = await User.findOneAndUpdate(
    { _id: new Types.ObjectId(userId), companyId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!user) throw new AppError('Staff not found', 404);
  return user;
}

// Shifts
export async function listShifts(branchId: string, from?: string, to?: string) {
  const query: Record<string, unknown> = { branchId };
  if (from || to) {
    query['scheduledStart'] = {};
    if (from) (query['scheduledStart'] as Record<string, unknown>)['$gte'] = new Date(from);
    if (to)   (query['scheduledStart'] as Record<string, unknown>)['$lte'] = new Date(to);
  }
  return Shift.find(query).populate('userId', 'name email role').sort({ scheduledStart: 1 }).lean();
}

export async function createShift(companyId: string, branchId: string, dto: {
  userId: string; scheduledStart: string; scheduledEnd: string; note?: string;
}) {
  return (await Shift.create({
    companyId, branchId,
    userId: new Types.ObjectId(dto.userId),
    scheduledStart: new Date(dto.scheduledStart),
    scheduledEnd:   new Date(dto.scheduledEnd),
    note: dto.note,
  })).toObject();
}

export async function clockIn(shiftId: string, branchId: string) {
  const shift = await Shift.findOneAndUpdate(
    { _id: new Types.ObjectId(shiftId), branchId },
    { $set: { actualStart: new Date() } },
    { new: true }
  ).lean();
  if (!shift) throw new AppError('Shift not found', 404);
  return shift;
}

export async function clockOut(shiftId: string, branchId: string) {
  const shift = await Shift.findOneAndUpdate(
    { _id: new Types.ObjectId(shiftId), branchId },
    { $set: { actualEnd: new Date() } },
    { new: true }
  ).lean();
  if (!shift) throw new AppError('Shift not found', 404);
  return shift;
}
