import { sql } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { getSessionUser } from '@/lib/auth/session';
import { json, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

const TOP = 50;

type Row = {
  rank: number;
  username: string;
  revisions: number;
  answered: number;
  correct: number;
  points: number;
};

/**
 * Leaderboard of registered learners. Only the public username is exposed (never email, which the
 * app does not store anyway). Points = flashcard revisions + quiz questions answered in the period.
 * Guests are never in the database, so they cannot appear here; the page shows them their own
 * browser numbers instead.
 */
export const GET = route(async (req: Request) => {
  const period = new URL(req.url).searchParams.get('period') === 'all' ? 'all' : 'week';
  const since = period === 'all' ? '1970-01-01T00:00:00Z' : new Date(Date.now() - 7 * 86_400_000).toISOString();
  const me = (await getSessionUser())?.username ?? null;
  const rows = await getDb().execute<Row>(sql`
    with r as (
      select user_id, count(*)::int as n from explainimate.review_log
      where reviewed_at > ${since}::timestamptz group by 1
    ), q as (
      select user_id, count(*)::int as answered, (count(*) filter (where correct))::int as correct
      from explainimate.quiz_attempt where at > ${since}::timestamptz group by 1
    ), t as (
      select u.username, coalesce(r.n, 0) as revisions, coalesce(q.answered, 0) as answered,
             coalesce(q.correct, 0) as correct, coalesce(r.n, 0) + coalesce(q.answered, 0) as points
      from explainimate.users u
      left join r on r.user_id = u.id
      left join q on q.user_id = u.id
    ), ranked as (
      select (rank() over (order by points desc))::int as rank, username, revisions, answered, correct, points
      from t where points > 0
    )
    select * from ranked where rank <= ${TOP} or username = ${me ?? ''} order by rank, username`);
  const [{ count } = { count: 0 }] = await getDb().execute<{ count: number }>(sql`select count(*)::int as count from explainimate.users`);
  return json({
    period,
    me,
    members: Number(count),
    rows: rows.map((r) => ({ rank: Number(r.rank), username: r.username, revisions: Number(r.revisions), answered: Number(r.answered), correct: Number(r.correct), points: Number(r.points) })),
  });
});
