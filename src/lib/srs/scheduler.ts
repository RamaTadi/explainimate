/**
 * The one spaced-repetition engine (FSRS via ts-fsrs) shared by every section and
 * by both progress stores (guest IndexedDB and account/Postgres). Pure functions:
 * the browser and the server compute identical schedules.
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { Section } from '@/content/schema';

export type RatingValue = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export const RATINGS: { value: RatingValue; label: string; key: string }[] = [
  { value: 1, label: 'Again', key: '1' },
  { value: 2, label: 'Hard', key: '2' },
  { value: 3, label: 'Good', key: '3' },
  { value: 4, label: 'Easy', key: '4' },
];

/** Card state as persisted (ISO strings so it round-trips through JSON/IndexedDB/Postgres). */
export interface CardRecord {
  itemId: string;
  section: Section;
  due: string;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  learningSteps: number;
  reps: number;
  lapses: number;
  /** 0 New, 1 Learning, 2 Review, 3 Relearning */
  state: number;
  lastReview: string | null;
  firstReviewedAt: string | null;
  contentVersionSeen: number;
}

export interface ReviewLogRecord {
  /** UUID — makes guest→account import idempotent. */
  id: string;
  itemId: string;
  section: Section;
  rating: RatingValue;
  reviewedAt: string;
  /** Card snapshot before this review (null for a first review). */
  prior: CardRecord | null;
  contentVersion: number;
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, enable_short_term: true, request_retention: 0.9, maximum_interval: 36500 }));

function toCard(r: CardRecord): Card {
  return {
    due: new Date(r.due),
    stability: r.stability,
    difficulty: r.difficulty,
    scheduled_days: r.scheduledDays,
    learning_steps: r.learningSteps,
    reps: r.reps,
    lapses: r.lapses,
    state: r.state as State,
    last_review: r.lastReview ? new Date(r.lastReview) : undefined,
  };
}

function fromCard(c: Card, base: { itemId: string; section: Section; contentVersion: number; firstReviewedAt: string | null; elapsedDays: number }): CardRecord {
  return {
    itemId: base.itemId,
    section: base.section,
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsedDays: base.elapsedDays,
    scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    lastReview: c.last_review ? c.last_review.toISOString() : null,
    firstReviewedAt: base.firstReviewedAt,
    contentVersionSeen: base.contentVersion,
  };
}

export function newCard(itemId: string, section: Section, now: Date, contentVersion = 1): CardRecord {
  return fromCard(createEmptyCard(now), { itemId, section, contentVersion, firstReviewedAt: null, elapsedDays: 0 });
}

export interface ReviewInput {
  itemId: string;
  section: Section;
  rating: RatingValue;
  now: Date;
  contentVersion: number;
  logId: string;
}

/** Apply one review. Returns the next card state and the append-only log entry. */
export function applyReview(prev: CardRecord | null | undefined, input: ReviewInput): { card: CardRecord; log: ReviewLogRecord } {
  const base = prev ?? newCard(input.itemId, input.section, input.now, input.contentVersion);
  const elapsedDays = base.lastReview ? Math.max(0, (input.now.getTime() - new Date(base.lastReview).getTime()) / 86_400_000) : 0;
  const res = scheduler.next(toCard(base), input.now, input.rating as unknown as Grade);
  const card = fromCard(res.card, {
    itemId: input.itemId,
    section: input.section,
    contentVersion: input.contentVersion,
    firstReviewedAt: base.firstReviewedAt ?? input.now.toISOString(),
    elapsedDays: Math.round(elapsedDays * 1000) / 1000,
  });
  return {
    card,
    log: { id: input.logId, itemId: input.itemId, section: input.section, rating: input.rating, reviewedAt: input.now.toISOString(), prior: prev ?? null, contentVersion: input.contentVersion },
  };
}

/** Human interval previews for the four rating buttons, e.g. { 1: '1m', 2: '6m', 3: '10m', 4: '8d' }. */
export function previewIntervals(prev: CardRecord | null | undefined, itemId: string, section: Section, now: Date): Record<RatingValue, string> {
  const base = prev ?? newCard(itemId, section, now);
  const rec = scheduler.repeat(toCard(base), now);
  const out = {} as Record<RatingValue, string>;
  for (const r of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const) {
    out[r as RatingValue] = formatInterval(rec[r].card.due.getTime() - now.getTime());
  }
  return out;
}

/** Human interval in plain words: "1 min", "6 min", "3 hours", "7 days", "2 months", "1.5 years". */
export function formatInterval(ms: number): string {
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  const m = ms / 60000;
  if (m < 1) return 'less than a minute';
  if (m < 60) return `${Math.round(m)} min`;
  const h = m / 60;
  if (h < 24) return plural(Math.round(h), 'hour');
  const d = h / 24;
  if (d < 30) return plural(Math.round(d), 'day');
  if (d < 365) return plural(Math.round(d / 30.4), 'month');
  const y = d / 365;
  return y < 10 ? `${Number(y.toFixed(1))} years`.replace(/^1 years$/, '1 year') : plural(Math.round(y), 'year');
}

export const isDue = (c: CardRecord, now: Date) => new Date(c.due).getTime() <= now.getTime();
export const stateName = (s: number) => (['new', 'learning', 'review', 'relearning'] as const)[s] ?? 'new';
