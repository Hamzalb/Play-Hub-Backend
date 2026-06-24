import { Types } from 'mongoose';
import { Alert } from '../../models/Alert';
import { AppError } from '../../middleware/error';

export async function listAlerts(branchId: string, resolved = false) {
  return Alert.find({ branchId, isResolved: resolved }).sort({ createdAt: -1 }).limit(100).lean();
}

export async function acknowledgeAlert(alertId: string, userId: string) {
  const alert = await Alert.findByIdAndUpdate(
    new Types.ObjectId(alertId),
    { $set: { isAcknowledged: true, acknowledgedBy: new Types.ObjectId(userId), acknowledgedAt: new Date() } },
    { new: true }
  ).lean();
  if (!alert) throw new AppError('Alert not found', 404);
  return alert;
}

export async function resolveAlert(alertId: string) {
  const alert = await Alert.findByIdAndUpdate(
    new Types.ObjectId(alertId),
    { $set: { isResolved: true, resolvedAt: new Date() } },
    { new: true }
  ).lean();
  if (!alert) throw new AppError('Alert not found', 404);
  return alert;
}
