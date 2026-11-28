import 'server-only';
import postgres from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { RUNTIME_URL_VARS, firstEnv, normalizeUrl } from './env';

export class DbNotConfiguredError extends Error {
  constructor() {
    super(`Accounts are not configured on this deployment (set one of ${RUNTIME_URL_VARS.join(', ')}).`);
  }
}

type DB = PostgresJsDatabase<typeof schema>;
const g = globalThis as unknown as { __xmDb?: DB };

export function isDbConfigured(): boolean {
  return !!firstEnv(RUNTIME_URL_VARS);
}

/** Lazily created, reused across invocations of a warm serverless instance. */
export function getDb(): DB {
  if (g.__xmDb) return g.__xmDb;
  const env = firstEnv(RUNTIME_URL_VARS);
  if (!env) throw new DbNotConfiguredError();
  const c = normalizeUrl(env.value);
  const client = postgres(c.url, { ssl: c.ssl, prepare: c.prepare, max: 5, idle_timeout: 20, connect_timeout: 10 });
  g.__xmDb = drizzle(client, { schema });
  return g.__xmDb;
}
