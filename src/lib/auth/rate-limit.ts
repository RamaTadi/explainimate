import 'server-only';
import { sql } from 'drizzle-orm';
import { getDb } from '@/db/client';

/**
 * Fixed-window counter stored in Postgres (works across serverless instances).
 * Returns false when the key has exceeded `limit` hits in the current window.
 */
export async function hit(key: string, limit: number, windowSeconds: number): Promise<{ ok: boolean; retryAfter: number }> {
  const rows = await getDb().execute<{ count: number; window_start: Date }>(sql`
    insert into explainimate.rate_limits (key, count, window_start) values (${key}, 1, now())
    on conflict (key) do update set
      count = case when explainimate.rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) then 1 else explainimate.rate_limits.count + 1 end,
      window_start = case when explainimate.rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) then now() else explainimate.rate_limits.window_start end
    returning count, window_start`);
  const row = rows[0];
  if (!row) return { ok: true, retryAfter: 0 };
  const elapsed = (Date.now() - new Date(row.window_start).getTime()) / 1000;
  return { ok: Number(row.count) <= limit, retryAfter: Math.max(1, Math.ceil(windowSeconds - elapsed)) };
}

export async function reset(key: string) {
  await getDb().execute(sql`delete from explainimate.rate_limits where key = ${key}`);
}
