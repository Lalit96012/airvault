import { z } from 'zod';

const origin = z.string().refine((v) => {
  try { return new URL(v).origin === v; } catch { return false; }
}, 'must be an exact origin such as http://localhost:5173');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\/.+/, 'must be a mongodb:// URI'),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  CORS_ORIGINS: z.string()
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(origin).min(1)),
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
  BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(10),
  RATE_LIMIT_WINDOW_MIN: z.coerce.number().int().min(1).default(15),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
}).transform((v) => ({ ...v, COOKIE_SECURE: v.COOKIE_SECURE ? v.COOKIE_SECURE === 'true' : v.NODE_ENV === 'production' }));

export function loadConfig(env = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    // Names and reasons only, never values (they may be secrets).
    throw new Error(`Invalid configuration. ${result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  return result.data;
}
