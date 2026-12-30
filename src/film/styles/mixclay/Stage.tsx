'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { INTRO_NOTES } from '../../intro-script';
import { C } from './ease';
import { threadFade, threadFrom, threadOn } from './Monitor';
import { Overlay } from './Overlay';
import type { World } from './world';

/** 3D canvas, a thread from the running code line to the block it moves, and the paper-and-monitor layer. One frame per change of t or size. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGGElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [failed, setFailed] = useState(false);
  const label = useMemo(() => INTRO_NOTES.filter((n) => n.at <= t).pop()?.title ?? '', [t]);

  useEffect(() => {
    let dead = false;
    let w: World | null = null;
    // a fresh canvas per mount: a disposed WebGL context cannot be reused
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.current?.appendChild(canvas);
    import('./world').then((m) => {
      if (dead) return;
      w = new m.World(canvas);
      setWorld(w);
    }).catch(() => { if (!dead) setFailed(true); });
    return () => {
      dead = true;
      w?.dispose();
      canvas.remove();
      setWorld(null);
    };
  }, []);

  useLayoutEffect(() => { world?.resize(width, height); }, [world, width, height]);
  useLayoutEffect(() => {
    const spot = world?.render(t, reducedMotion) ?? null;
    const g = thread.current;
    if (!g) return;
    const from = width < 620 ? null : threadFrom(t);
    const p = threadOn(t);
    g.style.opacity = spot && from && p > 0 ? String(threadFade(t)) : '0';
    if (!spot || !from) return;
    const x = spot.x * 1280, y = spot.y * 720;
    const reach = Math.max(60, (x - from.x) * 0.45);
    const d = `M${from.x} ${from.y} C${from.x + reach} ${from.y} ${x - reach} ${y - 30} ${x} ${y}`;
    const [halo, line] = g.querySelectorAll('path');
    halo?.setAttribute('d', d);
    line?.setAttribute('d', d);
    halo?.setAttribute('stroke-dashoffset', String(1 - p));
    const end = g.querySelector('circle');
    end?.setAttribute('cx', String(x));
    end?.setAttribute('cy', String(y));
    end?.setAttribute('r', String(p > 0.9 ? 9 : 0));
    line?.setAttribute('opacity', p > 0.9 ? '1' : '0');
  }, [world, t, width, height, reducedMotion]);

  return (
    <div role="img" aria-label={`Clay animation: ${label}`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.air }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <svg viewBox="0 0 1280 720" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden>
        <g ref={thread} fill="none" strokeLinecap="round" style={{ opacity: 0 }}>
          <path stroke={C.ink} strokeWidth={7} pathLength={1} strokeDasharray="1 1" />
          <path stroke={C.ochre} strokeWidth={3} strokeDasharray="9 8" />
          <circle fill={C.ochre} stroke={C.ink} strokeWidth={4} />
        </g>
      </svg>
      <Overlay t={t} width={width} height={height} reducedMotion={reducedMotion} />
      {failed && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0, padding: 24, color: C.ink, textAlign: 'center' }}>This style needs 3D graphics (WebGL), which this browser has switched off.</p>}
    </div>
  );
}
