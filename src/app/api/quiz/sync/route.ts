import { and, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { quizAttempt, quizRecord } from '@/db/schema';
import { requireUser } from '@/lib/auth/guard';
import { json, parseBody, route } from '@/lib/http';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const recordSchema = z.object({
  id: z.string().min(1).max(200),
  conceptId: z.string().min(1).max(200),
  dom: z.string().min(1).max(100),
  box: z.number().int().min(0).max(20),
  due: day,
  seen: z.number().int().min(0).max(1_000_000),
  right: z.number().int().min(0).max(1_000_000),
  wrong: z.number().int().min(0).max(1_000_000),
  last: z.string().datetime(),
  lastCorrect: z.boolean(),
});
const attemptSchema = z.object({
  id: z.string().min(1).max(250),
  qid: z.string().min(1).max(200),
  day,
  at: z.string().datetime(),
  correct: z.boolean(),
  conf: z.enum(['guess', 'think', 'sure']),
});
const schema = z.object({
  records: z.array(recordSchema).max(3000).default([]),
  attempts: z.array(attemptSchema).max(3000).default([]),
});

/**
 * Push-and-pull sync for the daily quiz. The client sends records/attempts it changed;
 * a record only overwrites the stored one when its `last` time is newer (last write wins).
 * The response is the user's full record set plus the last 60 days of attempts.
 */
export const POST = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, schema, 1_500_000);
  if (!body.ok) return body.res;
  const userId = g.user.id;
  const db = getDb();

  for (let i = 0; i < body.data.records.length; i += 500) {
    const rows = body.data.records.slice(i, i + 500).map((r) => ({
      userId,
      questionId: r.id,
      conceptId: r.conceptId,
      domain: r.dom,
      box: r.box,
      dueDay: r.due,
      seen: r.seen,
      right: r.right,
      wrong: r.wrong,
      lastAt: new Date(r.last),
      lastCorrect: r.lastCorrect,
    }));
    await db
      .insert(quizRecord)
      .values(rows)
      .onConflictDoUpdate({
        target: [quizRecord.userId, quizRecord.questionId],
        set: {
          conceptId: sql`excluded.concept_id`,
          domain: sql`excluded.domain`,
          box: sql`excluded.box`,
          dueDay: sql`excluded.due_day`,
          seen: sql`excluded.seen`,
          right: sql`excluded.right_count`,
          wrong: sql`excluded.wrong_count`,
          lastAt: sql`excluded.last_at`,
          lastCorrect: sql`excluded.last_correct`,
        },
        setWhere: sql`excluded.last_at > ${quizRecord.lastAt}`,
      });
  }
  for (let i = 0; i < body.data.attempts.length; i += 500) {
    const rows = body.data.attempts.slice(i, i + 500).map((a) => ({ id: `${userId}:${a.id}`, userId, questionId: a.qid, day: a.day, at: new Date(a.at), correct: a.correct, confidence: a.conf }));
    await db.insert(quizAttempt).values(rows).onConflictDoNothing();
  }

  const since = new Date(Date.now() - 61 * 86_400_000).toISOString().slice(0, 10);
  const [recs, atts] = await Promise.all([
    db.select().from(quizRecord).where(eq(quizRecord.userId, userId)),
    db.select().from(quizAttempt).where(and(eq(quizAttempt.userId, userId), gte(quizAttempt.day, since))),
  ]);
  return json({
    records: recs.map((r) => ({ id: r.questionId, conceptId: r.conceptId, dom: r.domain, box: r.box, due: r.dueDay, seen: r.seen, right: r.right, wrong: r.wrong, last: r.lastAt.toISOString(), lastCorrect: r.lastCorrect })),
    attempts: atts.map((a) => ({ id: a.id.slice(userId.length + 1), qid: a.questionId, day: a.day, at: a.at.toISOString(), correct: a.correct, conf: a.confidence })),
  });
});
