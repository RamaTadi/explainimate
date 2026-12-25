'use client';
/**
 * <LessonPlayer> — plays a chaptered, long-form visual lesson.
 *
 * Time model: each step has a duration (ms at 1×). While playing, a rAF loop
 * advances `elapsed`; the scene only re-renders when the STEP changes (per-frame
 * progress lives in MotionValues), which keeps 20-minute lessons smooth on phones.
 */
import { MotionConfig, motionValue, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ClockProvider, type ClockState } from './clock';
import { renderCaption } from './caption';
import { Stage } from './primitives/base';
import { stepDuration, type ChapterDef, type LessonDef } from './types';
import { baseTransition } from '@/design/motion';
import { IconCollapse, IconExpand, IconList, IconNext, IconNotes, IconPause, IconPlay, IconPrev, IconRestart } from '@/components/icons';

export interface ChapterSummary {
  slug: string;
  title: string;
  durationMs: number;
}

export interface LessonPosition {
  chapter: number;
  step: number;
}

export interface CheckpointResult {
  chapter: number;
  step: number;
  correct: boolean | null;
  prompt: string;
}

export interface LessonPlayerProps {
  load: () => Promise<{ default: LessonDef }>;
  /** Chapter titles/durations from the manifest (so the TOC renders before chapters load). */
  chapters?: ChapterSummary[];
  initialPosition?: LessonPosition | null;
  onPositionChange?: (p: LessonPosition) => void;
  onCheckpoint?: (r: CheckpointResult) => void;
  onComplete?: () => void;
  /** Label for the end-of-lesson action (e.g. "Test yourself"). */
  completeLabel?: string;
  /** The next concept in the learning path, offered on the end card. */
  nextConcept?: { href: string; title: string } | null;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

function fmt(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

type CheckpointUI = { step: number; chosen: number | null; done: boolean; wasPlaying: boolean };

export function LessonPlayer({ load, chapters: chapterMeta, initialPosition, onPositionChange, onCheckpoint, onComplete, completeLabel = 'Test yourself', nextConcept }: LessonPlayerProps) {
  const reducedPref = useReducedMotion();
  const reduced = !!reducedPref;
  const [lesson, setLesson] = useState<LessonDef | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [chapterIdx, setChapterIdx] = useState(initialPosition?.chapter ?? 0);
  const [step, setStep] = useState(initialPosition?.step ?? 0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [focus, setFocus] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  /** Index of a chapter that just finished while auto-playing (pause card shown). */
  const [chapterEnd, setChapterEnd] = useState<number | null>(null);
  const [cp, setCp] = useState<CheckpointUI | null>(null);
  const [answered] = useState(() => new Set<string>());
  const [, bump] = useState(0);
  const chapterCache = useRef(new Map<number, ChapterDef>());
  const rootRef = useRef<HTMLDivElement>(null);

  const elapsed = useRef(0);
  const progress = useMotionValue(reduced ? 1 : 0);
  const chapterFrac = useMotionValue(0);

  // ---- loading ----
  useEffect(() => {
    let alive = true;
    load()
      .then((m) => alive && setLesson(m.default))
      .catch((e: unknown) => alive && setLoadError(String(e)));
    return () => {
      alive = false;
    };
  }, [load]);

  const ensureChapter = useCallback(
    (i: number) => {
      if (!lesson || i < 0 || i >= lesson.chapters.length || chapterCache.current.has(i)) return;
      lesson.chapters[i]!
        .load()
        .then((m) => {
          chapterCache.current.set(i, m.default);
          bump((n) => n + 1);
        })
        .catch((e: unknown) => setLoadError(String(e)));
    },
    [lesson],
  );

  useEffect(() => {
    if (!lesson) return;
    if (chapterIdx >= lesson.chapters.length) {
      setChapterIdx(0);
      setStep(0);
      return;
    }
    ensureChapter(chapterIdx);
    ensureChapter(chapterIdx + 1); // prefetch
  }, [lesson, chapterIdx, ensureChapter]);

  const chapter = chapterCache.current.get(chapterIdx) ?? null;
  const steps = chapter?.steps ?? [];
  const durations = useMemo(() => steps.map(stepDuration), [steps]);
  const chapterTotal = durations.reduce((a, b) => a + b, 0);
  const safeStep = Math.min(step, Math.max(0, steps.length - 1));
  const before = durations.slice(0, safeStep).reduce((a, b) => a + b, 0);

  // clamp restored positions
  useEffect(() => {
    if (chapter && step > steps.length - 1) setStep(Math.max(0, steps.length - 1));
  }, [chapter, step, steps.length]);

  const syncFrac = useCallback(() => {
    const d = durations[safeStep] ?? 1;
    progress.set(reduced ? 1 : Math.min(1, elapsed.current / d));
    chapterFrac.set(chapterTotal ? Math.min(1, (before + Math.min(elapsed.current, d)) / chapterTotal) : 0);
  }, [durations, safeStep, progress, reduced, chapterFrac, chapterTotal, before]);

  useEffect(() => {
    syncFrac();
  }, [syncFrac]);

  // ---- navigation ----
  const goTo = useCallback(
    (ci: number, si: number, opts: { keepPlaying?: boolean } = {}) => {
      elapsed.current = 0;
      setEnded(false);
      setChapterEnd(null);
      setCp(null);
      setChapterIdx(ci);
      setStep(si);
      if (!opts.keepPlaying) setPlaying(false);
    },
    [],
  );

  const totalChapters = lesson?.chapters.length ?? chapterMeta?.length ?? 0;

  const advance = useCallback(
    (fromPlay: boolean) => {
      if (!chapter) return;
      const next = safeStep + 1;
      if (next < steps.length) {
        const nextStep = steps[next]!;
        const key = `${chapterIdx}:${next}`;
        if (nextStep.checkpoint && !answered.has(key)) {
          setCp({ step: next, chosen: null, done: false, wasPlaying: fromPlay });
          setPlaying(false);
          return;
        }
        elapsed.current = 0;
        setStep(next);
      } else if (chapterIdx + 1 < totalChapters) {
        if (fromPlay) {
          // Pause at every chapter boundary so learners notice there is a next chapter.
          elapsed.current = durations[safeStep] ?? 0;
          setPlaying(false);
          setChapterEnd(chapterIdx);
        } else goTo(chapterIdx + 1, 0);
      } else {
        elapsed.current = durations[safeStep] ?? 0;
        setPlaying(false);
        setEnded(true);
        onComplete?.();
      }
    },
    [chapter, safeStep, steps, chapterIdx, answered, totalChapters, goTo, durations, onComplete],
  );

  const back = useCallback(() => {
    if (elapsed.current > 1500 && !playing) {
      elapsed.current = 0;
      syncFrac();
      return;
    }
    if (safeStep > 0) {
      elapsed.current = 0;
      setCp(null);
      setEnded(false);
      setChapterEnd(null);
      setStep(safeStep - 1);
    } else if (chapterIdx > 0) {
      const prev = chapterCache.current.get(chapterIdx - 1);
      goTo(chapterIdx - 1, prev ? prev.steps.length - 1 : 0);
    }
  }, [safeStep, chapterIdx, goTo, playing, syncFrac]);

  // ---- play loop ----
  const loopState = useRef({ advance, durations, safeStep, speed });
  loopState.current = { advance, durations, safeStep, speed };
  useEffect(() => {
    if (!playing || !chapter || cp) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const s = loopState.current;
      elapsed.current += dt * s.speed;
      const d = s.durations[s.safeStep] ?? 1;
      progress.set(reduced ? 1 : Math.min(1, elapsed.current / d));
      chapterFrac.set(chapterTotal ? Math.min(1, (before + Math.min(elapsed.current, d)) / chapterTotal) : 0);
      if (elapsed.current >= d) {
        s.advance(true);
        return; // effect re-runs on step change
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, chapter, cp, safeStep, chapterIdx, progress, chapterFrac, chapterTotal, before, reduced]);

  // ---- persistence ----
  const posCb = useRef(onPositionChange);
  posCb.current = onPositionChange;
  useEffect(() => {
    if (!lesson) return;
    const id = setTimeout(() => posCb.current?.({ chapter: chapterIdx, step: safeStep }), 500);
    return () => clearTimeout(id);
  }, [lesson, chapterIdx, safeStep]);

  // ---- checkpoint ----
  const answerCheckpoint = (choice: number | null) => {
    if (!cp || !chapter) return;
    const c = chapter.steps[cp.step]?.checkpoint;
    if (!c) return;
    answered.add(`${chapterIdx}:${cp.step}`);
    const correct = choice === null || c.answer === undefined ? null : choice === c.answer;
    onCheckpoint?.({ chapter: chapterIdx, step: cp.step, correct, prompt: c.prompt });
    setCp({ ...cp, chosen: choice, done: true });
  };
  const continueFromCheckpoint = () => {
    if (!cp) return;
    elapsed.current = 0;
    setStep(cp.step);
    setCp(null);
    if (cp.wasPlaying) setPlaying(true);
  };

  // ---- focus / fullscreen ----
  const toggleFocus = useCallback(() => {
    const el = rootRef.current;
    if (!focus) {
      setFocus(true);
      if (el?.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => undefined);
    } else {
      setFocus(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    }
  }, [focus]);
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setFocus(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);
  useEffect(() => {
    if (!focus) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [focus]);

  const togglePlay = useCallback(() => {
    if (cp) return;
    if (chapterEnd !== null) {
      goTo(chapterEnd + 1, 0, { keepPlaying: true });
      setPlaying(true);
      return;
    }
    if (ended) {
      goTo(0, 0, { keepPlaying: true });
      setPlaying(true);
      return;
    }
    if (!playing && elapsed.current >= (durations[safeStep] ?? 0)) {
      advance(true);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }, [cp, ended, chapterEnd, playing, durations, safeStep, advance, goTo]);

  const restartChapter = useCallback(() => goTo(chapterIdx, 0, { keepPlaying: playing }), [goTo, chapterIdx, playing]);
  const changeSpeed = useCallback((dir: 1 | -1) => {
    setSpeed((s) => {
      const i = SPEEDS.indexOf(s as (typeof SPEEDS)[number]);
      return SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + dir))] ?? 1;
    });
  }, []);

  // ---- keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === ' ' || k === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (k === 'ArrowRight' || k === 'l') {
        e.preventDefault();
        if (e.shiftKey) {
          if (chapterIdx + 1 < totalChapters) goTo(chapterIdx + 1, 0);
        } else if (!cp) advance(false);
      } else if (k === 'ArrowLeft' || k === 'j') {
        e.preventDefault();
        if (e.shiftKey) goTo(Math.max(0, chapterIdx - 1), 0);
        else back();
      } else if (k === 'r') restartChapter();
      else if (k === 'f') toggleFocus();
      else if (k === 'Escape') {
        if (tocOpen) setTocOpen(false);
        else if (focus) toggleFocus();
      } else if (k === 'c') setTocOpen((o) => !o);
      else if (k === 'n') setNotesOpen((o) => !o);
      else if (k === '>' || k === '.') changeSpeed(1);
      else if (k === '<' || k === ',') changeSpeed(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, advance, back, goTo, chapterIdx, totalChapters, restartChapter, toggleFocus, focus, tocOpen, changeSpeed, cp]);

  // ---- scrubbing ----
  const trackRef = useRef<HTMLDivElement>(null);
  const scrubTo = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el || !chapterTotal) return;
      const r = el.getBoundingClientRect();
      const f = Math.min(0.9999, Math.max(0, (clientX - r.left) / r.width));
      let target = f * chapterTotal;
      let i = 0;
      while (i < durations.length - 1 && target >= (durations[i] ?? 0)) {
        target -= durations[i] ?? 0;
        i++;
      }
      setCp(null);
      setEnded(false);
      setChapterEnd(null);
      elapsed.current = Math.min(target, (durations[i] ?? 1) - 1);
      if (i === safeStep) syncFrac();
      setStep(i);
    },
    [chapterTotal, durations, safeStep, syncFrac],
  );
  const dragging = useRef(false);

  // ---- render ----
  const clock: ClockState = useMemo(() => ({ step: cp ? cp.step - 1 : safeStep, progress, speed, reduced }), [cp, safeStep, progress, speed, reduced]);
  const vb = chapter?.viewBox ?? { w: 1000, h: 750 };
  const currentStep = steps[safeStep];
  const titles = lesson?.chapters.map((c) => c.title) ?? chapterMeta?.map((c) => c.title) ?? [];
  const chapterNotes = steps.filter((s) => s.notes);
  const fracVar = useTransform(chapterFrac, (f) => f);
  const [timeText, setTimeText] = useState('0:00');
  useMotionValueEvent(chapterFrac, 'change', (f) => {
    const txt = fmt(f * chapterTotal);
    setTimeText((old) => (old === txt ? old : txt));
  });
  const Scene = chapter?.Scene;
  const checkpoint = cp ? steps[cp.step]?.checkpoint : undefined;

  return (
    <div ref={rootRef} className="player" data-focus={focus} aria-label="Lesson player" role="region">
      <div className="player-head">
        <div className="player-chapter-title">
          {totalChapters > 1 && (
            <span className="faint">
              Chapter {chapterIdx + 1} of {totalChapters}
            </span>
          )}
          {titles[chapterIdx] ?? 'Loading…'}
        </div>
        <span className="spacer" />
        {lesson?.assumes && <span className="tag" title="What this lesson assumes">{lesson.assumes}</span>}
        {totalChapters > 1 && (
          <button className="btn btn-sm btn-ghost" onClick={() => setTocOpen((o) => !o)} aria-label="All chapters (C)" aria-expanded={tocOpen} title="All chapters (C)">
            <IconList /> Chapters
          </button>
        )}
        <button className="btn btn-icon btn-ghost" onClick={toggleFocus} aria-label={focus ? 'Exit focus mode (F)' : 'Focus mode (F)'} title="Focus mode (F)">
          {focus ? <IconCollapse /> : <IconExpand />}
        </button>
      </div>

      {tocOpen && totalChapters > 1 && (
        <div className="toc" role="menu">
          {titles.map((t, i) => {
            const meta = chapterMeta?.[i];
            return (
              <button
                key={i}
                role="menuitem"
                aria-current={i === chapterIdx}
                onClick={() => {
                  goTo(i, 0);
                  setTocOpen(false);
                }}
              >
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span>{t}</span>
                {meta && <span className="d">{fmt(meta.durationMs)}</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="player-body">
        <div className="stage-wrap" onClick={() => tocOpen && setTocOpen(false)}>
          <MotionConfig transition={baseTransition} reducedMotion="user">
            <ClockProvider value={clock}>
              <Stage w={vb.w} h={vb.h} label={currentStep?.caption}>
                {Scene ? <Scene step={clock.step} /> : null}
              </Stage>
            </ClockProvider>
          </MotionConfig>
          {!Scene && <div className="stage-loading">{loadError ? `Could not load lesson: ${loadError}` : 'Loading chapter…'}</div>}

          {cp && checkpoint && (
            <div className="checkpoint fade-in" role="dialog" aria-label="Predict the next step">
              <h4>Predict before you see it</h4>
              <p>{renderCaption(checkpoint.prompt)}</p>
              {checkpoint.options ? (
                <div className="opts">
                  {checkpoint.options.map((o, i) => (
                    <button
                      key={i}
                      className="btn opt"
                      disabled={cp.done}
                      data-result={cp.done ? (i === checkpoint.answer ? 'correct' : i === cp.chosen ? 'wrong' : undefined) : undefined}
                      onClick={() => answerCheckpoint(i)}
                    >
                      {renderCaption(o)}
                    </button>
                  ))}
                </div>
              ) : null}
              {cp.done ? (
                <div className="stack" style={{ marginTop: 12 }}>
                  <p className="small muted" style={{ margin: 0 }}>
                    {cp.chosen !== null && checkpoint.answer !== undefined && (cp.chosen === checkpoint.answer ? <strong className="accent">Correct. </strong> : <strong>Not quite. </strong>)}
                    {renderCaption(checkpoint.explanation)}
                  </p>
                  <button className="btn btn-primary" onClick={continueFromCheckpoint} autoFocus>
                    Reveal &amp; continue
                  </button>
                </div>
              ) : (
                <div className="row" style={{ marginTop: 12 }}>
                  {!checkpoint.options && (
                    <button className="btn btn-primary" onClick={() => answerCheckpoint(null)}>
                      I have a guess — reveal
                    </button>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={() => answerCheckpoint(null)}>
                    Skip
                  </button>
                </div>
              )}
            </div>
          )}

          {chapterEnd !== null && !ended && (
            <div className="end-card fade-in" role="dialog" aria-label="Chapter complete">
              <div className="stack">
                <p className="eyebrow">
                  Chapter {chapterEnd + 1} of {totalChapters} done
                </p>
                <p className="h3">Next: {titles[chapterEnd + 1] ?? ''}</p>
                <div className="row" style={{ justifyContent: 'center' }}>
                  <button className="btn" onClick={() => goTo(chapterEnd, 0)}>
                    Replay chapter
                  </button>
                  <button className="btn btn-accent" onClick={() => goTo(chapterEnd + 1, 0, { keepPlaying: true })} autoFocus>
                    Next chapter ▸
                  </button>
                </div>
              </div>
            </div>
          )}

          {ended && (
            <div className="end-card fade-in">
              <div className="stack">
                <p className="eyebrow">Lesson complete</p>
                <p className="h3">{lesson?.title}</p>
                <div className="row" style={{ justifyContent: 'center' }}>
                  <button className="btn" onClick={() => goTo(0, 0)}>
                    Watch again
                  </button>
                  <a
                    className={nextConcept ? 'btn' : 'btn btn-accent'}
                    href="#recall"
                    onClick={() => {
                      if (focus) toggleFocus();
                    }}
                  >
                    {completeLabel}
                  </a>
                  {nextConcept && (
                    <a className="btn btn-accent" href={nextConcept.href}>
                      Next: {nextConcept.title} ▸
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="caption-panel" aria-live="polite">
          <p className="caption">{currentStep ? renderCaption(cp ? steps[cp.step - 1]?.caption ?? '' : currentStep.caption) : ' '}</p>
          <div className="row caption-meta">
            <span>
              Step {safeStep + 1} of {steps.length || '·'}
            </span>
            {chapterNotes.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={() => setNotesOpen((o) => !o)} aria-expanded={notesOpen} style={{ minHeight: 26, padding: '0 8px' }}>
                <IconNotes width={14} height={14} /> Notes
              </button>
            )}
          </div>
          {notesOpen && chapterNotes.length > 0 && (
            <div className="notes-panel">
              {currentStep?.notes ? <p style={{ margin: 0 }}>{renderCaption(currentStep.notes)}</p> : <p style={{ margin: 0 }}>Notes for this chapter: {chapterNotes.map((s) => s.notes).join(' · ')}</p>}
            </div>
          )}
        </div>
      </div>

      <div className="controls">
        <motion.div
          className="scrub"
          ref={trackRef}
          style={{ ['--p' as string]: fracVar } as unknown as CSSProperties}
          role="slider"
          aria-label={totalChapters > 1 ? 'Chapter progress' : 'Lesson progress'}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={safeStep + 1}
          aria-valuetext={`Step ${safeStep + 1} of ${steps.length}`}
          tabIndex={0}
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            scrubTo(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && scrubTo(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <div className="scrub-track">
            <div className="scrub-fill" style={{ transform: 'scaleX(var(--p))' }} />
            {durations.map((_, i) => {
              if (i === 0) return null;
              const left = (durations.slice(0, i).reduce((a, b) => a + b, 0) / (chapterTotal || 1)) * 100;
              return <span key={i} className="scrub-tick" data-checkpoint={!!steps[i]?.checkpoint} style={{ left: `${left}%` }} />;
            })}
          </div>
          <div className="scrub-thumb" style={{ left: 'calc(var(--p) * 100%)' }} />
        </motion.div>
        <div className="controls-row">
          <button className="btn btn-icon" onClick={back} aria-label="Previous step (←)" title="Previous step (←)">
            <IconPrev />
          </button>
          <button className="btn btn-icon play-btn" onClick={togglePlay} aria-label={playing ? 'Pause (Space)' : 'Play (Space)'} title="Play / pause (Space)">
            {playing ? <IconPause /> : <IconPlay />}
          </button>
          <button className="btn btn-icon" onClick={() => !cp && advance(false)} aria-label="Next step (→)" title="Next step (→)">
            <IconNext />
          </button>
          <button className="btn btn-icon" onClick={restartChapter} aria-label={totalChapters > 1 ? 'Restart chapter (R)' : 'Restart (R)'} title={totalChapters > 1 ? 'Restart chapter (R)' : 'Restart (R)'}>
            <IconRestart />
          </button>
          <span className="time">
            {timeText} / {fmt(chapterTotal)}
          </span>
          <span className="spacer" />
          <button
            className="btn btn-sm btn-ghost speed-btn"
            onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s as (typeof SPEEDS)[number]) + 1) % SPEEDS.length] ?? 1)}
            aria-label={`Playback speed ${speed}×`}
            title="Speed (< >)"
          >
            {speed}×
          </button>
        </div>
        {totalChapters > 1 && (
          <div className="controls-row" style={{ justifyContent: 'space-between' }}>
            <button className="btn btn-sm btn-ghost" disabled={chapterIdx === 0} onClick={() => goTo(chapterIdx - 1, 0, { keepPlaying: playing })}>
              ◂ Previous chapter
            </button>
            <button className="btn btn-sm" disabled={chapterIdx + 1 >= totalChapters} onClick={() => goTo(chapterIdx + 1, 0, { keepPlaying: playing })}>
              Next chapter ▸
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** A frozen clock used for rendering a chapter step outside the player (gallery, thumbnails). */
export const stillClock = (step: number): ClockState => ({ step, progress: motionValue(1), speed: 1, reduced: true });
