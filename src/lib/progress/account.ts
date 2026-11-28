'use client';
import type { CardRecord } from '@/lib/srs/scheduler';
import type { DayCount, ImportResult, LessonPositionRecord, ProgressExport, ProgressStore, ReviewRequest, UserSettings } from './types';

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) }, credentials: 'same-origin', cache: 'no-store' });
  if (!res.ok) {
    let msg = `${res.status}`;
    try {
      msg = ((await res.json()) as { error?: string }).error ?? msg;
    } catch {
      /* not json */
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

/** Progress stored in Postgres via the authenticated API. */
export class AccountStore implements ProgressStore {
  readonly kind = 'account' as const;
  listCards() {
    return api<{ cards: CardRecord[] }>('/api/progress/cards').then((r) => r.cards);
  }
  review(req: ReviewRequest) {
    return api<{ card: CardRecord }>('/api/progress/review', { method: 'POST', body: JSON.stringify(req) }).then((r) => r.card);
  }
  reviewDays(tz: string, days = 365) {
    return api<{ days: DayCount[] }>(`/api/progress/stats?tz=${encodeURIComponent(tz)}&days=${days}`).then((r) => r.days);
  }
  getSettings() {
    return api<{ settings: UserSettings }>('/api/progress/settings').then((r) => r.settings);
  }
  saveSettings(patch: Partial<UserSettings>) {
    return api<{ settings: UserSettings }>('/api/progress/settings', { method: 'PUT', body: JSON.stringify(patch) }).then((r) => r.settings);
  }
  getLessonPosition(itemId: string) {
    return api<{ position: LessonPositionRecord | null }>(`/api/progress/lesson?itemId=${encodeURIComponent(itemId)}`).then((r) => r.position);
  }
  async saveLessonPosition(itemId: string, chapter: number, step: number) {
    await api('/api/progress/lesson', { method: 'PUT', body: JSON.stringify({ itemId, chapter, step }) });
  }
  async putCards(cards: CardRecord[]) {
    if (!cards.length) return;
    await this.importAll({ format: 'explainimate-progress', version: 1, exportedAt: new Date().toISOString(), source: 'account', cards, reviews: [], settings: await this.getSettings(), lessons: [] });
  }
  exportAll() {
    return api<ProgressExport>('/api/progress/export');
  }
  /** Sends large exports in chunks to stay under serverless request-size limits. */
  async importAll(data: ProgressExport): Promise<ImportResult> {
    const total: ImportResult = { cardsWritten: 0, reviewsWritten: 0, lessonsWritten: 0 };
    const send = async (part: Partial<ProgressExport>) => {
      const r = await api<ImportResult>('/api/progress/import', { method: 'POST', body: JSON.stringify({ format: 'explainimate-progress', version: 1, cards: [], reviews: [], lessons: [], ...part }) });
      total.cardsWritten += r.cardsWritten;
      total.reviewsWritten += r.reviewsWritten;
      total.lessonsWritten += r.lessonsWritten;
    };
    for (let i = 0; i < data.cards.length; i += 3000) await send({ cards: data.cards.slice(i, i + 3000) });
    for (let i = 0; i < data.reviews.length; i += 2500) await send({ reviews: data.reviews.slice(i, i + 2500) });
    if (data.lessons?.length) await send({ lessons: data.lessons });
    if (data.settings) await this.saveSettings(data.settings).catch(() => undefined);
    return total;
  }
}
