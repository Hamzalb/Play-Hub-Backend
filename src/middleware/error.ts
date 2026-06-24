import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  readonly statusCode: number;
  readonly isOperational = true;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ status: 'error', message: err.message });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'Internal server error';

  console.error('[Error] Unhandled:', err);
  res.status(500).json({ status: 'error', message });
}
