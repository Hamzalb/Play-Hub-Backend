import { Types } from 'mongoose';
import { Zone, ZoneType } from '../../models/Zone';
import { AppError } from '../../middleware/error';

export async function listZones(branchId: string, companyId: string) {
  return Zone.find({ branchId, companyId }).sort({ name: 1 }).lean();
}

export async function getZone(zoneId: string, companyId: string) {
  const zone = await Zone.findOne({ _id: new Types.ObjectId(zoneId), companyId }).lean();
  if (!zone) throw new AppError('Zone not found', 404);
  return zone;
}

export async function createZone(branchId: string, companyId: string, dto: {
  name: string; type: ZoneType; capacity: number; pricePerHour: number; maintenanceNote?: string;
}) {
  return (await Zone.create({ branchId, companyId, ...dto })).toObject();
}

export async function updateZone(zoneId: string, companyId: string, dto: Partial<{
  name: string; type: ZoneType; capacity: number; pricePerHour: number;
  isActive: boolean; maintenanceNote: string;
}>) {
  const zone = await Zone.findOneAndUpdate(
    { _id: new Types.ObjectId(zoneId), companyId },
    { $set: dto },
    { new: true }
  ).lean();
  if (!zone) throw new AppError('Zone not found', 404);
  return zone;
}

export async function deleteZone(zoneId: string, companyId: string) {
  return updateZone(zoneId, companyId, { isActive: false });
}
