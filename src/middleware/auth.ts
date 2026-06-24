import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../modules/auth/auth.service';
import { UserRole, JWTPayload } from '../types';
import { AppError } from './error';

// Augment Express Request with the decoded JWT payload
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

// ─── authenticate ─────────────────────────────────────────────────────────────
// Reads Bearer token from Authorization header, verifies it, attaches to req.user
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }
  try {
    req.user = verifyAccessToken(header.slice(7));
    next();
  } catch (err) {
    next(err);
  }
}

// ─── authorize ────────────────────────────────────────────────────────────────
// RBAC: restricts route to specific roles
export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new AppError('Authentication required', 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    next();
  };
}

// ─── branchScope ──────────────────────────────────────────────────────────────
// Auto-injects branchId filter for non-super-admins so they can only see their branch.
// Usage: attach to any branch-scoped resource route.
export function branchScope(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) return next(new AppError('Authentication required', 401));

  if (req.user.role !== 'super_admin') {
    if (!req.user.branchId) {
      return next(new AppError('No branch assigned to this user', 403));
    }
    // Force branchId on query/body so controllers don't need to check roles
    req.query['branchId'] = req.user.branchId;
  }
  next();
}
