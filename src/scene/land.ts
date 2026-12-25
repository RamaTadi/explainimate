/** Pieces the landscape scenes share, so every page has the same air as the Today sunrise. */
import { box } from './geometry';
import type { Batch, Renderer, RGB } from './gl';
import { faceTo, mixRGB, type Camera, type Frame, type Palette } from './kit';

type P3 = readonly [number, number, number];

/** The Today camera: the world is about 9.2 units wide across the header, x = 1 to 3.4 is the open space right of the title. */
export function headerCamera(f: Frame, t: number, o: { pitch?: number; yaw?: number; drop?: number; fog?: [number, number] } = {}): Camera {
  const px = Math.max(f.hh / 1.25, f.hw / 4.6);
  return { cx: f.cx, cy: f.cy + px * (o.drop ?? 0.42), px, dist: 9, pitch: o.pitch ?? 0.1, yaw: (o.yaw ?? 0) + Math.sin(t * 0.06) * 0.05, fog: o.fog ?? [6.5, 17.5] };
}

/** Land colour from near (0) to far (1): far land melts into the page. */
export const landTone = (pal: Palette, far: number): RGB =>
  mixRGB(pal.light ? pal.deep : pal.canvas, pal.light ? pal.body : pal.deep, pal.light ? 0.15 + far * 0.7 : 0.45 + far * 0.75);

/** A batch for `line()`: a unit bar along z. */
export const bars = (r: Renderer, max: number): Batch => r.batch(box(), max);

/** A thin straight bar from a to b. `emit` 0..1 turns it from land colour to the accent. */
export function line(b: Batch, p: P3, q: P3, width: number, c: RGB, emit = 0): void {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || 1e-4;
  b.put((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, width, width, l, faceTo(dx / l, dy / l, dz / l), c, emit, 0.1);
}
/** The point a share s (0..1) along a polyline with evenly spaced points. */
export function along(path: readonly P3[], s: number): [number, number, number] {
  const u = Math.min(0.99999, Math.max(0, s)) * (path.length - 1), i = Math.floor(u), k = u - i, a = path[i]!, b = path[i + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
