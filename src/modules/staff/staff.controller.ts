import { Request, Response, NextFunction } from 'express';
import * as svc from './staff.service';
import { success, fail } from '../../middleware/respond';

export async function listStaff(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.listStaff(req.user!.companyId, req.user!.branchId ?? (req.query['branchId'] as string)));
  } catch (err) { next(err); }
}

export async function createStaff(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.body.branchId ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    if (!req.body.name || !req.body.email || !req.body.password) return fail(res, 'name, email, password required', 400);
    return success(res, await svc.createStaff(req.user!.companyId, branchId, req.body), 201);
  } catch (err) { next(err); }
}

export async function updateStaff(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.updateStaff(req.params['id']!, req.user!.companyId, req.body));
  } catch (err) { next(err); }
}

export async function listShifts(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.listShifts(branchId, req.query['from'] as string, req.query['to'] as string));
  } catch (err) { next(err); }
}

export async function createShift(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.body.branchId ?? req.user!.branchId;
    return success(res, await svc.createShift(req.user!.companyId, branchId, req.body), 201);
  } catch (err) { next(err); }
}

export async function clockIn(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    return success(res, await svc.clockIn(req.params['id']!, branchId!));
  } catch (err) { next(err); }
}

export async function clockOut(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    return success(res, await svc.clockOut(req.params['id']!, branchId!));
  } catch (err) { next(err); }
}
