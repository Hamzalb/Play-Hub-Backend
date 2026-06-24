import { Request, Response, NextFunction } from 'express';
import * as svc from './bookings.service';
import { success, fail } from '../../middleware/respond';

export async function getAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    const date     = (req.query['date'] as string) ?? new Date().toISOString().slice(0, 10);
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.getAvailability(branchId, date));
  } catch (err) { next(err); }
}

export async function listBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.listBookings(
      branchId,
      req.query['date'] as string | undefined,
      req.query['status'] as string | undefined,
    ));
  } catch (err) { next(err); }
}

export async function getBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? (req.query['branchId'] as string);
    return success(res, await svc.getBooking(req.params['id']!, branchId!));
  } catch (err) { next(err); }
}

export async function createBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const { branchId, zoneId, startTime, durationMinutes, memberId, guestName, notes } = req.body;
    if (!branchId || !zoneId || !startTime || !durationMinutes) {
      return fail(res, 'branchId, zoneId, startTime, durationMinutes are required', 400);
    }
    const data = await svc.createBooking({
      branchId,
      zoneId,
      startTime: new Date(startTime),
      durationMinutes: Number(durationMinutes),
      memberId,
      guestName,
      notes,
      createdBy: req.user!.userId,
    });
    return success(res, data, 201);
  } catch (err) { next(err); }
}

export async function cancelBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    return success(res, await svc.cancelBooking(req.params['id']!, branchId!));
  } catch (err) { next(err); }
}

export async function checkIn(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    return success(res, await svc.checkIn(req.params['id']!, branchId!));
  } catch (err) { next(err); }
}
