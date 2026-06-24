import { Request, Response, NextFunction } from 'express';
import * as svc from './pricing.service';
import { success } from '../../middleware/respond';

// GET /pricing/rules?branchId=...
export async function listRules(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return res.status(400).json({ status: 'error', message: 'branchId required' });
    return success(res, await svc.listRules(branchId));
  } catch (err) { next(err); }
}

// POST /pricing/rules
export async function createRule(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.body.branchId ?? req.user!.branchId;
    const data = await svc.createRule(req.user!.companyId, branchId, req.body);
    return success(res, data, 201);
  } catch (err) { next(err); }
}

// PATCH /pricing/rules/:id
export async function updateRule(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    const data = await svc.updateRule(req.params['id']!, branchId, req.body);
    return success(res, data);
  } catch (err) { next(err); }
}

// DELETE /pricing/rules/:id
export async function deleteRule(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? (req.query['branchId'] as string);
    await svc.deleteRule(req.params['id']!, branchId);
    return success(res, { message: 'Rule deleted' });
  } catch (err) { next(err); }
}

// POST /pricing/resolve   { zoneId, datetime, branchId }
export async function resolve(req: Request, res: Response, next: NextFunction) {
  try {
    const { zoneId, datetime, branchId } = req.body as {
      zoneId: string;
      datetime: string;
      branchId: string;
    };
    const data = await svc.resolvePrice(zoneId, new Date(datetime), branchId);
    return success(res, data);
  } catch (err) { next(err); }
}
