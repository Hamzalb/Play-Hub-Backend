import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`[Config] Missing required env var: ${key}`);
  return val;
}

function optional(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

export const env = {
  NODE_ENV: optional('NODE_ENV', 'development') as 'development' | 'production' | 'test',
  PORT: parseInt(optional('PORT', '5000'), 10),
  MONGODB_URI: required('MONGODB_URI'),
  JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET'),
  JWT_EXPIRES: optional('JWT_EXPIRES', '15m'),
  JWT_REFRESH_EXPIRES: optional('JWT_REFRESH_EXPIRES', '7d'),
  CLIENT_ORIGIN: optional('CLIENT_ORIGIN', 'http://localhost:3000'),
  PAYMENT_PROVIDER: optional('PAYMENT_PROVIDER', 'mock') as 'mock' | 'whish',
  CRON_TZ: optional('CRON_TZ', 'UTC'),
  // Whish Pay (populated later)
  WHISH_MERCHANT_ID: process.env['WHISH_MERCHANT_ID'],
  WHISH_API_KEY: process.env['WHISH_API_KEY'],
  WHISH_WEBHOOK_SECRET: process.env['WHISH_WEBHOOK_SECRET'],
  WHISH_BASE_URL: process.env['WHISH_BASE_URL'],
} as const;
