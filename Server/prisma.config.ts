import dotenv from 'dotenv';
import { defineConfig } from 'prisma/config';

// Sama dengan src/config/env.ts: staging/production hanya baca .env.<APP_ENV>
const appEnv = process.env.APP_ENV ?? 'development';
dotenv.config({ path: appEnv === 'staging' || appEnv === 'production' ? `.env.${appEnv}` : '.env', quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
});
