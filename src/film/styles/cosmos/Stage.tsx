'use client';
import { useEffect, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { Overlay } from './Overlay';
import type { Cosmos } from './scene';

/** three.js scene (loaded on demand) under a crisp HTML text layer. The picture depends only on t; the ambient loop just adds star twinkle while paused. */
export function Stage({ t, playing, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const cosmos = useRef<Cosmos | null>(null);
  const time = useRef(t); time.current = t;
  const size = useRef({ width, height }); size.current = { width, height };
  const [state, setState] = useState<'loading' | 'ready' | 'none'>('loading');
  const compact = width < 620;

  useEffect(() => {
    let dead = false; const box = host.current;
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    import('./scene').then(({ createCosmos }) => {
      if (dead || !box) return;
      const c = createCosmos(canvas, reducedMotion); cosmos.current = c;
      const { width: w, height: h } = size.current; c.resize(w, h, w < 620); c.render(time.current, 0); box.appendChild(canvas); setState('ready');
    }).catch(() => { if (!dead) setState('none'); });
    return () => { dead = true; cosmos.current?.dispose(); cosmos.current = null; canvas.remove(); };
  }, [reducedMotion]);

  useEffect(() => { const c = cosmos.current; if (!c || state !== 'ready') return; c.resize(width, height, compact); c.render(time.current, 0); }, [width, height, compact, state]);
  useEffect(() => { if (state === 'ready') cosmos.current?.render(t, 0); }, [t, state]);

  // Paused: a slow star twinkle at ~15 fps. Stops when hidden, off screen, or if the device is too slow for it.
  useEffect(() => {
    if (playing || reducedMotion || state !== 'ready') return;
    let raf = 0, last = 0, start = 0, visible = true, slow = 0; const box = host.current;
    const io = new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; }); if (box) io.observe(box);
    const tick = (now: number) => {
      if (!start) start = now;
      if (visible && !document.hidden && now - last > 66) { last = now; const a = performance.now(); cosmos.current?.render(time.current, (now - start) / 1000); if (performance.now() - a > 30 && ++slow > 3) return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [playing, reducedMotion, state]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(ellipse at 60% 35%, #1b1c4d 0%, #0a0d26 45%, #050716 100%)' }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <Overlay t={t} scale={width / 1280} compact={compact} />
    </div>
  );
}
