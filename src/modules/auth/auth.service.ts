import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Company } from '../../models/Company';
import { User, IUser } from '../../models/User';
import { env } from '../../config/env';
import { AppError } from '../../middleware/error';
import { JWTPayload } from '../../types';

const BCRYPT_ROUNDS = 12;

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function signAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_EXPIRES as jwt.SignOptions['expiresIn'],
  });
}

function signRefreshToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES as jwt.SignOptions['expiresIn'],
  });
}

export function buildTokenPayload(user: IUser): JWTPayload {
  return {
    userId:    user._id.toString(),
    role:      user.role,
    branchId:  user.branchId?.toString(),
    companyId: user.companyId.toString(),
  };
}

// ─── register ─────────────────────────────────────────────────────────────────
// Creates a new Company + Super Admin user in one atomic flow.
export async function register(dto: {
  companyName: string;
  name: string;
  email: string;
  password: string;
}) {
  const existing = await User.findOne({ email: dto.email.toLowerCase() });
  if (existing) throw new AppError('Email already registered', 409);

  const baseSlug = slugify(dto.companyName);
  let slug = baseSlug;
  let attempt = 0;
  while (await Company.findOne({ slug })) {
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  const company = await Company.create({ name: dto.companyName.trim(), slug });

  const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
  const user = await User.create({
    companyId: company._id,
    name: dto.name.trim(),
    email: dto.email.toLowerCase(),
    passwordHash,
    role: 'super_admin',
  });

  const payload = buildTokenPayload(user);
  return {
    user: user.toJSON(),
    company: company.toJSON(),
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(user._id.toString()),
  };
}

// ─── login ────────────────────────────────────────────────────────────────────
export async function login(dto: { email: string; password: string }) {
  const user = await User.findOne({ email: dto.email.toLowerCase(), isActive: true });
  if (!user) throw new AppError('Invalid credentials', 401);

  const match = await user.comparePassword(dto.password);
  if (!match) throw new AppError('Invalid credentials', 401);

  const payload = buildTokenPayload(user);
  return {
    user: user.toJSON(),
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(user._id.toString()),
  };
}

// ─── refresh ──────────────────────────────────────────────────────────────────
export async function refresh(refreshToken: string) {
  let decoded: { userId: string };
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.userId).where({ isActive: true });
  if (!user) throw new AppError('User not found', 401);

  const payload = buildTokenPayload(user);
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(user._id.toString()),
  };
}

// ─── updateMe ─────────────────────────────────────────────────────────────────
export async function updateMe(userId: string, dto: { name?: string; email?: string }) {
  if (dto.email) {
    const conflict = await User.findOne({ email: dto.email.toLowerCase(), _id: { $ne: userId } });
    if (conflict) throw new AppError('Email already in use', 409);
  }
  const update: Record<string, string> = {};
  if (dto.name)  update['name']  = dto.name.trim();
  if (dto.email) update['email'] = dto.email.toLowerCase();
  const user = await User.findByIdAndUpdate(userId, { $set: update }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  return user.toJSON();
}

// ─── changePassword ───────────────────────────────────────────────────────────
export async function changePassword(userId: string, dto: { current: string; next: string }) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  const match = await user.comparePassword(dto.current);
  if (!match) throw new AppError('Current password is incorrect', 400);
  user.passwordHash = await bcrypt.hash(dto.next, BCRYPT_ROUNDS);
  await user.save();
}

// ─── verifyAccessToken ────────────────────────────────────────────────────────
export function verifyAccessToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as JWTPayload;
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }
}
