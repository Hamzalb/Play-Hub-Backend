// Manual request validation helpers (zod not yet approved)

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateRegister(body: Record<string, unknown>): ValidationResult {
  const { companyName, name, email, password } = body;
  if (!companyName || typeof companyName !== 'string' || !companyName.trim())
    return { valid: false, error: 'companyName is required' };
  if (!name || typeof name !== 'string' || !name.trim())
    return { valid: false, error: 'name is required' };
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { valid: false, error: 'A valid email is required' };
  if (!password || typeof password !== 'string' || password.length < 8)
    return { valid: false, error: 'password must be at least 8 characters' };
  return { valid: true };
}

export function validateLogin(body: Record<string, unknown>): ValidationResult {
  const { email, password } = body;
  if (!email || typeof email !== 'string')
    return { valid: false, error: 'email is required' };
  if (!password || typeof password !== 'string')
    return { valid: false, error: 'password is required' };
  return { valid: true };
}
