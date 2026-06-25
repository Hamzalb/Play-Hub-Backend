import { Request, Response, NextFunction } from 'express';
import * as svc from './zones.service';
import { success, fail } from '../../middleware/respond';

export async function listZones(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.listZones(branchId, req.user!.companyId));
  } catch (err) { next(err); }
}

export async function getZone(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.getZone(req.params['id']!, req.user!.companyId));
  } catch (err) { next(err); }
}

export async function createZone(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, type, capacity, pricePerHour, maintenanceNote } = req.body;
    if (!name || !type || !capacity || pricePerHour === undefined) {
      return fail(res, 'name, type, capacity and pricePerHour required', 400);
    }
    const branchId = req.body.branchId ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.createZone(branchId, req.user!.companyId, { name, type, capacity: Number(capacity), pricePerHour: Number(pricePerHour), maintenanceNote }), 201);
  } catch (err) { next(err); }
}

export async function updateZone(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.updateZone(req.params['id']!, req.user!.companyId, req.body));
  } catch (err) { next(err); }
}

export async function deleteZone(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.deleteZone(req.params['id']!, req.user!.companyId));
  } catch (err) { next(err); }
}
