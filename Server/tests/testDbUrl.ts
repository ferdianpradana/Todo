import 'dotenv/config';

/** URL database test: nama DB dari DATABASE_URL + "_test". Tidak pernah menyentuh DB dev. */
export function getTestDbUrl(): string {
  const url = new URL(process.env.DATABASE_URL ?? '');
  const dbName = url.pathname.slice(1);
  if (!dbName) throw new Error('DATABASE_URL tidak punya nama database');
  url.pathname = `/${dbName.endsWith('_test') ? dbName : `${dbName}_test`}`;
  return url.toString();
}
