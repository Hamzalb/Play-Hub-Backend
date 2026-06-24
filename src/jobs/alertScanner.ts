import { Product } from '../models/Product';
import { Subscription } from '../models/Subscription';
import { Branch } from '../models/Branch';
import { Alert } from '../models/Alert';
import { getIO } from '../config/socket';
import { branchRoom } from '../types';
import { Types } from 'mongoose';

async function createAlertIfNew(dto: {
  branchId: string;
  companyId: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  refModel?: string;
  refId?: Types.ObjectId;
}) {
  const exists = await Alert.findOne({
    branchId: dto.branchId,
    type: dto.type,
    refId: dto.refId,
    isResolved: false,
  });
  if (exists) return;

  const alert = await Alert.create(dto);
  try {
    getIO().to(branchRoom(dto.branchId)).emit('alert:new', { alertId: alert._id.toString() });
  } catch {/* ignore — may not be connected yet */}
}

export async function runAlertScans(): Promise<void> {
  const branches = await Branch.find({ isActive: true }).lean();

  for (const branch of branches) {
    const branchId = branch._id.toString();
    const companyId = branch.companyId.toString();

    // ── Low-stock scan ────────────────────────────────────────────────────────
    const lowStockProducts = await Product.find({
      branchId,
      isActive: true,
      $expr: { $lte: ['$stock', '$reorderThreshold'] },
    }).lean();

    for (const p of lowStockProducts) {
      await createAlertIfNew({
        branchId, companyId,
        type: 'low_stock', severity: 'warning',
        title: `Low stock: ${p.name}`,
        message: `${p.name} has ${p.stock} units remaining (threshold: ${p.reorderThreshold})`,
        refModel: 'Product', refId: p._id,
      });
    }

    // ── Subscription expiry scan (next 7 days) ────────────────────────────────
    const soon = new Date();
    soon.setDate(soon.getDate() + 7);

    const expiringSubs = await Subscription.find({
      companyId,
      status: 'active',
      endDate: { $lte: soon },
    }).populate('memberId', 'name email').lean();

    for (const sub of expiringSubs) {
      const member = sub.memberId as unknown as { name: string; _id: Types.ObjectId };
      await createAlertIfNew({
        branchId, companyId,
        type: 'subscription_expiry', severity: 'info',
        title: `Subscription expiring: ${member.name}`,
        message: `${member.name}'s subscription expires on ${sub.endDate.toLocaleDateString()}`,
        refModel: 'Subscription', refId: sub._id as Types.ObjectId,
      });
    }
  }
}
