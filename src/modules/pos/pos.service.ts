import { Types } from 'mongoose';
import { Order } from '../../models/Order';
import { Payment } from '../../models/Payment';
import { Product } from '../../models/Product';
import { InventoryMovement } from '../../models/InventoryMovement';
import { Member } from '../../models/Member';
import { LoyaltyTransaction } from '../../models/LoyaltyTransaction';
import { Booking } from '../../models/Booking';
import { AppError } from '../../middleware/error';
import { getPaymentAdapter } from '../../payments';
import { env } from '../../config/env';
import { resolvePrice } from '../pricing/pricing.service';
import { getIO } from '../../config/socket';
import { branchRoom } from '../../types';
import { Alert } from '../../models/Alert';

const LOYALTY_EARN_RATE   = 1;     // 1 point per $1 spent
const LOYALTY_REDEEM_RATE = 0.01;  // 1 point = $0.01
const TAX_RATE            = 0.08;  // 8% — configurable later

export interface CartLine {
  type: 'session' | 'product';
  refId: string;           // bookingId or productId
  qty: number;
  durationMinutes?: number; // for sessions
}

export async function buildCartPreview(
  branchId: string,
  lines: CartLine[],
  memberId?: string,
  loyaltyPointsToRedeem: number = 0
) {
  const resolvedLines = [];
  let subtotal = 0;

  for (const line of lines) {
    if (line.type === 'session') {
      const booking = await Booking.findById(line.refId).populate('zoneId').lean();
      if (!booking) throw new AppError(`Booking ${line.refId} not found`, 404);

      const priceRes = await resolvePrice(
        (booking.zoneId as unknown as { _id: string; name: string }).toString()
          ?? booking.zoneId.toString(),
        booking.startTime,
        branchId
      );
      const sessionPrice = parseFloat(
        ((priceRes.finalPrice / 60) * booking.durationMinutes).toFixed(2)
      );
      resolvedLines.push({
        type: 'session' as const,
        refId: new Types.ObjectId(line.refId),
        name: `Session — ${ (booking.zoneId as unknown as { name: string }).name ?? 'Zone'}`,
        qty: 1,
        unitPrice: sessionPrice,
        total: sessionPrice,
      });
      subtotal += sessionPrice;
    } else {
      const product = await Product.findOne({ _id: line.refId, branchId }).lean();
      if (!product) throw new AppError(`Product ${line.refId} not found`, 404);
      if (product.stock < line.qty) throw new AppError(`Insufficient stock for ${product.name}`, 409);

      const lineTotal = parseFloat((product.price * line.qty).toFixed(2));
      resolvedLines.push({
        type: 'product' as const,
        refId: new Types.ObjectId(line.refId),
        name: product.name,
        qty: line.qty,
        unitPrice: product.price,
        total: lineTotal,
      });
      subtotal += lineTotal;
    }
  }

  let loyaltyDiscount = 0;
  if (loyaltyPointsToRedeem > 0 && memberId) {
    const member = await Member.findById(memberId).lean();
    const maxRedeemable = Math.min(loyaltyPointsToRedeem, member?.loyaltyPoints ?? 0);
    loyaltyDiscount = parseFloat((maxRedeemable * LOYALTY_REDEEM_RATE).toFixed(2));
  }

  const taxableAmount = Math.max(0, subtotal - loyaltyDiscount);
  const taxAmount     = parseFloat((taxableAmount * TAX_RATE).toFixed(2));
  const total         = parseFloat((taxableAmount + taxAmount).toFixed(2));

  return { lines: resolvedLines, subtotal, loyaltyRedeemed: loyaltyDiscount, taxAmount, total };
}

export async function checkout(dto: {
  branchId: string;
  companyId: string;
  cashierId: string;
  memberId?: string;
  lines: CartLine[];
  loyaltyPointsToRedeem?: number;
}) {
  const preview = await buildCartPreview(
    dto.branchId,
    dto.lines,
    dto.memberId,
    dto.loyaltyPointsToRedeem ?? 0
  );

  // Create order
  const order = await Order.create({
    branchId:        dto.branchId,
    companyId:       dto.companyId,
    cashierId:       new Types.ObjectId(dto.cashierId),
    memberId:        dto.memberId ? new Types.ObjectId(dto.memberId) : undefined,
    lines:           preview.lines,
    subtotal:        preview.subtotal,
    discountAmount:  0,
    loyaltyRedeemed: preview.loyaltyRedeemed,
    taxAmount:       preview.taxAmount,
    total:           preview.total,
    paymentStatus:   'pending',
  });

  // Process payment via adapter
  const adapter = getPaymentAdapter();
  const chargeResult = await adapter.charge({
    amount:      Math.round(preview.total * 100), // cents
    currency:    'USD',
    reference:   order._id.toString(),
    description: `PlayHub Order ${order._id}`,
  });

  // Save payment record
  const payment = await Payment.create({
    orderId:     order._id,
    branchId:    dto.branchId,
    provider:    env.PAYMENT_PROVIDER,
    amount:      preview.total,
    currency:    'USD',
    status:      chargeResult.status,
    externalRef: chargeResult.externalRef,
  });

  // Update order with payment result
  await Order.updateOne(
    { _id: order._id },
    {
      $set: {
        paymentStatus: chargeResult.status,
        paymentRef:    chargeResult.externalRef,
      },
    }
  );

  if (chargeResult.status !== 'completed') {
    throw new AppError('Payment failed — please retry', 402);
  }

  // ── Post-payment side effects ─────────────────────────────────────────────

  // 1. Deduct product stock + log inventory movements
  for (const line of preview.lines) {
    if (line.type === 'product') {
      const product = await Product.findByIdAndUpdate(
        line.refId,
        { $inc: { stock: -line.qty } },
        { new: true }
      ).lean();

      if (product) {
        await InventoryMovement.create({
          branchId:   dto.branchId,
          productId:  line.refId,
          type:       'sale',
          qty:        -line.qty,
          stockAfter: product.stock,
          note:       `Order ${order._id}`,
          createdBy:  new Types.ObjectId(dto.cashierId),
        });

        // Low-stock alert
        if (product.stock <= product.reorderThreshold) {
          const exists = await Alert.findOne({
            branchId:   dto.branchId,
            type:       'low_stock',
            refId:      line.refId,
            isResolved: false,
          });
          if (!exists) {
            const alert = await Alert.create({
              branchId:   dto.branchId,
              companyId:  dto.companyId,
              type:       'low_stock',
              severity:   'warning',
              title:      `Low stock: ${product.name}`,
              message:    `${product.name} has ${product.stock} units remaining (threshold: ${product.reorderThreshold})`,
              refModel:   'Product',
              refId:      line.refId,
            });
            try {
              getIO().to(branchRoom(dto.branchId)).emit('alert:new', { alertId: alert._id.toString() });
            } catch {/* ignore */}
          }
        }
      }
    }
  }

  // 2. Mark session bookings as completed
  for (const line of preview.lines) {
    if (line.type === 'session') {
      await Booking.updateOne(
        { _id: line.refId },
        { $set: { status: 'completed', orderId: order._id } }
      );
    }
  }

  // 3. Loyalty — redeem + earn
  if (dto.memberId) {
    const member = await Member.findById(dto.memberId);
    if (member) {
      let pointsDelta = 0;

      // Redeem
      if (dto.loyaltyPointsToRedeem && dto.loyaltyPointsToRedeem > 0) {
        const redeemed = Math.min(dto.loyaltyPointsToRedeem, member.loyaltyPoints);
        member.loyaltyPoints -= redeemed;
        pointsDelta -= redeemed;
        await LoyaltyTransaction.create({
          companyId:    dto.companyId,
          memberId:     member._id,
          orderId:      order._id,
          type:         'redeem',
          points:       -redeemed,
          balanceAfter: member.loyaltyPoints,
          note:         `Redeemed at order ${order._id}`,
        });
      }

      // Earn — 1 point per $1
      const earned = Math.floor(preview.total * LOYALTY_EARN_RATE);
      if (earned > 0) {
        member.loyaltyPoints += earned;
        pointsDelta += earned;
        await LoyaltyTransaction.create({
          companyId:    dto.companyId,
          memberId:     member._id,
          orderId:      order._id,
          type:         'earn',
          points:       earned,
          balanceAfter: member.loyaltyPoints,
          note:         `Earned at order ${order._id}`,
        });
      }

      member.totalSpend += preview.total;
      await member.save();
    }
  }

  // 4. Emit live POS update
  try {
    getIO().to(branchRoom(dto.branchId)).emit('pos:checkout', {
      orderId:  order._id.toString(),
      branchId: dto.branchId,
      total:    preview.total,
    });
  } catch {/* ignore */}

  return {
    order:   order.toObject(),
    payment: payment.toObject(),
    preview,
  };
}

export async function listOrders(branchId: string, date?: string) {
  const query: Record<string, unknown> = { branchId };
  if (date) {
    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd   = new Date(`${date}T23:59:59.999Z`);
    query['createdAt'] = { $gte: dayStart, $lte: dayEnd };
  }
  return Order.find(query).sort({ createdAt: -1 }).limit(100).lean();
}
