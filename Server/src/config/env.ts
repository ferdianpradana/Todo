import { readFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { z } from 'zod';

const appEnvSchema = z.enum(['development', 'test', 'staging', 'production']);
const appEnv = appEnvSchema.catch('development').parse(process.env.APP_ENV);

/**
 * development & test → .env
 * staging & production → HANYA .env.staging / .env.production (tidak fallback ke .env,
 * supaya tidak pernah nyasar ke DB dev). Env var dari hosting selalu menang.
 */
dotenv.config({ path: appEnv === 'staging' || appEnv === 'production' ? `.env.${appEnv}` : '.env', quiet: true });

const envSchema = z
  .object({
    APP_ENV: appEnvSchema.default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET minimal 32 karakter'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    CORS_ORIGIN: z.string().default('*'),
  })
  .refine((e) => !(['staging', 'production'].includes(e.APP_ENV) && e.CORS_ORIGIN === '*'), {
    path: ['CORS_ORIGIN'],
    message: 'CORS_ORIGIN wajib diisi domain spesifik di staging/production',
  });

const parsed = envSchema.safeParse({ ...process.env, APP_ENV: appEnv });

if (!parsed.success) {
  console.error(`❌ Environment variable tidak valid (APP_ENV=${appEnv}):`);
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };

export const env = {
  ...parsed.data,
  /** Versi aplikasi dari package.json */
  APP_VERSION: pkg.version,
  isProduction: parsed.data.APP_ENV === 'production',
};
