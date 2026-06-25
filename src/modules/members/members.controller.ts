import { Request, Response, NextFunction } from 'express';
import * as svc from './members.service';
import { success, fail } from '../../middleware/respond';

// Members
export async function listMembers(req: Request, res: Response, next: NextFunction) {
  try {
    const { members, pagination } = await svc.listMembers(req.user!.companyId, Number(req.query['page'] ?? 1));
    return success(res, members, 200, pagination);
  } catch (err) { next(err); }
}

export async function getMember(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.getMember(req.params['id']!, req.user!.companyId));
  } catch (err) { next(err); }
}

export async function createMember(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.body.name || !req.body.email) return fail(res, 'name and email required', 400);
    return success(res, await svc.createMember(req.user!.companyId, req.body), 201);
  } catch (err) { next(err); }
}

export async function updateMember(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.updateMember(req.params['id']!, req.user!.companyId, req.body));
  } catch (err) { next(err); }
}

// Plans
export async function listPlans(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.listPlans(req.user!.companyId));
  } catch (err) { next(err); }
}

export async function createPlan(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.createPlan(req.user!.companyId, req.body), 201);
  } catch (err) { next(err); }
}

// Subscriptions
export async function subscribe(req: Request, res: Response, next: NextFunction) {
  try {
    const { planId } = req.body;
    if (!planId) return fail(res, 'planId required', 400);
    return success(res, await svc.subscribe(req.user!.companyId, req.params['memberId']!, planId), 201);
  } catch (err) { next(err); }
}

export async function selfSubscribe(req: Request, res: Response, next: NextFunction) {
  try {
    const { planId } = req.body;
    if (!planId) return fail(res, 'planId required', 400);
    const { User } = await import('../../models/User');
    const user = await User.findById(req.user!.userId).lean();
    if (!user) return fail(res, 'User not found', 404);
    return success(res, await svc.selfSubscribe(req.user!.companyId, user.email, user.name, planId), 201);
  } catch (err) { next(err); }
}

export async function getSelfSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const { User } = await import('../../models/User');
    const user = await User.findById(req.user!.userId).lean();
    if (!user) return fail(res, 'User not found', 404);
    return success(res, await svc.getSelfSubscription(req.user!.companyId, user.email));
  } catch (err) { next(err); }
}

export async function listPendingSubs(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.listPendingSubs(req.user!.companyId));
  } catch (err) { next(err); }
}

export async function approveSub(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.approveSub(req.user!.companyId, req.params['subId']!));
  } catch (err) { next(err); }
}

export async function getMemberSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.getMemberSubscription(req.params['memberId']!));
  } catch (err) { next(err); }
}

// Loyalty
export async function getLoyaltyBalance(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.getLoyaltyBalance(req.params['memberId']!));
  } catch (err) { next(err); }
}

export async function getLoyaltyHistory(req: Request, res: Response, next: NextFunction) {
  try {
    return success(res, await svc.getLoyaltyHistory(req.params['memberId']!));
  } catch (err) { next(err); }
}

export async function adjustLoyalty(req: Request, res: Response, next: NextFunction) {
  try {
    const { points, note } = req.body;
    if (!points) return fail(res, 'points required', 400);
    return success(res, await svc.adjustLoyalty(req.user!.companyId, req.params['memberId']!, Number(points), note ?? ''));
  } catch (err) { next(err); }
}
