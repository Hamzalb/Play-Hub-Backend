import { Types } from 'mongoose';
import { Booking } from '../../models/Booking';
import { Zone } from '../../models/Zone';
import { AppError } from '../../middleware/error';
import { resolvePrice } from '../pricing/pricing.service';
import { getIO } from '../../config/socket';
import { branchRoom } from '../../types';

// ─── availability ─────────────────────────────────────────────────────────────
// Returns array of zones with their available slot count for a given date window.

export async function getAvailability(branchId: string, date: string) {
  const dayStart = new Date(`${date}T00:00:00.000Z`);
  const dayEnd   = new Date(`${date}T23:59:59.999Z`);

  const zones = await Zone.find({ branchId, isActive: true }).lean();

  const bookingsToday = await Booking.find({
    branchId,
    status: { $in: ['confirmed', 'active'] },
    startTime: { $gte: dayStart, $lte: dayEnd },
  }).lean();

  return zones.map((z) => {
    const occupied = bookingsToday.filter(
      (b) => b.zoneId.toString() === z._id.toString()
    ).length;
    return {
      zone: z,
      capacity: z.capacity,
      occupied,
      available: Math.max(0, z.capacity - occupied),
    };
  });
}

// ─── createBooking ────────────────────────────────────────────────────────────

export async function createBooking(dto: {
  branchId: string;
  zoneId: string;
  startTime: Date;
  durationMinutes: number;
  memberId?: string;
  guestName?: string;
  notes?: string;
  createdBy: string;
}) {
  const endTime = new Date(dto.startTime.getTime() + dto.durationMinutes * 60 * 1000);

  // Capacity check
  const zone = await Zone.findById(dto.zoneId).lean();
  if (!zone || !zone.isActive) throw new AppError('Zone not found or inactive', 404);

  const overlapping = await Booking.countDocuments({
    zoneId: dto.zoneId,
    status: { $in: ['confirmed', 'active'] },
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: dto.startTime } },
    ],
  });

  if (overlapping >= zone.capacity) {
    throw new AppError('Zone is fully booked for the requested time slot', 409);
  }

  const priceResult = await resolvePrice(dto.zoneId, dto.startTime, dto.branchId);
  const price = parseFloat(
    ((priceResult.finalPrice / 60) * dto.durationMinutes).toFixed(2)
  );

  const booking = await Booking.create({
    branchId: dto.branchId,
    companyId: zone.companyId,
    zoneId: dto.zoneId,
    memberId: dto.memberId ? new Types.ObjectId(dto.memberId) : undefined,
    guestName: dto.guestName,
    startTime: dto.startTime,
    endTime,
    durationMinutes: dto.durationMinutes,
    price,
    createdBy: new Types.ObjectId(dto.createdBy),
    notes: dto.notes,
  });

  // Emit live availability update to branch room
  try {
    getIO().to(branchRoom(dto.branchId)).emit('booking:created', {
      bookingId: booking._id.toString(),
      zoneId: dto.zoneId,
      branchId: dto.branchId,
    });
  } catch {/* socket not yet initialized in tests */}

  return booking.toObject();
}

// ─── cancelBooking ────────────────────────────────────────────────────────────

export async function cancelBooking(bookingId: string, branchId: string) {
  const booking = await Booking.findOneAndUpdate(
    { _id: new Types.ObjectId(bookingId), branchId, status: { $in: ['confirmed', 'pending'] } },
    { $set: { status: 'cancelled' } },
    { new: true }
  ).lean();
  if (!booking) throw new AppError('Booking not found or cannot be cancelled', 404);

  try {
    getIO().to(branchRoom(branchId)).emit('booking:cancelled', { bookingId, branchId });
  } catch {/* ignore */}

  return booking;
}

// ─── checkIn ─────────────────────────────────────────────────────────────────

export async function checkIn(bookingId: string, branchId: string) {
  const booking = await Booking.findOneAndUpdate(
    { _id: new Types.ObjectId(bookingId), branchId, status: 'confirmed' },
    { $set: { status: 'active', checkedInAt: new Date() } },
    { new: true }
  ).lean();
  if (!booking) throw new AppError('Booking not found or not in confirmed state', 404);

  try {
    getIO().to(branchRoom(branchId)).emit('booking:checkedin', { bookingId, branchId });
  } catch {/* ignore */}

  return booking;
}

// ─── listBookings ─────────────────────────────────────────────────────────────

export async function listBookings(branchId: string, date?: string, status?: string) {
  const query: Record<string, unknown> = { branchId };
  if (date) {
    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd   = new Date(`${date}T23:59:59.999Z`);
    query['startTime'] = { $gte: dayStart, $lte: dayEnd };
  }
  if (status) query['status'] = status;

  return Booking.find(query)
    .sort({ startTime: 1 })
    .populate('zoneId', 'name type')
    .populate('memberId', 'name email')
    .lean();
}

export async function getBooking(bookingId: string, branchId: string) {
  const booking = await Booking.findOne({ _id: new Types.ObjectId(bookingId), branchId })
    .populate('zoneId', 'name type')
    .populate('memberId', 'name email')
    .lean();
  if (!booking) throw new AppError('Booking not found', 404);
  return booking;
}
