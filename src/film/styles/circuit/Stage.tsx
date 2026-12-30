'use client';
import { useLayoutEffect, useRef } from 'react';
import type { StageProps } from '../../types';
import { INTRO_CHAPTERS } from '../../intro-script';
import { buildBoard, drawFrame, type Board } from './board';
import { Kit } from './kit';

/** One canvas, redrawn from scratch for every `t`. Nothing carries over between frames except the static board artwork. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const board = useRef<Board | null>(null);

  useLayoutEffect(() => {
    const cv = ref.current;
    const c = cv?.getContext('2d', { alpha: false });
    if (!cv || !c || width < 1 || height < 1) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(width * dpr);
    const h = Math.round(height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    board.current ??= buildBoard();
    c.setTransform(w / 1280, 0, 0, h / 720, 0, 0);
    drawFrame(new Kit(c, reducedMotion ? 0 : t, w / 1280), board.current, t, reducedMotion);
  }, [t, width, height, reducedMotion]);

  const chapter = [...INTRO_CHAPTERS].reverse().find((x) => x.at <= t)?.label ?? '';
  return <canvas ref={ref} role="img" aria-label={`Animated circuit board: ${chapter}`} style={{ display: 'block', width, height }} />;
}
