import { Request, Response, NextFunction } from 'express';
import * as svc from './inventory.service';
import { success, fail } from '../../middleware/respond';

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    const page  = Number(req.query['page']  ?? 1);
    const limit = Number(req.query['limit'] ?? 20);
    const { products, pagination } = await svc.listProducts(branchId, req.query['category'] as string | undefined, page, limit);
    return success(res, products, 200, pagination);
  } catch (err) { next(err); }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.body.branchId ?? req.user!.branchId;
    if (!branchId) return fail(res, 'branchId required', 400);
    return success(res, await svc.createProduct(req.user!.companyId, branchId, req.body), 201);
  } catch (err) { next(err); }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    return success(res, await svc.updateProduct(req.params['id']!, branchId!, req.body));
  } catch (err) { next(err); }
}

export async function adjustStock(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.user!.branchId ?? req.body.branchId;
    const { qty, type, note } = req.body;
    if (!qty || !type) return fail(res, 'qty and type required', 400);
    return success(res, await svc.adjustStock(
      req.user!.companyId, branchId!, req.params['id']!,
      Number(qty), type, note ?? '', req.user!.userId
    ));
  } catch (err) { next(err); }
}

export async function listMovements(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = (req.query['branchId'] as string) ?? req.user!.branchId;
    return success(res, await svc.listMovements(branchId!, req.query['productId'] as string | undefined));
  } catch (err) { next(err); }
}
