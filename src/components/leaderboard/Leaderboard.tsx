'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { emitScene } from '@/scene/bus';
import { PageHeader } from '@/components/PageHeader';
import { useProgress } from '@/lib/progress/context';
import { addDays, localDay } from '@/lib/quiz/engine';
import { loadAttempts } from '@/lib/quiz/store';
import { Podium } from './Podium';

type Period = 'week' | 'all';
interface Row {
  rank: number;
  username: string;
  revisions: number;
  answered: number;
  correct: number;
  points: number;
}
interface Board {
  me: string | null;
  members: number;
  rows: Row[];
}
interface Mine {
  revisions: number;
  answered: number;
  correct: number;
}

const accuracy = (r: { answered: number; correct: number }) => (r.answered ? `${Math.round((100 * r.correct) / r.answered)}%` : '–');

export function Leaderboard() {
  const { ready, user, store } = useProgress();
  const [period, setPeriod] = useState<Period>('week');
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mine, setMine] = useState<Mine | null>(null);
  const [risen, setRisen] = useState(false);
  // The podium has landed: flare the beacons behind the header, then lift the learner's row.
  const onRisen = useCallback(() => {
    emitScene({ type: 'sweep' });
    setRisen(true);
  }, []);

  useEffect(() => {
    let off = false;
    setRisen(false);
    setBoard(null);
    setError(null);
    fetch(`/api/leaderboard?period=${period}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((b: Board) => {
        if (off) return;
        setBoard(b);
        // Too few learners for a podium to announce the board.
        if (b.rows.length < 3) onRisen();
      })
      .catch(() => !off && setError('The leaderboard is not available right now.'));
    return () => {
      off = true;
    };
  }, [period, onRisen]);

  // A guest's numbers live only in this browser, so they are read locally and shown to them alone.
  useEffect(() => {
    if (!ready || user || !store) return;
    let off = false;
    (async () => {
      const days = period === 'week' ? 7 : 3650;
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const [rev, att] = await Promise.all([store.reviewDays(tz, days), loadAttempts(period === 'week' ? addDays(localDay(), -6) : '0000-00-00')]);
      if (!off) setMine({ revisions: rev.reduce((s, d) => s + d.count, 0), answered: att.length, correct: att.filter((a) => a.correct).length });
    })().catch(() => {});
    return () => {
      off = true;
    };
  }, [ready, user, store, period]);

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Leaderboard"
        title="Who is revising the most"
        lede="Points are flashcard revisions plus quiz answers."
        aside={
          <div className="seg" role="group" aria-label="Period">
            <button aria-pressed={period === 'week'} onClick={() => setPeriod('week')}>Last 7 days</button>
            <button aria-pressed={period === 'all'} onClick={() => setPeriod('all')}>All time</button>
          </div>
        }
      />
      {error && <div className="notice notice-danger">{error}</div>}
      {!error && !board && <p className="muted">Loading…</p>}
      {board && <Podium key={period} rows={board.rows} me={board.me} onRisen={onRisen} />}
      {board && (
        <section className="card" style={{ overflowX: 'auto' }}>
          {board.rows.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>Nobody has revised or answered a quiz question in this period yet. Be the first.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr className="small muted" style={{ textAlign: 'left' }}>
                  <th style={{ padding: '6px 4px' }}>#</th>
                  <th style={{ padding: '6px 4px' }}>Learner</th>
                  <th style={{ padding: '6px 4px', textAlign: 'right' }} title="Flashcard revisions">Revised</th>
                  <th style={{ padding: '6px 4px', textAlign: 'right' }} title="Quiz questions answered">Quiz</th>
                  <th style={{ padding: '6px 4px', textAlign: 'right' }} title="Quiz accuracy">Acc.</th>
                  <th style={{ padding: '6px 4px', textAlign: 'right' }}>Points</th>
                </tr>
              </thead>
              <tbody>
                {board.rows.map((r) => {
                  const you = board.me === r.username;
                  return (
                    <tr key={r.username} className="board-row" data-you={you || undefined} data-lift={(you && risen) || undefined}>
                      <td style={{ padding: '6px 4px' }}>{r.rank}</td>
                      <td style={{ padding: '6px 4px' }}>{r.username}{you ? ' (you)' : ''}</td>
                      <td style={{ padding: '6px 4px', textAlign: 'right' }}>{r.revisions}</td>
                      <td style={{ padding: '6px 4px', textAlign: 'right' }}>{r.answered}</td>
                      <td style={{ padding: '6px 4px', textAlign: 'right' }}>{accuracy(r)}</td>
                      <td style={{ padding: '6px 4px', textAlign: 'right' }}>{r.points}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <p className="tiny faint" style={{ marginBottom: 0 }}>{board.members} registered learner{board.members === 1 ? '' : 's'}. Showing the top 50. Only learners with an account are ranked, because a guest&apos;s progress never leaves their browser.</p>
        </section>
      )}
      {ready && !user && (
        <section className="card stack">
          <h2 className="h3" style={{ margin: 0 }}>You (guest)</h2>
          <p style={{ margin: 0 }}>
            {mine ? `${mine.revisions} revisions · ${mine.answered} quiz answers · ${accuracy(mine)} accuracy` : 'Counting…'} {period === 'week' ? 'in the last 7 days' : 'in total'}, from this browser. Only you can see this row.
          </p>
          <p className="small muted" style={{ margin: 0 }}>
            <Link href="/account">Create a free account</Link> to join the ranking. You can bring your guest progress with you when you sign up.
          </p>
        </section>
      )}
    </div>
  );
}
