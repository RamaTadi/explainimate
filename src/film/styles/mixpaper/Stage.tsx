'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { INTRO_NOTES } from '../../intro-script';
import { drawOverlay, frameAt, isSmall, makePaper, type Paper } from './overlay';
import type { World } from './world';

/** 3D paper world with a flat ink layer (titles, notes, code notepad) above it. One frame is drawn whenever t or the size changes; nothing runs while paused. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const paper = useRef<Paper | null>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [failed, setFailed] = useState(false);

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
    const small = isSmall(width);
    const spot = world?.render(t, reducedMotion, frameAt(t, small)) ?? null;
    const cv = flat.current, g = cv?.getContext('2d');
    if (!cv || !g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (paper.current?.key !== `${w}x${h}`) paper.current = makePaper(w, h);
    drawOverlay(g, paper.current, t, reducedMotion, small, spot);
  }, [world, t, width, height, reducedMotion]);

  const label = [...INTRO_NOTES].reverse().find((n) => n.at <= t)?.title ?? '';
  return (
    <div role="img" aria-label={`Animation: ${label}`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fbf1dc' }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <canvas ref={flat} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      {failed && <p style={{ position: 'absolute', left: '8%', top: '40%', width: '46%', margin: 0, color: '#6d6657', textAlign: 'center' }}>The 3D blocks need WebGL, which this browser has switched off.</p>}
    </div>
  );
}
