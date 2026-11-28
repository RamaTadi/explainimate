/**
 * ProgressStore — the single interface the UI talks to. Two implementations:
 *   - GuestStore   (IndexedDB in this browser, no account)
 *   - AccountStore (HTTP API → Postgres)
 * Both compute schedules with the same FSRS code (src/lib/srs/scheduler.ts).
 */
import type { Section } from '@/content/schema';
import type { CardRecord, RatingValue, ReviewLogRecord } from '@/lib/srs/scheduler';
import type { ThemePref } from '@/design/theme';

export interface UserSettings {
  dailyNewCap: number;
  theme: ThemePref;
  /** Preferred session length in minutes (10 = quick, 0 = open-ended / all day). */
  sessionMinutes: number;
}
export const DEFAULT_SETTINGS: UserSettings = { dailyNewCap: 10, theme: 'dark', sessionMinutes: 15 };

export interface LessonPositionRecord {
  itemId: string;
  chapter: number;
  step: number;
  updatedAt: string;
}

export interface DayCount {
  date: string;
  count: number;
}

export interface ProgressExport {
  format: 'explainimate-progress';
  version: 1;
  exportedAt: string;
  source: 'guest' | 'account';
  cards: CardRecord[];
  reviews: ReviewLogRecord[];
  settings: UserSettings;
  lessons: LessonPositionRecord[];
}

export interface ImportResult {
  cardsWritten: number;
  reviewsWritten: number;
  lessonsWritten: number;
}

export interface ReviewRequest {
  itemId: string;
  section: Section;
  rating: RatingValue;
  contentVersion: number;
}

export interface ProgressStore {
  readonly kind: 'guest' | 'account';
  listCards(): Promise<CardRecord[]>;
  review(req: ReviewRequest): Promise<CardRecord>;
  /** Review counts per local day (for streaks and the activity strip). */
  reviewDays(tz: string, days?: number): Promise<DayCount[]>;
  getSettings(): Promise<UserSettings>;
  saveSettings(patch: Partial<UserSettings>): Promise<UserSettings>;
  getLessonPosition(itemId: string): Promise<LessonPositionRecord | null>;
  saveLessonPosition(itemId: string, chapter: number, step: number): Promise<void>;
  /** Create cards for merged items' replacements (non-destructive). */
  putCards(cards: CardRecord[]): Promise<void>;
  exportAll(): Promise<ProgressExport>;
  importAll(data: ProgressExport): Promise<ImportResult>;
  clear?(): Promise<void>;
}

export function isProgressExport(x: unknown): x is ProgressExport {
  const o = x as ProgressExport;
  return !!o && o.format === 'explainimate-progress' && o.version === 1 && Array.isArray(o.cards) && Array.isArray(o.reviews);
}

/** Merge rule shared by both stores: the card with the most recent review wins. */
export function newerCard(a: CardRecord | undefined, b: CardRecord): boolean {
  if (!a) return true;
  const ta = a.lastReview ? Date.parse(a.lastReview) : 0;
  const tb = b.lastReview ? Date.parse(b.lastReview) : 0;
  return tb > ta;
}
