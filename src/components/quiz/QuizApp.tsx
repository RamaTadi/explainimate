'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hrefFor } from '@/components/review/ItemReview';
import { emitScene } from '@/scene/bus';
import { SceneSlot, useSceneFocus } from '@/scene/SceneCanvas';
import { useProgress } from '@/lib/progress/context';
import { addDays, localDay, pickSession, poolStats, scheduleNext, shuffle } from '@/lib/quiz/engine';
import { loadAttempts, loadRecords, saveAnswer } from '@/lib/quiz/store';
import { syncQuiz } from '@/lib/quiz/sync';
import type { Confidence, QAttempt, QRecord, QuizMode, QuizQ } from '@/lib/quiz/types';
import { OptionButton } from './OptionButton';
import { RichText } from './RichText';

const PREFS_KEY = 'explainimate-quiz-prefs';
interface Prefs {
  domains: string[] | null; // null = all
  size: number;
  mode: QuizMode;
  studiedOnly: boolean;
}
const DEFAULT_PREFS: Prefs = { domains: null, size: 10, mode: 'mixed', studiedOnly: false };
const DAILY_GOAL = 10;

const MODES: { id: QuizMode; label: string; hint: string }[] = [
  { id: 'mixed', label: 'Daily mix', hint: 'Questions due for review first, then new ones' },
  { id: 'new', label: 'New only', hint: 'Questions you have not answered yet' },
  { id: 'weak', label: 'Weak spots', hint: 'Questions you missed or only just learned' },
];
const CONF: { id: Confidence; label: string }[] = [
  { id: 'guess', label: 'Guessing' },
  { id: 'think', label: 'Think so' },
  { id: 'sure', label: 'Sure' },
];

interface Entry {
  q: QuizQ;
  perm: number[]; // perm[displayPos] = original option index
  retry: boolean;
}
interface Result {
  q: QuizQ;
  correct: boolean;
  conf: Confidence;
  recovered: boolean;
}

const makeEntry = (q: QuizQ, retry = false): Entry => ({ q, perm: shuffle([0, 1, 2, 3]), retry });

export function QuizApp() {
  const { ready, manifest, cards, user } = useProgress();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [recs, setRecs] = useState<Map<string, QRecord>>(new Map());
  const [attempts, setAttempts] = useState<QAttempt[]>([]);
  const [bundles, setBundles] = useState<Record<string, QuizQ[]>>({});
  const [phase, setPhase] = useState<'setup' | 'loading' | 'running' | 'done'>('setup');
  const [error, setError] = useState<string | null>(null);

  const [queue, setQueue] = useState<Entry[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answered, setAnswered] = useState<{ conf: Confidence; correct: boolean } | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const missedOnce = useRef(new Set<string>());

  const today = localDay();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) setPrefs({ ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) });
    } catch {}
    setPrefsLoaded(true);
    fetch('/content/quiz/index.json').then((r) => r.json()).then(setCounts).catch(() => setError('Could not load the question bank.'));
    loadRecords().then(setRecs).catch(() => {});
    loadAttempts(addDays(localDay(), -60)).then(setAttempts).catch(() => {});
  }, []);
  // Signed in: sync with the account, then refresh what the screen shows.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    syncQuiz().then((r) => {
      if (!r) return;
      loadRecords().then(setRecs).catch(() => {});
      loadAttempts(addDays(localDay(), -60)).then(setAttempts).catch(() => {});
    });
  }, [userId]);
  useEffect(() => {
    if (prefsLoaded) localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs, prefsLoaded]);

  const domains = useMemo(() => (manifest?.domains ?? []).filter((d) => d.section !== 'thinking' && (counts?.[d.id] ?? 0) > 0).sort((a, b) => a.order - b.order), [manifest, counts]);
  const selected = useMemo(() => (prefs.domains ? domains.filter((d) => prefs.domains!.includes(d.id)) : domains).map((d) => d.id), [domains, prefs.domains]);
  const titleOf = useMemo(() => new Map((manifest?.items ?? []).map((i) => [i.id, i])), [manifest]);
  const studied = useMemo(() => new Set([...cards.values()].filter((c) => c.state !== 0).map((c) => c.itemId)), [cards]);

  // Stats from stored records (no need to load question text).
  const selectedRecs = useMemo(() => [...recs.values()].filter((r) => selected.includes(r.dom) && (!prefs.studiedOnly || studied.has(r.conceptId))), [recs, selected, prefs.studiedOnly, studied]);
  const totalSelected = selected.reduce((a, d) => a + (counts?.[d] ?? 0), 0);
  const stats = poolStats(selectedRecs, recs, today, totalSelected);
  const todayCount = attempts.filter((a) => a.day === today).length;
  const week = attempts.filter((a) => a.day >= addDays(today, -6));
  const weekAcc = week.length ? Math.round((week.filter((a) => a.correct).length / week.length) * 100) : null;
  const streak = useMemo(() => {
    const days = new Set(attempts.map((a) => a.day));
    let n = 0, d = days.has(today) ? today : addDays(today, -1);
    while (days.has(d)) { n++; d = addDays(d, -1); }
    return n;
  }, [attempts, today]);

  const toggleDomain = (id: string) =>
    setPrefs((p) => {
      // From "All", tapping a topic narrows to just that topic.
      if (!p.domains) return { ...p, domains: [id] };
      const cur = p.domains;
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return { ...p, domains: next.length === domains.length ? null : next };
    });

  const start = useCallback(
    async (override?: QuizQ[]) => {
      setError(null);
      setPhase('loading');
      try {
        let pool: QuizQ[];
        if (override) pool = override;
        else {
          const need = selected.filter((d) => !bundles[d]);
          const loaded: Record<string, QuizQ[]> = {};
          await Promise.all(need.map(async (d) => { loaded[d] = (await (await fetch(`/content/quiz/${d}.json`)).json()) as QuizQ[]; }));
          const all = { ...bundles, ...loaded };
          if (need.length) setBundles(all);
          pool = selected.flatMap((d) => all[d] ?? []).filter((q) => !prefs.studiedOnly || studied.has(q.c));
        }
        const picks = override ?? pickSession(pool, recs, { size: prefs.size, today, mode: prefs.mode });
        if (!picks.length) {
          setError(prefs.mode === 'new' ? 'You have answered every question in this selection. Try the Daily mix.' : prefs.mode === 'weak' ? 'No weak spots yet in this selection. Try the Daily mix.' : prefs.studiedOnly ? 'No questions match your studied concepts yet. Turn off "Only concepts I have studied" or study a few lessons.' : 'No questions available for this selection.');
          setPhase('setup');
          return;
        }
        missedOnce.current = new Set();
        setQueue(picks.map((q) => makeEntry(q)));
        setIdx(0);
        setPicked(null);
        setAnswered(null);
        setResults([]);
        setPhase('running');
        window.scrollTo({ top: 0 });
      } catch {
        setError('Could not load questions. Check your connection and try again.');
        setPhase('setup');
      }
    },
    [selected, bundles, prefs.studiedOnly, prefs.size, prefs.mode, recs, today, studied],
  );

  const entry = queue[idx];

  const submit = useCallback(
    (conf: Confidence) => {
      if (!entry || picked === null || answered) return;
      const correct = entry.perm[picked] === entry.q.a;
      setAnswered({ conf, correct });
      if (!entry.retry) {
        const rec = scheduleNext(recs.get(entry.q.i), entry.q, correct, conf);
        const at = new Date();
        const attempt: QAttempt = { id: `${at.getTime()}-${entry.q.i}`, qid: entry.q.i, day: localDay(at), at: at.toISOString(), correct, conf };
        setRecs((m) => new Map(m).set(rec.id, rec));
        setAttempts((a) => [...a, attempt]);
        saveAnswer(rec, attempt).then(() => (user ? syncQuiz({ record: rec, attempt }) : null)).catch(() => {});
        setResults((r) => [...r, { q: entry.q, correct, conf, recovered: false }]);
        if (!correct) {
          missedOnce.current.add(entry.q.i);
          // Successive relearning: ask it again a few questions later in this session.
          setQueue((qu) => {
            const at2 = Math.min(qu.length, idx + 1 + 4);
            return [...qu.slice(0, at2), makeEntry(entry.q, true), ...qu.slice(at2)];
          });
        }
      } else if (correct) {
        setResults((r) => r.map((x) => (x.q.i === entry.q.i ? { ...x, recovered: true } : x)));
      }
    },
    [entry, picked, answered, recs, idx, user],
  );

  const next = useCallback(() => {
    if (idx + 1 >= queue.length) { setPhase('done'); window.scrollTo({ top: 0 }); return; }
    setIdx(idx + 1);
    setPicked(null);
    setAnswered(null);
    window.scrollTo({ top: 0 });
  }, [idx, queue.length]);

  // While a question is open the pins behind the page hold still until they are touched.
  const asking = phase === 'running';
  useSceneFocus(asking);
  useEffect(() => {
    emitScene({ type: 'question', open: asking });
    return () => emitScene({ type: 'question', open: false });
  }, [asking]);

  // Let the option's own movement be seen first, then bring what comes next into view.
  const belowRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const step = answered ? 'revealed' : picked !== null ? 'picked' : null;
  useEffect(() => {
    if (!step) return;
    nextRef.current?.focus({ preventScroll: true });
    const calm = document.documentElement.dataset.motion === 'off';
    const id = window.setTimeout(() => {
      const el = belowRef.current;
      if (!el) return;
      const b = el.getBoundingClientRect(), room = window.innerHeight - 100;
      // Show the whole panel if it fits, otherwise its beginning; never scroll up.
      const by = Math.min(b.bottom - room, b.top - 150);
      if (by > 0) window.scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
    }, calm ? 0 : step === 'revealed' ? 750 : 380);
    return () => window.clearTimeout(id);
  }, [step, idx]);

  // Keyboard: 1-4 choose, Enter continues.
  useEffect(() => {
    if (phase !== 'running') return;
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) setPicked(Number(e.key) - 1);
      else if (answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [phase, answered, next]);

  if (!ready || !manifest || !counts || !prefsLoaded) return (
    <div className="page-head page-head-loading">
      <SceneSlot kind="quiz" />
      <p className="muted">Loading the question bank…</p>
    </div>
  );

  // ---------- Running ----------
  if (phase === 'running' && entry) {
    const { q, perm } = entry;
    const total = queue.length;
    const lessonHref = hrefFor('concept', titleOf.get(q.c)?.s ?? 'concept', titleOf.get(q.c)?.d ?? q.dom, q.c);
    const wasSure = answered && !answered.correct && answered.conf === 'sure';
    return (
      <div className="stack quiz-run">
        <div className="session-bar">
          <span className="tiny muted">
            Question {idx + 1} of {total}
            {entry.retry && ' · second try'}
          </span>
          <div className="meter" aria-hidden><span style={{ width: `${(idx / total) * 100}%` }} /></div>
          <button className="btn btn-sm btn-ghost" onClick={() => setPhase(results.length ? 'done' : 'setup')}>End</button>
        </div>
        <div className="card stack quiz-card">
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <span className="tag">{domains.find((d) => d.id === q.dom)?.title ?? q.dom}</span>
            <span className="tag">{titleOf.get(q.c)?.t ?? q.c}</span>
            {entry.retry && <span className="tag tag-accent">Try again: retrieval makes it stick</span>}
          </div>
          <RichText text={q.s} className="quiz-stem" />
          <div className="quiz-options" role="radiogroup" aria-label="Answer options">
            {perm.map((orig, pos) => {
              const isRight = orig === q.a;
              const isPicked = picked === pos;
              const note = answered && (isRight ? 'Correct answer' : q.w[orig]);
              return (
                <OptionButton
                  key={`${idx}-${pos}`}
                  picked={isPicked}
                  outcome={!answered ? null : isRight ? 'right' : isPicked ? 'wrong' : 'dim'}
                  onPick={() => setPicked(pos)}
                  mark={answered ? (isRight ? '✓' : isPicked ? '✗' : pos + 1) : pos + 1}
                >
                  <span className="quiz-opt-body">
                    <RichText text={q.o[orig]!} />
                    {note && <span className="quiz-note tiny">{isPicked && !isRight ? 'Your answer: ' : ''}{note}</span>}
                  </span>
                </OptionButton>
              );
            })}
          </div>
        </div>
        {/* A gap, not an element: the pins show through here so the ring from a tap is seen on a phone too. */}
        <div className="quiz-window" aria-hidden />
        <div className="card stack quiz-card quiz-below" ref={belowRef}>
          {!answered && picked !== null && (
            <div className="stack fade-in" style={{ gap: 8 }}>
              <p className="small muted" style={{ margin: 0 }}>How sure are you? Tap to lock in your answer.</p>
              <div className="seg quiz-conf">
                {CONF.map((c) => (
                  <button key={c.id} onClick={() => submit(c.id)}>{c.label}</button>
                ))}
              </div>
            </div>
          )}
          {!answered && picked === null && <p className="tiny faint" style={{ margin: 0 }}>Choose an answer first. Trying to recall before you see the explanation is what builds memory. Keys 1-4 work too.</p>}
          {answered && (
            <div className="stack fade-in" style={{ gap: 12 }}>
              <div className={`notice ${answered.correct ? 'notice-success' : 'notice-danger'}`}>
                <strong>{answered.correct ? (answered.conf === 'guess' ? 'Correct, but you were guessing.' : 'Correct!') : wasSure ? 'Not quite, and you were sure.' : 'Not quite.'}</strong>{' '}
                {answered.correct
                  ? answered.conf === 'guess' ? 'Read why below so next time it is knowledge, not luck. This question will come back soon.' : 'Here is the reasoning behind it.'
                  : wasSure ? 'Confident mistakes are the ones you remember best once fixed. Read the explanation slowly.' : 'Mistakes are where the learning happens. This one comes back in a few questions, then again tomorrow.'}
              </div>
              <div className="quiz-why">
                <p className="eyebrow">Why it is right</p>
                <RichText text={q.e} />
              </div>
              <div className="quiz-takeaway">
                <span className="eyebrow">Remember</span>
                <RichText text={q.t} />
              </div>
              <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <Link className="btn btn-sm btn-ghost" href={lessonHref} target="_blank">Revisit the lesson</Link>
                <button className="btn btn-primary" onClick={next} ref={nextRef}>{idx + 1 >= queue.length ? 'See results' : 'Next question'}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- Done ----------
  if (phase === 'done') {
    const right = results.filter((r) => r.correct).length;
    const missed = results.filter((r) => !r.correct);
    const byDom = new Map<string, { n: number; r: number }>();
    for (const r of results) {
      const e = byDom.get(r.q.dom) ?? { n: 0, r: 0 };
      e.n++; if (r.correct) e.r++;
      byDom.set(r.q.dom, e);
    }
    const sureWrong = missed.filter((r) => r.conf === 'sure').length;
    const luckyGuess = results.filter((r) => r.correct && r.conf === 'guess').length;
    const dueTomorrow = [...recs.values()].filter((r) => r.due <= addDays(today, 1)).length;
    return (
      <div className="stack-lg">
        <header className="page-head">
          <SceneSlot kind="quiz" />
          <p className="eyebrow">Session complete</p>
          <h1 className="h1">{right} of {results.length} correct</h1>
          <p className="lede">
            {todayCount >= DAILY_GOAL ? 'Daily goal reached. ' : ''}
            {dueTomorrow} question{dueTomorrow === 1 ? '' : 's'} are scheduled to return by tomorrow. Spacing them out is what moves them into long-term memory.
          </p>
        </header>
        <div className="stats">
          <div className="stat"><span className="stat-value">{results.length ? Math.round((right / results.length) * 100) : 0}%</span><span className="stat-label">Accuracy</span></div>
          <div className="stat"><span className="stat-value">{sureWrong}</span><span className="stat-label">Sure but wrong</span></div>
          <div className="stat"><span className="stat-value">{luckyGuess}</span><span className="stat-label">Lucky guesses</span></div>
          <div className="stat"><span className="stat-value">{streak}</span><span className="stat-label">Day streak</span></div>
        </div>
        {byDom.size > 1 && (
          <div className="card stack">
            <h2 className="h3">By domain</h2>
            {[...byDom].map(([d, v]) => (
              <div key={d} className="row" style={{ justifyContent: 'space-between' }}>
                <span>{domains.find((x) => x.id === d)?.title ?? d}</span>
                <span className="muted">{v.r}/{v.n}</span>
              </div>
            ))}
          </div>
        )}
        {missed.length > 0 && (
          <div className="card stack">
            <h2 className="h3">Worth a second look</h2>
            <p className="small muted" style={{ margin: 0 }}>Re-read these lessons, then try the questions again.</p>
            {[...new Map(missed.map((m) => [m.q.c, m])).values()].map((m) => {
              const it = titleOf.get(m.q.c);
              return (
                <div key={m.q.c} className="row" style={{ justifyContent: 'space-between' }}>
                  <span>{it?.t ?? m.q.c}{m.recovered ? ' ✓ recovered' : ''}</span>
                  <Link className="btn btn-sm" href={hrefFor('concept', it?.s ?? 'concept', it?.d ?? m.q.dom, m.q.c)}>Lesson</Link>
                </div>
              );
            })}
          </div>
        )}
        <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => start()}>Another round</button>
          {missed.length > 0 && <button className="btn" onClick={() => start(shuffle(missed.map((m) => m.q)))}>Retry missed ({missed.length})</button>}
          <button className="btn btn-ghost" onClick={() => setPhase('setup')}>Change topics</button>
        </div>
      </div>
    );
  }

  // ---------- Setup ----------
  const allSelected = selected.length === domains.length;
  return (
    <div className="stack-lg">
      <header className="page-head">
        <SceneSlot kind="quiz" />
        <p className="eyebrow">Quiz</p>
        <h1 className="h1">Daily quiz</h1>
        <p className="lede">Test what you have learned. Pick everything, or mix topics like Python + AWS. Questions you miss come back sooner; ones you know come back later.</p>
      </header>
      <div className="stats">
        <div className="stat"><span className="stat-value">{Math.min(todayCount, DAILY_GOAL)}/{DAILY_GOAL}</span><span className="stat-label">Today’s goal</span></div>
        <div className="stat"><span className="stat-value">{streak}</span><span className="stat-label">Day streak</span></div>
        <div className="stat"><span className="stat-value">{stats.due}</span><span className="stat-label">Due for review</span></div>
        <div className="stat"><span className="stat-value">{weekAcc === null ? '–' : `${weekAcc}%`}</span><span className="stat-label">Accuracy, 7 days</span></div>
      </div>
      <section className="card stack">
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 className="h3">Topics</h2>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-sm" onClick={() => setPrefs((p) => ({ ...p, domains: null }))} disabled={allSelected}>All</button>
          </div>
        </div>
        <div className="quiz-chips">
          {domains.map((d) => {
            const on = selected.includes(d.id);
            return (
              <button key={d.id} className={`quiz-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggleDomain(d.id)}>
                <span className="monogram">{d.icon}</span>
                <span>{d.title}</span>
                <span className="tiny faint">{counts[d.id]}</span>
              </button>
            );
          })}
        </div>
        <label className="row small" style={{ gap: 8 }}>
          <input type="checkbox" checked={prefs.studiedOnly} onChange={(e) => setPrefs((p) => ({ ...p, studiedOnly: e.target.checked }))} />
          Only concepts I have studied in Today ({studied.size} so far)
        </label>
      </section>
      <section className="card stack">
        <h2 className="h3">Session</h2>
        <div className="seg" role="group" aria-label="Questions per session">
          {[10, 20, 30].map((n) => (
            <button key={n} aria-pressed={prefs.size === n} onClick={() => setPrefs((p) => ({ ...p, size: n }))}>{n} questions</button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Mode">
          {MODES.map((m) => (
            <button key={m.id} aria-pressed={prefs.mode === m.id} onClick={() => setPrefs((p) => ({ ...p, mode: m.id }))}>{m.label}</button>
          ))}
        </div>
        <p className="small muted" style={{ margin: 0 }}>{MODES.find((m) => m.id === prefs.mode)!.hint}.</p>
      </section>
      {error && <div className="notice notice-danger">{error}</div>}
      <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" disabled={!selected.length || phase === 'loading'} onClick={() => start()}>
          {phase === 'loading' ? 'Loading…' : `Start ${prefs.size} questions`}
        </button>
        <span className="small muted">{stats.total} questions in your selection · {stats.fresh} new · {stats.weak} weak spots</span>
      </div>
      <details className="card">
        <summary className="h3" style={{ cursor: 'pointer' }}>How this helps you remember</summary>
        <ul className="bullets small muted">
          <li><strong>Retrieval practice:</strong> you answer before seeing anything, which strengthens memory more than re-reading.</li>
          <li><strong>Spaced repetition:</strong> right answers come back after 1, 3, 7, 14 days and more; misses return sooner.</li>
          <li><strong>Interleaving:</strong> topics are mixed so you learn to tell similar ideas apart.</li>
          <li><strong>Confidence check:</strong> a lucky guess does not count as knowing; a confident mistake gets extra attention.</li>
          <li><strong>Feedback with reasons:</strong> every option is explained, then a one-line takeaway to remember.</li>
          <li><strong>Second chance:</strong> missed questions return a few questions later in the same session.</li>
        </ul>
        <p className="tiny faint">{user ? 'Signed in: quiz progress syncs to your account.' : 'Quiz progress is stored in this browser. Sign in from the Account page to keep it across devices.'}</p>
      </details>
    </div>
  );
}
