import { Request, Response, NextFunction } from 'express';
import * as svc from './branches.service';
import { success } from '../../middleware/respond';

// ─── Branches ─────────────────────────────────────────────────────────────────

export async function listBranches(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.listBranches(req.user!.companyId);
    return success(res, data);
  } catch (err) { next(err); }
}

export async function getBranch(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.getBranch(req.params['id']!, req.user!.companyId);
    return success(res, data);
  } catch (err) { next(err); }
}

export async function createBranch(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.createBranch(req.user!.companyId, req.body);
    return success(res, data, 201);
  } catch (err) { next(err); }
}

export async function updateBranch(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.updateBranch(req.params['id']!, req.user!.companyId, req.body);
    return success(res, data);
  } catch (err) { next(err); }
}

export async function deleteBranch(req: Request, res: Response, next: NextFunction) {
  try {
    await svc.deleteBranch(req.params['id']!, req.user!.companyId);
    return success(res, { message: 'Branch deleted' });
  } catch (err) { next(err); }
}

// ─── Zones ────────────────────────────────────────────────────────────────────

export async function listZones(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.listZones(req.params['branchId']!);
    return success(res, data);
  } catch (err) { next(err); }
}

export async function createZone(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.createZone(req.user!.companyId, req.params['branchId']!, req.body);
    return success(res, data, 201);
  } catch (err) { next(err); }
}

export async function updateZone(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await svc.updateZone(req.params['zoneId']!, req.params['branchId']!, req.body);
    return success(res, data);
  } catch (err) { next(err); }
}
