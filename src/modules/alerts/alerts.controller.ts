import { Request, Response, NextFunction } from 'express';
import * as svc from './alerts.service';
import { success } from '../../middleware/respond';

export async function listAlerts(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    return success(res, await svc.listAlerts(branchId!, req.query['resolved'] === 'true'));
  } catch (err) { next(err); }
}

export async function acknowledge(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.acknowledgeAlert(req.params['id']!, req.user!.userId));
  } catch (err) { next(err); }
}

export async function resolve(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.resolveAlert(req.params['id']!));
  } catch (err) { next(err); }
}
