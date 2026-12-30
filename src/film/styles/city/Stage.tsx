'use client';
import { useEffect, useMemo, useRef } from 'react';
import type { StageProps } from '../../types';
import { H, W } from './draw';
import { buildBackdrop } from './backdrop';
import { renderFilm } from './scenes';

/** Canvas 2D stage. Every frame is drawn from `t` alone, so seeking and pausing need no extra state. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const scale = (width / W) * dpr;
  // Skyline tiles are painted once per size bucket, then only slid sideways.
  const tileScale = Math.max(0.5, Math.min(1.5, Math.ceil(scale * 4) / 4));
  const backdrop = useMemo(() => (typeof document === 'undefined' ? null : buildBackdrop(tileScale)), [tileScale]);

  useEffect(() => {
    const cv = ref.current;
    const c = cv?.getContext('2d');
    if (!cv || !c || !backdrop) return;
    const pw = Math.max(1, Math.round(width * dpr));
    const ph = Math.max(1, Math.round(height * dpr));
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw;
      cv.height = ph;
    }
    c.setTransform(pw / W, 0, 0, ph / H, 0, 0);
    renderFilm(c, t, backdrop, reducedMotion);
  }, [t, width, height, dpr, backdrop, reducedMotion]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Animated night city that explains data structures; the notes panel tells the same story in text"
      style={{ display: 'block', width: '100%', height: '100%', background: '#0d0e26' }}
    />
  );
}
