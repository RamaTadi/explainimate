'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ItemBody, Section } from '@/content/schema';
import { emitScene } from '@/scene/bus';
import { SceneSlot, useSceneFocus } from '@/scene/SceneCanvas';
import { useProgress } from '@/lib/progress/context';
import { buildQueue, dayKey, type QueueEntry } from '@/lib/srs/queue';
import { formatInterval, type RatingValue } from '@/lib/srs/scheduler';
import { fetchBody } from './bodies';
import { ItemReview } from './ItemReview';

const FILTERS: { label: string; sections?: Section[] }[] = [
  { label: 'Everything' },
  { label: 'Concepts', sections: ['concept'] },
  { label: 'Questions', sections: ['question'] },
  { label: 'Think', sections: ['thinking'] },
  { label: 'DSA', sections: ['dsa'] },
];
const MODES = [
  { label: '10 min', minutes: 10 },
  { label: '30 min', minutes: 30 },
  { label: 'All day', minutes: 0 },
];

export function Session() {
  const { ready, manifest, cards, settings, review, saveSettings } = useProgress();
  const [filterIdx, setFilterIdx] = useState(0);
  const [extraNew, setExtraNew] = useState(0);
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(() => new Date());
  const [done, setDone] = useState(0);
  const [lastId, setLastId] = useState<string | null>(null);
  const [current, setCurrent] = useState<{ entry: QueueEntry; body: ItemBody } | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [dismissedBudget, setDismissedBudget] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // tick so learning cards come due during a session
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;
  const introducedToday = useMemo(() => {
    const today = dayKey(new Date(), tz);
    let n = 0;
    for (const c of cards.values()) if (c.firstReviewedAt && dayKey(new Date(c.firstReviewedAt), tz) === today) n++;
    return n;
  }, [cards, tz]);

  const filter = FILTERS[filterIdx]!;
  const queue = useMemo(() => {
    if (!manifest) return [];
    return buildQueue(manifest, cards, { now, dailyNewCap: settings.dailyNewCap, introducedToday, extraNew, filter: { sections: filter.sections }, learnAheadMinutes: 0 });
  }, [manifest, cards, now, settings.dailyNewCap, introducedToday, extraNew, filter.sections]);
  const upcoming = useMemo(() => {
    if (!manifest) return [];
    return buildQueue(manifest, cards, { now, dailyNewCap: 0, introducedToday, filter: { sections: filter.sections }, learnAheadMinutes: 30 }).filter((q) => q.reason === 'learning' && new Date(q.card!.due) > now);
  }, [manifest, cards, now, introducedToday, filter.sections]);

  // Choose the next entry (avoid repeating the card just rated if anything else is available).
  const next = queue.find((q) => q.item.id !== lastId) ?? queue[0] ?? null;
  const nextId = next?.item.id ?? null;
  useEffect(() => {
    if (!next) {
      setCurrent(null);
      return;
    }
    if (current?.entry.item.id === next.item.id) return;
    let alive = true;
    fetchBody(next.item.id)
      .then((body) => alive && setCurrent({ entry: next, body }))
      .catch((e: Error) => alive && setLoadErr(e.message));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextId, !!current]);

  // Prefetch the next few cards so the one after a rating appears instantly.
  const prefetchKey = queue.slice(0, 3).map((q) => q.item.id).join('|');
  useEffect(() => {
    for (const id of prefetchKey.split('|')) if (id) fetchBody(id).catch(() => undefined);
  }, [prefetchKey]);

  // Reading a card: the sunrise holds still and only climbs when a card is finished.
  useSceneFocus(!!current);
  const share = done / Math.max(1, done + queue.length);
  useEffect(() => emitScene({ type: 'progress', value: share }), [share]);

  const budget = settings.sessionMinutes;
  const elapsedMin = (Date.now() - started) / 60000;
  const overBudget = budget > 0 && elapsedMin >= budget && !dismissedBudget;

  if (!ready || !manifest) return (
    <div className="review-shell">
      <div className="page-head page-head-loading">
        <SceneSlot kind="today" />
        <p className="muted">Loading your queue…</p>
      </div>
    </div>
  );

  const dueCount = queue.filter((q) => q.reason !== 'new').length;
  const newCount = queue.filter((q) => q.reason === 'new').length;
  const total = done + queue.length;

  const onRate = async (r: RatingValue) => {
    if (!current) return;
    const { item } = current.entry;
    // Resolves immediately (optimistic); the save finishes in the background.
    await review(item.id, item.s, r, item.v);
    setDone((d) => d + 1);
    setLastId(item.id);
    setCurrent(null);
    setNow(new Date());
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  return (
    <div className="review-shell stack-lg" ref={topRef}>
      <div className="stack page-head">
        <SceneSlot kind="today" />
        <div className="section-head" style={{ marginBottom: 0 }}>
          <div>
            <p className="eyebrow">Today</p>
            <h1 className="h1">Review session</h1>
          </div>
          <div className="seg" role="group" aria-label="Session length">
            {MODES.map((m) => (
              <button key={m.label} aria-pressed={settings.sessionMinutes === m.minutes} onClick={() => void saveSettings({ sessionMinutes: m.minutes })}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ gap: 6 }}>
          {FILTERS.map((f, i) => (
            <button key={f.label} className={`btn btn-sm ${i === filterIdx ? 'btn-primary' : ''}`} onClick={() => setFilterIdx(i)} aria-pressed={i === filterIdx}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="session-bar" aria-live="polite">
        <span>
          <strong>{done}</strong> done
        </span>
        <div className="meter" aria-hidden>
          <span style={{ width: `${total ? (done / total) * 100 : 100}%` }} />
        </div>
        <span>
          {dueCount} due · {newCount} new
        </span>
      </div>

      {overBudget ? (
        <div className="review-card stack fade-in" style={{ textAlign: 'center' }}>
          <p className="eyebrow">Nice work</p>
          <p className="h2">That’s your {budget} minutes.</p>
          <p className="muted">
            {done} reviewed. {queue.length ? `${queue.length} more are ready if you want to keep going.` : 'Nothing else is due.'}
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link className="btn" href="/">
              Finish
            </Link>
            {queue.length > 0 && (
              <button className="btn btn-primary" onClick={() => setDismissedBudget(true)}>
                Keep going
              </button>
            )}
          </div>
        </div>
      ) : current ? (
        <div className="review-card fade-in" key={current.entry.item.id}>
          <ItemReview
            body={current.body}
            section={current.entry.item.s}
            domain={current.entry.item.d}
            card={current.entry.card}
            onRate={onRate}
            isNew={current.entry.reason === 'new'}
            promptIndex={current.entry.card?.reps ?? 0}
          />
        </div>
      ) : next ? (
        <p className="muted">{loadErr ?? 'Loading…'}</p>
      ) : (
        <div className="review-card stack fade-in" style={{ textAlign: 'center' }}>
          <p className="eyebrow">All caught up</p>
          <p className="h2">{done ? `${done} reviewed. Nothing else is due.` : 'Nothing is due right now.'}</p>
          {upcoming.length > 0 && <p className="muted">{upcoming.length} card(s) you’re still learning come back in {formatInterval(new Date(upcoming[0]!.card!.due).getTime() - now.getTime())}. Stay on this page and they’ll appear.</p>}
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn" onClick={() => setExtraNew((n) => n + 5)}>
              Learn 5 more new
            </button>
            <Link className="btn btn-primary" href="/concepts">
              Browse concepts
            </Link>
          </div>
          <p className="tiny faint">Daily new-item cap: {settings.dailyNewCap} (change it in Settings). Introduced today: {introducedToday}.</p>
        </div>
      )}
    </div>
  );
}
