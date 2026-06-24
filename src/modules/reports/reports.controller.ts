import { Request, Response, NextFunction } from 'express';
import * as svc from './reports.service';
import { success, fail } from '../../middleware/respond';

export async function listReports(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.listReports(branchId));
  } catch (err) { next(err); }
}

export async function getReport(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    const date = req.params['date'] ?? new Date().toISOString().slice(0, 10);
    return success(res, await svc.getReport(branchId!, date));
  } catch (err) { next(err); }
}

export async function generateReport(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.body.branchId ?? req.user!.branchId;
    const date     = req.body.date ?? new Date().toISOString().slice(0, 10);
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.generateDailyReport(branchId, req.user!.companyId, date));
  } catch (err) { next(err); }
}
