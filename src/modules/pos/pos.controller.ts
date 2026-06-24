import { Request, Response, NextFunction } from 'express';
import * as svc from './pos.service';
import { success, fail } from '../../middleware/respond';

export async function preview(req: Request, res: Response, next: NextFunction) {
  try {
    const { branchId, lines, memberId, loyaltyPointsToRedeem } = req.body;
    if (!branchId || !lines) return fail(res, 'branchId and lines are required', 400);
    return success(res, await svc.buildCartPreview(branchId, lines, memberId, loyaltyPointsToRedeem));
  } catch (err) { next(err); }
}

export async function checkout(req: Request, res: Response, next: NextFunction) {
  try {
    const { branchId, lines, memberId, loyaltyPointsToRedeem } = req.body;
    if (!branchId || !lines?.length) return fail(res, 'branchId and lines are required', 400);
    const result = await svc.checkout({
      branchId,
      companyId: req.user!.companyId,
      cashierId: req.user!.userId,
      memberId,
      lines,
      loyaltyPointsToRedeem,
    });
    return success(res, result, 201);
  } catch (err) { next(err); }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.listOrders(branchId, req.query['date'] as string | undefined));
  } catch (err) { next(err); }
}
