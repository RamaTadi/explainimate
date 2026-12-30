'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import type { StageProps } from '../../types';
import { INTRO_NOTES } from '../../intro-script';
import { C, ease, H, Pen, rnd, seg, W } from './pen';
import { SCENES } from './scenes';

/** Page turns run from TURN_IN seconds before a chapter starts to TURN_OUT seconds after it. */
const TURN_IN = 0.95;
const TURN_OUT = 0.15;

/** Cream dot-grid paper with generated grain, rendered once per size. */
function makePaper(w: number, h: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!;
  const bg = g.createRadialGradient(w * 0.45, h * 0.4, h * 0.2, w * 0.5, h * 0.5, w * 0.68);
  bg.addColorStop(0, '#fffaf0'); bg.addColorStop(0.7, C.paper); bg.addColorStop(1, '#f1e6cd');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 200;
  const tg = tile.getContext('2d')!, im = tg.createImageData(200, 200);
  for (let i = 0; i < 40000; i++) { const v = rnd(i * 0.731); im.data[i * 4] = 110; im.data[i * 4 + 1] = 84; im.data[i * 4 + 2] = 40; im.data[i * 4 + 3] = v > 0.5 ? (v - 0.5) * 36 : 0; }
  tg.putImageData(im, 0, 0);
  g.fillStyle = g.createPattern(tile, 'repeat')!; g.fillRect(0, 0, w, h);
  g.setTransform(w / W, 0, 0, h / H, 0, 0);
  g.lineCap = 'round';
  for (let i = 0; i < 170; i++) {
    const x = rnd(i + 0.3) * W, y = rnd(i + 900.1) * H, a = rnd(i + 77.7) * 6.28, l = 5 + rnd(i + 5.5) * 14;
    g.strokeStyle = `rgba(130,100,50,${0.05 + rnd(i + 12.2) * 0.07})`; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.7, y + Math.sin(a + 0.7) * l * 1.7); g.stroke();
  }
  g.fillStyle = 'rgba(140,118,78,0.24)';
  for (let x = 90; x < W; x += 34) for (let y = 25; y < H; y += 34) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); }
  return cv;
}

/** Wire binding down the left edge; drawn above the pages so they turn underneath it. */
function drawSpiral(g: CanvasRenderingContext2D) {
  const sh = g.createLinearGradient(0, 0, 66, 0);
  sh.addColorStop(0, 'rgba(90,66,30,0.20)'); sh.addColorStop(1, 'rgba(90,66,30,0)');
  g.fillStyle = sh; g.fillRect(0, 0, 66, H);
  g.lineCap = 'round';
  for (let y = 30; y < H; y += 44) {
    g.fillStyle = '#5b5146'; g.beginPath(); g.ellipse(42, y, 7, 8, 0, 0, 7); g.fill();
    g.strokeStyle = '#4b4a55'; g.lineWidth = 6.5; g.beginPath(); g.moveTo(-6, y - 9); g.bezierCurveTo(16, y - 20, 40, y - 14, 42, y); g.stroke();
    g.strokeStyle = '#b9bac6'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, y - 11); g.bezierCurveTo(16, y - 22, 36, y - 16, 40, y - 5); g.stroke();
  }
}

function drawFrame(g: CanvasRenderingContext2D, paper: HTMLCanvasElement, t: number, calm: boolean) {
  const scale = g.canvas.width / W;
  g.setTransform(scale, 0, 0, g.canvas.height / H, 0, 0);
  g.globalAlpha = 1;
  const pen = new Pen(g, calm ? 0 : Math.floor(t * 5) % 4, calm);
  const page = (i: number) => {
    const s = SCENES[i]!;
    g.drawImage(paper, 0, 0, W, H);
    pen.base = g.getTransform();
    s.draw(pen, t - s.at);
    pen.drawTips();
  };
  let cur = 0;
  SCENES.forEach((s, i) => { if (t >= s.at + TURN_OUT) cur = i; });
  const nxt = SCENES[cur + 1];
  const q = nxt ? seg(t, nxt.at - TURN_IN, nxt.at + TURN_OUT) : 0;
  if (!q) page(cur);
  else if (calm) { page(cur); g.save(); g.globalAlpha = q; page(cur + 1); g.restore(); }
  else {
    page(cur + 1);
    // f = fold line; the page right of it has been lifted and curls back over the part still lying flat
    const f = W + 130 - ease(q) * (W + 420), top = f + 70, bot = f - 90;
    const curl = Math.min(230, (W + 130 - f) * 0.42);
    const sh = g.createLinearGradient(f, 0, f + 150, 0);
    sh.addColorStop(0, 'rgba(70,50,20,0.34)'); sh.addColorStop(1, 'rgba(70,50,20,0)');
    g.fillStyle = sh; g.beginPath(); g.moveTo(top, 0); g.lineTo(top + 170, 0); g.lineTo(bot + 170, H); g.lineTo(bot, H); g.fill();
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(top, 0); g.lineTo(bot, H); g.lineTo(0, H); g.clip();
    page(cur);
    const s2 = g.createLinearGradient(f - curl - 90, 0, f - curl + 10, 0);
    s2.addColorStop(0, 'rgba(70,50,20,0)'); s2.addColorStop(1, 'rgba(70,50,20,0.26)');
    g.fillStyle = s2; g.fillRect(f - curl - 200, 0, curl + 280, H);
    g.restore();
    const back = g.createLinearGradient(f - curl, 0, f + 10, 0);
    back.addColorStop(0, '#fffaf0'); back.addColorStop(0.45, '#f3e8d0'); back.addColorStop(0.8, '#d9c9a6'); back.addColorStop(1, '#efe2c6');
    g.fillStyle = back; g.beginPath(); g.moveTo(top, 0); g.lineTo(top - curl * 0.86, 0);
    g.quadraticCurveTo(f - curl * 1.12, H * 0.5, bot - curl, H); g.lineTo(bot, H); g.closePath(); g.fill();
  }
  drawSpiral(g);
}

export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paper = useRef<{ key: string; cv: HTMLCanvasElement } | null>(null);
  const label = useMemo(() => INTRO_NOTES.filter((n) => n.at <= t).pop()?.title ?? '', [t]);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d');
    if (!g) return;
    const key = `${w}x${h}`;
    if (paper.current?.key !== key) paper.current = { key, cv: makePaper(w, h) };
    drawFrame(g, paper.current.cv, t, reducedMotion);
  }, [t, width, height, reducedMotion]);

  return <canvas ref={ref} role="img" aria-label={`Hand-drawn animation: ${label}`} style={{ display: 'block', width, height, background: C.paper }} />;
}
