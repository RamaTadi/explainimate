/**
 * Applies pending SQL migrations in ./drizzle. Runs automatically in `npm run build`
 * (i.e. on every Vercel deploy). Idempotent: applied migrations are tracked in
 * drizzle.__drizzle_migrations, so re-running is a no-op. A Postgres advisory lock
 * serializes concurrent builds (e.g. a preview and production deploying at once).
 *
 * On Vercel, missing env vars FAIL the build with a clear message. Locally, a
 * missing database just skips migrations (guest-only development).
 */
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { MIGRATION_URL_VARS, RUNTIME_URL_VARS, firstEnv, normalizeUrl } from '../../src/db/env';
import { mergeItems } from './merge-items';

const onVercel = process.env.VERCEL === '1' || !!process.env.VERCEL_ENV;
const strict = onVercel || process.env.REQUIRE_DB === '1';

function fail(msg: string): never {
  console.error(`\n✗ Database setup error\n  ${msg.split('\n').join('\n  ')}\n  See docs/DEPLOY.md.\n`);
  process.exit(1);
}

async function main() {
  if (process.env.SKIP_DB_MIGRATIONS === '1') {
    console.log('• SKIP_DB_MIGRATIONS=1 — skipping database migrations.');
    return;
  }
  const direct = firstEnv(MIGRATION_URL_VARS);
  const runtime = firstEnv(RUNTIME_URL_VARS);
  const missing: string[] = [];
  if (!direct) missing.push(`a migration (direct) connection: one of ${MIGRATION_URL_VARS.join(', ')}`);
  if (!runtime) missing.push(`a runtime (pooled) connection: one of ${RUNTIME_URL_VARS.join(', ')}`);
  const secret = process.env.SESSION_SECRET ?? '';
  if (secret.length < 16) missing.push('SESSION_SECRET (a long random string; at least 16, ideally 32+ characters)');
  else if (secret.length < 32) console.warn('⚠ SESSION_SECRET is shorter than 32 characters — consider a longer random value.');
  if (missing.length) {
    if (strict)
      fail(
        `This deployment (${process.env.VERCEL_ENV ?? 'strict'}) is missing:\n  - ${missing.join('\n  - ')}\n` +
          `In Vercel: Project → Settings → Environment Variables. Make sure they are enabled for the ${process.env.VERCEL_ENV ?? ''} environment.\n` +
          `To deploy without accounts on purpose, set SKIP_DB_MIGRATIONS=1.`,
      );
    console.log(`• No database configured (${missing.length} missing) — skipping migrations. Accounts will be disabled; guest mode works.`);
    return;
  }
  // Prefer the direct connection; if it is unreachable from the build machine
  // (e.g. an IPv6-only host), fall back to the pooled URL (single transaction, no session lock).
  const attempts = [{ env: direct!, lock: true }, ...(runtime!.value !== direct!.value ? [{ env: runtime!, lock: false }] : [])];
  let lastErr = '';
  for (const a of attempts) {
    const c = normalizeUrl(a.env.value);
    const host = new URL(c.url).hostname;
    console.log(`• Migrating database via ${a.env.name} (host ${host})…`);
    const sql = postgres(c.url, { ssl: c.ssl, prepare: c.prepare, max: 1, onnotice: () => undefined, connect_timeout: 15 });
    let connected = false;
    try {
      await sql`select 1`;
      connected = true;
      if (a.lock) await sql`select pg_advisory_lock(7428130021)`;
      await migrate(drizzle(sql), { migrationsFolder: 'drizzle' });
      const merged = await mergeItems(sql);
      console.log(`✓ Migrations up to date.${merged ? ` Carried ${merged} card(s) over to merged replacements.` : ''}`);
      return;
    } catch (e) {
      lastErr = `${host}: ${(e as Error).message}`;
      if (connected) fail(`Migration failed against ${lastErr}`);
      console.warn(`⚠ Could not connect via ${a.env.name} (${lastErr}).`);
    } finally {
      if (a.lock && connected) await sql`select pg_advisory_unlock(7428130021)`.catch(() => undefined);
      await sql.end({ timeout: 5 }).catch(() => undefined);
    }
  }
  fail(`Could not connect to the database. Last error — ${lastErr}`);
}

void main();
