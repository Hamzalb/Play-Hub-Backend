// Core domain types shared across backend modules

export type UserRole = 'super_admin' | 'branch_manager' | 'staff' | 'member';

export type PaymentProvider = 'mock' | 'whish';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface JWTPayload {
  userId: string;
  role: UserRole;
  branchId?: string;
  companyId: string;
  iat?: number;
  exp?: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiSuccess<T = unknown> {
  status: 'success';
  data: T;
  pagination?: Pagination;
}

export interface ApiError {
  status: 'error';
  message: string;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

// Socket.io room naming convention
export const branchRoom = (branchId: string) => `branch:${branchId}`;
export const companyRoom = (companyId: string) => `company:${companyId}`;
