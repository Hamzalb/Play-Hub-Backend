import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { validateRegister, validateLogin } from './auth.validation';
import { success, fail } from '../../middleware/respond';
import { env } from '../../config/env';

const REFRESH_COOKIE = 'playhub_refresh';

const cookieOpts = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  path: '/',
};

// POST /auth/register
export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const validation = validateRegister(req.body);
    if (!validation.valid) return fail(res, validation.error!, 400);

    const result = await authService.register(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    return success(res, { user: result.user, company: result.company, accessToken: result.accessToken }, 201);
  } catch (err) {
    next(err);
  }
}

// POST /auth/login
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const validation = validateLogin(req.body);
    if (!validation.valid) return fail(res, validation.error!, 400);

    const result = await authService.login(req.body);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    return success(res, { user: result.user, accessToken: result.accessToken });
  } catch (err) {
    next(err);
  }
}

// POST /auth/refresh
export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const token: string | undefined = req.cookies?.[REFRESH_COOKIE];
    if (!token) return fail(res, 'Refresh token missing', 401);

    const result = await authService.refresh(token);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOpts);
    return success(res, { accessToken: result.accessToken });
  } catch (err) {
    next(err);
  }
}

// POST /auth/logout
export async function logout(_req: Request, res: Response) {
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
  return success(res, { message: 'Logged out' });
}

// GET /auth/me  (requires authenticate middleware)
export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const { User } = await import('../../models/User');
    const user = await User.findById(req.user?.userId);
    if (!user) return fail(res, 'User not found', 404);
    return success(res, user.toJSON());
  } catch (err) {
    next(err);
  }
}

// PATCH /auth/me
export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email } = req.body;
    const user = await authService.updateMe(req.user!.userId, { name, email });
    return success(res, user);
  } catch (err) {
    next(err);
  }
}

// POST /auth/change-password
export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { current, next: newPw } = req.body;
    if (!current || !newPw || newPw.length < 8) return fail(res, 'Invalid password data', 400);
    await authService.changePassword(req.user!.userId, { current, next: newPw });
    return success(res, { message: 'Password updated' });
  } catch (err) {
    next(err);
  }
}
