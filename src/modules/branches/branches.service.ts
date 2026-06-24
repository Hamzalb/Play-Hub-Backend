import { Types } from 'mongoose';
import { Branch } from '../../models/Branch';
import { Zone } from '../../models/Zone';
import { AppError } from '../../middleware/error';

// ─── Branch CRUD ──────────────────────────────────────────────────────────────

export async function listBranches(companyId: string) {
  return Branch.find({ companyId }).sort({ name: 1 }).lean();
}

export async function getBranch(branchId: string, companyId: string) {
  const branch = await Branch.findOne({
    _id: new Types.ObjectId(branchId),
    companyId,
  }).lean();
  if (!branch) throw new AppError('Branch not found', 404);
  return branch;
}

export async function createBranch(companyId: string, dto: {
  name: string;
  address: string;
  phone?: string;
  timezone?: string;
}) {
  const branch = await Branch.create({
    companyId,
    name: dto.name.trim(),
    address: dto.address,
    phone: dto.phone,
    timezone: dto.timezone ?? 'UTC',
  });
  return branch.toObject();
}

export async function updateBranch(
  branchId: string,
  companyId: string,
  dto: Partial<{ name: string; address: string; phone: string; timezone: string; isActive: boolean }>
) {
  const branch = await Branch.findOneAndUpdate(
    { _id: new Types.ObjectId(branchId), companyId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!branch) throw new AppError('Branch not found', 404);
  return branch;
}

export async function deleteBranch(branchId: string, companyId: string) {
  const result = await Branch.deleteOne({ _id: new Types.ObjectId(branchId), companyId });
  if (result.deletedCount === 0) throw new AppError('Branch not found', 404);
}

// ─── Zone CRUD ────────────────────────────────────────────────────────────────

export async function listZones(branchId: string) {
  return Zone.find({ branchId }).sort({ name: 1 }).lean();
}

export async function createZone(companyId: string, branchId: string, dto: {
  name: string;
  type: string;
  capacity: number;
  pricePerHour: number;
}) {
  const zone = await Zone.create({
    branchId,
    companyId,
    name: dto.name.trim(),
    type: dto.type,
    capacity: dto.capacity,
    pricePerHour: dto.pricePerHour,
  });
  return zone.toObject();
}

export async function updateZone(
  zoneId: string,
  branchId: string,
  dto: Partial<{ name: string; capacity: number; pricePerHour: number; isActive: boolean; maintenanceNote: string }>
) {
  const zone = await Zone.findOneAndUpdate(
    { _id: new Types.ObjectId(zoneId), branchId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!zone) throw new AppError('Zone not found', 404);
  return zone;
}
