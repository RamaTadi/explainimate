'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { dockH, dockUp } from './dock';
import { captionAt, drawOverlay, makeDust } from './overlay';
import type { World } from './world';

const NIGHT = '#121425';
const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' } as const;

/** The 3D world in the upper part, with chalk lettering and the code dock on a 2D canvas above it. Draws once per change of t; nothing runs while paused. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const dust = useRef<HTMLCanvasElement | null>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [failed, setFailed] = useState(false);
  const small = width < 620;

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
    world?.render(t, reducedMotion, (dockH(small) / 720) * dockUp(t));
    const cv = ink.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d');
    if (!g) return;
    dust.current ??= makeDust();
    drawOverlay(g, dust.current, t, small, reducedMotion, world ? (s, p, c) => world.project(s, p, c) : null);
  }, [world, t, width, height, small, reducedMotion]);

  const label = useMemo(() => captionAt(t), [t]);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: NIGHT }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 38%, transparent 48%, rgba(8,9,20,0.5) 100%)' }} />
      {failed && <p style={{ position: 'absolute', inset: '30% 0 auto', margin: 0, padding: 24, color: '#c2bdae', textAlign: 'center' }}>The 3D part of this style needs WebGL, which this browser has switched off.</p>}
      <canvas ref={ink} role="img" aria-label={label} style={fill} />
    </div>
  );
}
