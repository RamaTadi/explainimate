/**
 * Database connection resolution. Server-only. Never import from client code.
 *
 * Runtime (pooled):     EXPLAINIMATE_POSTGRES_URL → DATABASE_URL → POSTGRES_URL
 * Migrations (direct):  EXPLAINIMATE_POSTGRES_URL_NON_POOLING → DIRECT_URL → POSTGRES_URL_NON_POOLING
 */
export const RUNTIME_URL_VARS = ['EXPLAINIMATE_POSTGRES_URL', 'DATABASE_URL', 'POSTGRES_URL'] as const;
export const MIGRATION_URL_VARS = ['EXPLAINIMATE_POSTGRES_URL_NON_POOLING', 'DIRECT_URL', 'POSTGRES_URL_NON_POOLING'] as const;

export function firstEnv(names: readonly string[]): { name: string; value: string } | null {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return { name, value };
  }
  return null;
}

export interface ConnInfo {
  url: string;
  ssl: false | 'require';
  /** Transaction-mode poolers (Supabase/Supavisor :6543, PgBouncer) do not support prepared statements. */
  prepare: boolean;
}

/**
 * Normalizes a Postgres URL for postgres.js: drops provider-specific query params
 * (e.g. Supabase's `supa=…`, `pgbouncer=true`) that would otherwise be sent to the
 * server as unknown runtime parameters, and maps `sslmode` to postgres.js `ssl`.
 */
export function normalizeUrl(raw: string): ConnInfo {
  const u = new URL(raw);
  const sslmode = u.searchParams.get('sslmode');
  const pgbouncer = u.searchParams.get('pgbouncer') === 'true';
  const local = ['localhost', '127.0.0.1', '::1'].includes(u.hostname) || u.hostname.endsWith('.local');
  for (const k of [...u.searchParams.keys()]) u.searchParams.delete(k);
  const ssl = sslmode === 'disable' || (local && !sslmode) ? false : 'require';
  const prepare = !(pgbouncer || u.port === '6543');
  return { url: u.toString(), ssl, prepare };
}
