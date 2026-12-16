import { execSync } from 'node:child_process';
import pg from 'pg';
import { getTestDbUrl } from './testDbUrl.js';

/** Buat database test (kalau belum ada) lalu terapkan migrasi. Tidak menghapus data. */
export default async function setup() {
  const testUrl = new URL(getTestDbUrl());
  const dbName = testUrl.pathname.slice(1);

  const adminUrl = new URL(testUrl);
  adminUrl.pathname = '/postgres';
  const client = new pg.Client({ connectionString: adminUrl.toString() });
  await client.connect();
  const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (exists.rowCount === 0) await client.query(`CREATE DATABASE "${dbName}"`);
  await client.end();

  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: testUrl.toString() },
  });
}
