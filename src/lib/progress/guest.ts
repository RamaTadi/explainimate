'use client';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { applyReview, type CardRecord, type ReviewLogRecord } from '@/lib/srs/scheduler';
import { dayKey } from '@/lib/srs/queue';
import { readThemePref } from '@/design/theme';
import { DEFAULT_SETTINGS, newerCard, type DayCount, type ImportResult, type LessonPositionRecord, type ProgressExport, type ProgressStore, type ReviewRequest, type UserSettings } from './types';

interface GuestDB extends DBSchema {
  cards: { key: string; value: CardRecord };
  reviews: { key: string; value: ReviewLogRecord; indexes: { byTime: string } };
  lessons: { key: string; value: LessonPositionRecord };
  meta: { key: string; value: { key: string; value: unknown } };
}

const DB_NAME = 'explainimate-guest';

export const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });

/** Progress stored only in this browser (guest mode). */
export class GuestStore implements ProgressStore {
  readonly kind = 'guest' as const;
  private dbp: Promise<IDBPDatabase<GuestDB>>;

  constructor() {
    this.dbp = openDB<GuestDB>(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore('cards', { keyPath: 'itemId' });
        const r = db.createObjectStore('reviews', { keyPath: 'id' });
        r.createIndex('byTime', 'reviewedAt');
        db.createObjectStore('lessons', { keyPath: 'itemId' });
        db.createObjectStore('meta', { keyPath: 'key' });
      },
    });
  }

  async listCards() {
    return (await this.dbp).getAll('cards');
  }

  async review(req: ReviewRequest) {
    const db = await this.dbp;
    const tx = db.transaction(['cards', 'reviews'], 'readwrite');
    const prev = await tx.objectStore('cards').get(req.itemId);
    const { card, log } = applyReview(prev, { ...req, now: new Date(), logId: uuid() });
    await tx.objectStore('cards').put(card);
    await tx.objectStore('reviews').put(log);
    await tx.done;
    return card;
  }

  async reviewDays(tz: string, days = 365): Promise<DayCount[]> {
    const db = await this.dbp;
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const logs = await db.getAllFromIndex('reviews', 'byTime', IDBKeyRange.lowerBound(since));
    const m = new Map<string, number>();
    for (const l of logs) {
      const k = dayKey(new Date(l.reviewedAt), tz);
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m].map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date));
  }

  async getSettings(): Promise<UserSettings> {
    const row = await (await this.dbp).get('meta', 'settings');
    // For guests the theme lives in localStorage (read before first paint), so it always wins.
    return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<UserSettings>) ?? {}), theme: readThemePref() };
  }

  async saveSettings(patch: Partial<UserSettings>) {
    const next = { ...(await this.getSettings()), ...patch };
    await (await this.dbp).put('meta', { key: 'settings', value: next });
    return next;
  }

  async getLessonPosition(itemId: string) {
    return (await (await this.dbp).get('lessons', itemId)) ?? null;
  }

  async saveLessonPosition(itemId: string, chapter: number, step: number) {
    await (await this.dbp).put('lessons', { itemId, chapter, step, updatedAt: new Date().toISOString() });
  }

  async putCards(cards: CardRecord[]) {
    const db = await this.dbp;
    const tx = db.transaction('cards', 'readwrite');
    for (const c of cards) await tx.store.put(c);
    await tx.done;
  }

  async exportAll(): Promise<ProgressExport> {
    const db = await this.dbp;
    return {
      format: 'explainimate-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      source: 'guest',
      cards: await db.getAll('cards'),
      reviews: await db.getAll('reviews'),
      settings: await this.getSettings(),
      lessons: await db.getAll('lessons'),
    };
  }

  async importAll(data: ProgressExport): Promise<ImportResult> {
    const db = await this.dbp;
    const tx = db.transaction(['cards', 'reviews', 'lessons'], 'readwrite');
    let cardsWritten = 0;
    let reviewsWritten = 0;
    let lessonsWritten = 0;
    for (const c of data.cards) {
      const cur = await tx.objectStore('cards').get(c.itemId);
      if (newerCard(cur, c)) {
        await tx.objectStore('cards').put(c);
        cardsWritten++;
      }
    }
    for (const r of data.reviews) {
      if (!(await tx.objectStore('reviews').get(r.id))) {
        await tx.objectStore('reviews').put(r);
        reviewsWritten++;
      }
    }
    for (const l of data.lessons ?? []) {
      const cur = await tx.objectStore('lessons').get(l.itemId);
      if (!cur || cur.updatedAt < l.updatedAt) {
        await tx.objectStore('lessons').put(l);
        lessonsWritten++;
      }
    }
    await tx.done;
    return { cardsWritten, reviewsWritten, lessonsWritten };
  }

  async clear() {
    const db = await this.dbp;
    await Promise.all([db.clear('cards'), db.clear('reviews'), db.clear('lessons')]);
  }
}
