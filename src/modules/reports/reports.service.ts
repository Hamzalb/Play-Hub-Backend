import { Branch } from '../../models/Branch';
import { Order } from '../../models/Order';
import { Member } from '../../models/Member';
import { LoyaltyTransaction } from '../../models/LoyaltyTransaction';
import { Report } from '../../models/Report';

export async function generateDailyReport(branchId: string, companyId: string, date: string) {
  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd   = new Date(`${date}T23:59:59.999Z`);

  const orders = await Order.find({
    branchId,
    createdAt: { $gte: dayStart, $lte: dayEnd },
    paymentStatus: 'completed',
  }).lean();

  let sessionRevenue = 0;
  let productRevenue = 0;
  let completedSessions = 0;
  const productMap: Map<string, { name: string; qty: number; revenue: number }> = new Map();

  for (const order of orders) {
    for (const line of order.lines) {
      if (line.type === 'session') {
        sessionRevenue += line.total;
        completedSessions++;
      } else {
        productRevenue += line.total;
        const key = line.refId.toString();
        const existing = productMap.get(key);
        if (existing) {
          existing.qty += line.qty;
          existing.revenue += line.total;
        } else {
          productMap.set(key, { name: line.name, qty: line.qty, revenue: line.total });
        }
      }
    }
  }

  const newMembers = await Member.countDocuments({
    companyId,
    memberSince: { $gte: dayStart, $lte: dayEnd },
  });

  const loyaltyEarned = await LoyaltyTransaction.aggregate([
    { $match: { companyId, type: 'earn', createdAt: { $gte: dayStart, $lte: dayEnd } } },
    { $group: { _id: null, total: { $sum: '$points' } } },
  ]);

  const loyaltyRedeemed = await LoyaltyTransaction.aggregate([
    { $match: { companyId, type: 'redeem', createdAt: { $gte: dayStart, $lte: dayEnd } } },
    { $group: { _id: null, total: { $sum: { $abs: '$points' } } } },
  ]);

  const topProducts = Array.from(productMap.entries())
    .map(([productId, data]) => ({ productId, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const report = await Report.findOneAndUpdate(
    { branchId, date },
    {
      $set: {
        companyId,
        totalRevenue:          parseFloat((sessionRevenue + productRevenue).toFixed(2)),
        sessionRevenue:        parseFloat(sessionRevenue.toFixed(2)),
        productRevenue:        parseFloat(productRevenue.toFixed(2)),
        totalOrders:           orders.length,
        completedSessions,
        newMembers,
        loyaltyPointsAwarded:  loyaltyEarned[0]?.total ?? 0,
        loyaltyPointsRedeemed: loyaltyRedeemed[0]?.total ?? 0,
        topProducts,
        generatedAt:           new Date(),
      },
    },
    { upsert: true, new: true }
  ).lean();

  return report;
}

export async function runNightlyReports() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const date = yesterday.toISOString().slice(0, 10);

  const branches = await Branch.find({ isActive: true }).lean();
  const results = [];
  for (const branch of branches) {
    try {
      const report = await generateDailyReport(branch._id.toString(), branch.companyId.toString(), date);
      results.push({ branchId: branch._id.toString(), date, ok: true, reportId: report?._id });
    } catch (err) {
      results.push({ branchId: branch._id.toString(), date, ok: false, error: String(err) });
    }
  }
  return results;
}

export async function listReports(branchId: string, limit = 30) {
  return Report.find({ branchId }).sort({ date: -1 }).limit(limit).lean();
}

export async function getReport(branchId: string, date: string) {
  return Report.findOne({ branchId, date }).lean();
}
