'use client';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Film, FilmNote } from './types';
import './film.css';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const NoteCard = memo(function NoteCard({ n, i, state, seek, reg }: { n: FilmNote; i: number; state: 'active' | 'future' | 'past'; seek: (v: number) => void; reg: (i: number, el: HTMLElement | null) => void }) {
  return (
    <article ref={(el) => reg(i, el)} className={`film-note${state === 'active' ? ' is-active' : ''}${state === 'future' ? ' is-future' : ''}`} onClick={() => seek(n.at)}>
      <button className="film-note-time" onClick={(e) => { e.stopPropagation(); seek(n.at); }}>{fmt(n.at)}</button>
      <h3>{n.title}</h3>
      {n.body.map((p, j) => <p key={j}>{p}</p>)}
      {n.realWorld && <p className="film-real"><b>In real life</b> {n.realWorld}</p>}
    </article>
  );
});

const SPEEDS = [0.5, 1, 1.5, 2];

/** Video-like player: stage on the left, a tutorial-blog notes panel on the right that follows the film and can be clicked to seek. `?t=45` opens paused at 45 s (handy for screenshots). */
export function FilmPlayer({ film }: { film: Film }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [size, setSize] = useState({ w: 960, h: 540 });
  const [reduced, setReduced] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const noteRefs = useRef<(HTMLElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const seek = useCallback((v: number) => {
    const c = Math.max(0, Math.min(film.duration, v));
    tRef.current = c;
    setT(c);
  }, [film.duration]);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const q = new URLSearchParams(window.location.search);
    // `?seg=<chapter id>&t=12` counts from that chapter's start (chapters of the full film carry an id)
    const part = q.get('seg');
    const from = film.chapters.find((c: { at: number; id?: string }) => part !== null && c.id === part)?.at ?? 0;
    const start = from + Number(q.get('t'));
    if (Number.isFinite(start) && start > 0) seek(start);
  }, [seek, film.chapters]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setSize({ w, h: Math.round((w * 9) / 16) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const next = tRef.current + dt * speed;
      if (next >= film.duration) {
        tRef.current = film.duration;
        setT(film.duration);
        setPlaying(false);
        return;
      }
      tRef.current = next;
      setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, film.duration]);

  const activeNote = useMemo(() => {
    let a = 0;
    film.notes.forEach((n, i) => { if (n.at <= t + 0.001) a = i; });
    return a;
  }, [film.notes, t]);

  useEffect(() => {
    const el = noteRefs.current[activeNote];
    const panel = panelRef.current;
    if (el && panel) panel.scrollTo({ top: el.offsetTop - panel.offsetTop - 12, behavior: reduced ? 'auto' : 'smooth' });
  }, [activeNote, reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' && (e.target as HTMLInputElement).type !== 'range') return;
      if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p); }
      else if (e.key === 'ArrowRight') seek(tRef.current + 5);
      else if (e.key === 'ArrowLeft') seek(tRef.current - 5);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [seek]);

  const reg = useCallback((i: number, el: HTMLElement | null) => { noteRefs.current[i] = el; }, []);
  const Stage = film.Stage;
  const chap = [...film.chapters].reverse().find((c) => c.at <= t) ?? film.chapters[0];

  return (
    <div className="film">
      <div className="film-main">
        <div className="film-stage-wrap" ref={boxRef}>
          <div className="film-stage" style={{ width: size.w, height: size.h }} onClick={() => setPlaying((p) => !p)}>
            <Stage t={t} playing={playing} width={size.w} height={size.h} reducedMotion={reduced} />
            {!playing && t < film.duration && (
              <button className={`film-bigplay${t > 0.5 ? ' is-corner' : ''}`} aria-label="Play" onClick={(e) => { e.stopPropagation(); setPlaying(true); }}>▶</button>
            )}
            {t >= film.duration && (
              <button className="film-bigplay" aria-label="Replay" onClick={(e) => { e.stopPropagation(); seek(0); setPlaying(true); }}>↺</button>
            )}
          </div>
        </div>
        <div className="film-controls">
          <button className="film-btn" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>{playing ? '❚❚' : '▶'}</button>
          <span className="film-time">{fmt(t)} / {fmt(film.duration)}</span>
          <div className="film-scrub">
            <input type="range" min={0} max={film.duration} step={0.1} value={t} aria-label="Seek" onChange={(e) => seek(Number(e.target.value))} />
            {film.chapters.map((c) => (
              <i key={c.at} className="film-tick" style={{ left: `${(c.at / film.duration) * 100}%` }} title={c.label} />
            ))}
          </div>
          <button className="film-btn film-speed" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1)} aria-label="Playback speed">{speed}×</button>
        </div>
        <p className="film-chapter">{chap?.label}</p>
      </div>
      <aside className="film-notes" ref={panelRef} aria-label="Notes">
        {film.notes.map((n, i) => (
          <NoteCard key={n.at} n={n} i={i} state={i === activeNote ? 'active' : i > activeNote ? 'future' : 'past'} seek={seek} reg={reg} />
        ))}
      </aside>
    </div>
  );
}
