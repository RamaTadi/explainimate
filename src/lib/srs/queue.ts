/**
 * Builds the daily session: due reviews first (learning steps before long-term
 * reviews), then capped new items interleaved so a session never front-loads
 * all the new material. Only ACTIVE manifest items are ever served; cards for
 * deprecated/merged items are retained in storage but skipped here.
 */
import type { ClientManifest, ClientManifestItem, Section } from '@/content/schema';
import { isDue, type CardRecord } from './scheduler';

export interface QueueFilter {
  sections?: Section[];
  domains?: string[];
}

export interface QueueEntry {
  item: ClientManifestItem;
  card: CardRecord | null;
  reason: 'learning' | 'review' | 'new';
}

export interface QueueOptions {
  now: Date;
  dailyNewCap: number;
  /** New cards already introduced today (counts against the cap). */
  introducedToday: number;
  /** Extra new cards the learner asked for beyond the cap ("all-day" mode). */
  extraNew?: number;
  filter?: QueueFilter;
  /** Learning cards due within this many minutes are pulled forward. */
  learnAheadMinutes?: number;
}

export function activeItems(manifest: ClientManifest, filter?: QueueFilter): ClientManifestItem[] {
  return manifest.items.filter(
    (i) => i.st === 'active' && (!filter?.sections?.length || filter.sections.includes(i.s)) && (!filter?.domains?.length || filter.domains.includes(i.d)),
  );
}

export function buildQueue(manifest: ClientManifest, cards: Map<string, CardRecord>, o: QueueOptions): QueueEntry[] {
  const items = activeItems(manifest, o.filter);
  const ahead = new Date(o.now.getTime() + (o.learnAheadMinutes ?? 20) * 60000);
  const learning: QueueEntry[] = [];
  const reviews: QueueEntry[] = [];
  const fresh: ClientManifestItem[] = [];
  for (const item of items) {
    const card = cards.get(item.id);
    if (!card || card.state === 0) {
      fresh.push(item);
      continue;
    }
    if (card.state === 1 || card.state === 3) {
      if (isDue(card, ahead)) learning.push({ item, card, reason: 'learning' });
    } else if (isDue(card, o.now)) reviews.push({ item, card, reason: 'review' });
  }
  learning.sort((a, b) => a.card!.due.localeCompare(b.card!.due));
  reviews.sort((a, b) => a.card!.due.localeCompare(b.card!.due));

  // New items: respect prerequisites (an item is eligible once its prerequisites
  // have been seen or are earlier in this session), domain order, then item order.
  const domainRank = new Map(manifest.domains.map((d) => [d.id, d.order]));
  fresh.sort((a, b) => (domainRank.get(a.d) ?? 0) - (domainRank.get(b.d) ?? 0) || a.o - b.o);
  const cap = Math.max(0, o.dailyNewCap - o.introducedToday) + (o.extraNew ?? 0);
  const chosen: ClientManifestItem[] = [];
  const seen = new Set([...cards.keys()]);
  const activeIds = new Set(items.map((i) => i.id));
  for (const it of fresh) {
    if (chosen.length >= cap) break;
    const prereqsOk = (it.p ?? []).every((p) => seen.has(p) || !activeIds.has(p));
    if (!prereqsOk) continue;
    chosen.push(it);
    seen.add(it.id);
  }

  // Interleave: after every 4 reviews, one new item.
  const out: QueueEntry[] = [...learning];
  const news = chosen.map((item) => ({ item, card: null, reason: 'new' as const }));
  let ni = 0;
  reviews.forEach((r, i) => {
    out.push(r);
    if ((i + 1) % 4 === 0 && ni < news.length) out.push(news[ni++]!);
  });
  while (ni < news.length) out.push(news[ni++]!);
  return out;
}

/** Local calendar date key (YYYY-MM-DD) in the learner's timezone. */
export function dayKey(d: Date, tz?: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Consecutive days with at least one review, ending today (or yesterday if not yet studied today). */
export function computeStreak(days: Set<string>, now: Date, tz?: string): number {
  let streak = 0;
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor, tz))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor, tz))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Merged items: if a learner studied an item that was later merged into
 * `replacedBy`, carry their memory state over (only when they have no card for
 * the target yet). The old card is retained, never deleted.
 */
export function carryOverMerged(manifest: ClientManifest, cards: Map<string, CardRecord>): CardRecord[] {
  const created: CardRecord[] = [];
  for (const it of manifest.items) {
    if (it.st !== 'merged' || !it.r) continue;
    const old = cards.get(it.id);
    if (!old || cards.has(it.r)) continue;
    const target = manifest.items.find((x) => x.id === it.r);
    if (!target) continue;
    const copy: CardRecord = { ...old, itemId: it.r, section: target.s };
    cards.set(it.r, copy);
    created.push(copy);
  }
  return created;
}
