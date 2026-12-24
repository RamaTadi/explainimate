'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useProgress } from '@/lib/progress/context';
import type { DayCount } from '@/lib/progress/types';
import { SceneSlot } from '@/scene/SceneCanvas';
import { activeItems, buildQueue, computeStreak, dayKey } from '@/lib/srs/queue';

export function useDomainProgress() {
  const { manifest, cards } = useProgress();
  return useMemo(() => {
    const out = new Map<string, { total: number; seen: number; learned: number }>();
    if (!manifest) return out;
    for (const it of activeItems(manifest)) {
      const p = out.get(it.d) ?? { total: 0, seen: 0, learned: 0 };
      p.total++;
      const c = cards.get(it.id);
      if (c && c.state !== 0) p.seen++;
      if (c && c.state === 2) p.learned++;
      out.set(it.d, p);
    }
    return out;
  }, [manifest, cards]);
}

export function Dashboard() {
  const { ready, manifest, cards, settings, store, mode, user } = useProgress();
  const [days, setDays] = useState<DayCount[]>([]);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  useEffect(() => {
    if (!store) return;
    store
      .reviewDays(tz, 140)
      .then(setDays)
      .catch(() => setDays([]));
  }, [store, cards, tz]);

  const stats = useMemo(() => {
    if (!manifest) return null;
    const now = new Date();
    const today = dayKey(now, tz);
    let introduced = 0;
    for (const c of cards.values()) if (c.firstReviewedAt && dayKey(new Date(c.firstReviewedAt), tz) === today) introduced++;
    const q = buildQueue(manifest, cards, { now, dailyNewCap: settings.dailyNewCap, introducedToday: introduced, learnAheadMinutes: 0 });
    const set = new Set(days.filter((d) => d.count > 0).map((d) => d.date));
    return {
      due: q.filter((x) => x.reason !== 'new').length,
      fresh: q.filter((x) => x.reason === 'new').length,
      streak: computeStreak(set, now, tz),
      todayCount: days.find((d) => d.date === today)?.count ?? 0,
    };
  }, [manifest, cards, settings.dailyNewCap, days, tz]);
  const progress = useDomainProgress();

  const heat = useMemo(() => {
    const m = new Map(days.map((d) => [d.date, d.count]));
    const cells: { date: string; l: number }[] = [];
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - 7 * 20 + 1);
    start.setDate(start.getDate() - start.getDay());
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = dayKey(d, tz);
      const n = m.get(k) ?? 0;
      cells.push({ date: k, l: n === 0 ? 0 : n < 10 ? 1 : n < 30 ? 2 : 3 });
    }
    return cells;
  }, [days, tz]);

  return (
    <div className="stack-lg">
      <section className="hero page-head">
        <SceneSlot kind="home" />
        <p className="eyebrow">Interview prep that sticks</p>
        <h1 className="h-hero">
          See it move.
          <br />
          <span className="faint">Remember it for good.</span>
        </h1>
        <p className="lede">Every concept is a short, exact explanation and a long-form visual lesson — then active recall and spaced repetition make it permanent. 10 minutes a day, or a whole day.</p>
        <div className="row" style={{ marginTop: 24 }}>
          <Link className="btn btn-accent" href="/today">
            {ready && stats ? (stats.due + stats.fresh > 0 ? `Start today’s session · ${stats.due + stats.fresh}` : 'Open today') : 'Start today’s session'}
          </Link>
          <Link className="btn" href="/concepts/python/py.mutable-default-args">
            Try a lesson
          </Link>
        </div>
      </section>

      <section className="card stack">
        <div className="stats">
          <div className="stat">
            <span className="stat-value">{stats ? stats.streak : '–'}</span>
            <span className="stat-label">Day streak</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats ? stats.due : '–'}</span>
            <span className="stat-label">Due now</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats ? stats.fresh : '–'}</span>
            <span className="stat-label">New today</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats ? stats.todayCount : '–'}</span>
            <span className="stat-label">Reviewed today</span>
          </div>
        </div>
        <div className="heat" aria-label="Review activity, last 20 weeks">
          {heat.map((c) => (
            <span key={c.date} data-l={c.l} title={`${c.date}`} />
          ))}
        </div>
        {ready && mode === 'guest' && (
          <p className="small muted" style={{ margin: 0 }}>
            You’re in <strong>guest mode</strong> — progress is saved in this browser only. <Link href="/account">Create an account</Link> to sync it, or export it any time from <Link href="/settings">Settings</Link>.
          </p>
        )}
        {ready && user && (
          <p className="small muted" style={{ margin: 0 }}>
            Signed in as <strong>{user.username}</strong>. Progress syncs to your account.
          </p>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2 className="h2">Your progress</h2>
          <span className="small faint">learned · seen · total</span>
        </div>
        <div className="grid">
          {manifest?.domains.map((d) => {
            const p = progress.get(d.id) ?? { total: 0, seen: 0, learned: 0 };
            const href = d.section === 'thinking' ? '/think' : `/concepts/${d.id}`;
            return (
              <Link key={d.id} href={href} className="card card-link row" style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
                <span className="monogram">{d.icon}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>{d.title}</span>
                  <span className="meter meter-split" style={{ display: 'flex', margin: '8px 0 4px' }}>
                    <span style={{ width: `${p.total ? (p.learned / p.total) * 100 : 0}%` }} />
                    <span style={{ width: `${p.total ? ((p.seen - p.learned) / p.total) * 100 : 0}%` }} />
                  </span>
                  <span className="tiny faint">
                    {p.learned} · {p.seen} · {p.total} {p.total === 0 && '— coming soon'}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
