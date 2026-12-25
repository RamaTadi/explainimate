import 'server-only';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { cardState, lessonProgress, reviewLog, userSettings } from '@/db/schema';
import type { CardRecord, ReviewLogRecord } from '@/lib/srs/scheduler';
import { DEFAULT_SETTINGS, type LessonPositionRecord, type UserSettings } from './types';

type Row = typeof cardState.$inferSelect;

export function rowToCard(r: Row): CardRecord {
  return {
    itemId: r.itemId,
    section: r.section as CardRecord['section'],
    due: r.due.toISOString(),
    stability: r.stability,
    difficulty: r.difficulty,
    elapsedDays: r.elapsedDays,
    scheduledDays: r.scheduledDays,
    learningSteps: r.learningSteps,
    reps: r.reps,
    lapses: r.lapses,
    state: r.state,
    lastReview: r.lastReview?.toISOString() ?? null,
    firstReviewedAt: r.firstReviewedAt?.toISOString() ?? null,
    contentVersionSeen: r.contentVersionSeen,
  };
}

export function cardToRow(userId: string, c: CardRecord): typeof cardState.$inferInsert {
  return {
    userId,
    itemId: c.itemId,
    section: c.section,
    due: new Date(c.due),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsedDays: c.elapsedDays,
    scheduledDays: c.scheduledDays,
    learningSteps: c.learningSteps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    lastReview: c.lastReview ? new Date(c.lastReview) : null,
    firstReviewedAt: c.firstReviewedAt ? new Date(c.firstReviewedAt) : null,
    contentVersionSeen: c.contentVersionSeen,
    updatedAt: new Date(),
  };
}

const iso = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'invalid date');
const section = z.enum(['concept', 'question', 'thinking', 'dsa']);
export const cardSchema = z.object({
  itemId: z.string().min(1).max(200),
  section,
  due: iso,
  stability: z.number().finite(),
  difficulty: z.number().finite(),
  elapsedDays: z.number().finite().default(0),
  scheduledDays: z.number().int(),
  learningSteps: z.number().int().default(0),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  state: z.number().int().min(0).max(3),
  lastReview: iso.nullable(),
  firstReviewedAt: iso.nullable().default(null),
  contentVersionSeen: z.number().int().nonnegative().default(1),
});
export const reviewSchema = z.object({
  id: z.uuid(),
  itemId: z.string().min(1).max(200),
  section,
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  reviewedAt: iso,
  prior: cardSchema.nullable(),
  contentVersion: z.number().int().nonnegative().default(1),
});
export const lessonSchema = z.object({ itemId: z.string().min(1).max(200), chapter: z.number().int().min(0).max(500), step: z.number().int().min(0).max(5000), updatedAt: iso });
export const settingsSchema = z.object({
  dailyNewCap: z.number().int().min(0).max(200),
  theme: z.enum(['system', 'dark', 'light']),
  sessionMinutes: z.number().int().min(0).max(24 * 60),
});

export async function listCards(userId: string): Promise<CardRecord[]> {
  const rows = await getDb().select().from(cardState).where(eq(cardState.userId, userId));
  return rows.map(rowToCard);
}

/** Upsert cards, keeping whichever has the more recent review. */
export async function upsertNewerCards(userId: string, cards: CardRecord[]): Promise<number> {
  let written = 0;
  for (let i = 0; i < cards.length; i += 500) {
    const chunk = cards.slice(i, i + 500).map((c) => cardToRow(userId, c));
    if (!chunk.length) continue;
    const res = await getDb()
      .insert(cardState)
      .values(chunk)
      .onConflictDoUpdate({
        target: [cardState.userId, cardState.itemId],
        set: {
          section: sql`excluded.section`,
          due: sql`excluded.due`,
          stability: sql`excluded.stability`,
          difficulty: sql`excluded.difficulty`,
          elapsedDays: sql`excluded.elapsed_days`,
          scheduledDays: sql`excluded.scheduled_days`,
          learningSteps: sql`excluded.learning_steps`,
          reps: sql`excluded.reps`,
          lapses: sql`excluded.lapses`,
          state: sql`excluded.state`,
          lastReview: sql`excluded.last_review`,
          firstReviewedAt: sql`least(${cardState.firstReviewedAt}, excluded.first_reviewed_at)`,
          contentVersionSeen: sql`excluded.content_version_seen`,
          updatedAt: sql`now()`,
        },
        setWhere: sql`coalesce(excluded.last_review, '-infinity'::timestamptz) > coalesce(${cardState.lastReview}, '-infinity'::timestamptz)`,
      })
      .returning({ id: cardState.itemId });
    written += res.length;
  }
  return written;
}

export async function insertReviews(userId: string, reviews: ReviewLogRecord[]): Promise<number> {
  let written = 0;
  for (let i = 0; i < reviews.length; i += 1000) {
    const chunk = reviews.slice(i, i + 1000).map((r) => ({
      id: r.id,
      userId,
      itemId: r.itemId,
      section: r.section,
      rating: r.rating,
      reviewedAt: new Date(r.reviewedAt),
      priorState: r.prior,
      contentVersion: r.contentVersion,
    }));
    if (!chunk.length) continue;
    const res = await getDb().insert(reviewLog).values(chunk).onConflictDoNothing({ target: reviewLog.id }).returning({ id: reviewLog.id });
    written += res.length;
  }
  return written;
}

export async function getSettings(userId: string): Promise<UserSettings> {
  const rows = await getDb().select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
  const r = rows[0];
  if (!r) return DEFAULT_SETTINGS;
  return { dailyNewCap: r.dailyNewCap, theme: r.theme as UserSettings['theme'], sessionMinutes: r.sessionMinutes };
}

export async function saveSettings(userId: string, s: UserSettings): Promise<UserSettings> {
  await getDb()
    .insert(userSettings)
    .values({ userId, ...s, updatedAt: new Date() })
    .onConflictDoUpdate({ target: userSettings.userId, set: { ...s, updatedAt: new Date() } });
  return s;
}

export async function getLessons(userId: string): Promise<LessonPositionRecord[]> {
  const rows = await getDb().select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
  return rows.map((r) => ({ itemId: r.itemId, chapter: r.chapter, step: r.step, updatedAt: r.updatedAt.toISOString() }));
}

export async function getLesson(userId: string, itemId: string): Promise<LessonPositionRecord | null> {
  const rows = await getDb()
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.itemId, itemId)))
    .limit(1);
  const r = rows[0];
  return r ? { itemId: r.itemId, chapter: r.chapter, step: r.step, updatedAt: r.updatedAt.toISOString() } : null;
}

export async function upsertLessons(userId: string, lessons: LessonPositionRecord[]): Promise<number> {
  let n = 0;
  for (const l of lessons) {
    const res = await getDb()
      .insert(lessonProgress)
      .values({ userId, itemId: l.itemId, chapter: l.chapter, step: l.step, updatedAt: new Date(l.updatedAt) })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.itemId],
        set: { chapter: sql`excluded.chapter`, step: sql`excluded.step`, updatedAt: sql`excluded.updated_at` },
        setWhere: sql`excluded.updated_at > ${lessonProgress.updatedAt}`,
      })
      .returning({ id: lessonProgress.itemId });
    n += res.length;
  }
  return n;
}
