import { Response } from 'express';
import { Pagination } from '../types';

export function success<T>(
  res: Response,
  data: T,
  statusCode = 200,
  pagination?: Pagination
): Response {
  return res.status(statusCode).json({
    status: 'success',
    data,
    ...(pagination && { pagination }),
  });
}

export function fail(res: Response, message: string, statusCode = 400): Response {
  return res.status(statusCode).json({ status: 'error', message });
}
