import { sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { requireUser } from '@/lib/auth/guard';
import { fail, json, route } from '@/lib/http';

export const dynamic = 'force-dynamic';
export const GET = route(async (req: Request) => {
  const g = await requireUser(req);
  if ('res' in g) return g.res;
  const url = new URL(req.url);
  const tz = url.searchParams.get('tz') ?? 'UTC';
  const days = Math.min(730, Math.max(1, Number(url.searchParams.get('days') ?? 365) || 365));
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
  } catch {
    return fail(400, 'Invalid time zone.');
  }
  const rows = await getDb().execute<{ date: string; count: number }>(sql`
    select to_char(reviewed_at at time zone ${tz}, 'YYYY-MM-DD') as date, count(*)::int as count
    from explainimate.review_log
    where user_id = ${g.user.id} and reviewed_at > now() - make_interval(days => ${days})
    group by 1 order by 1`);
  return json({ days: rows.map((r) => ({ date: r.date, count: Number(r.count) })) });
});
