/** Concepts: a fan of glassy plates, one per domain. The one you point at slides forward and lights up. */
import { quad, roundedRect, solid } from '../geometry';
import { approach, axisAngle, mixRGB, qmul, smooth, type SceneFactory } from '../kit';

export const plates: SceneFactory = (r) => {
  const N = 10;
  const slab = solid(roundedRect(1.25, 1.62, 0.17, 7), [[0.035, 0.045], [0, 0.012], [0, -0.03], [0.03, -0.045]]);
  const slabs = Array.from({ length: N }, () => r.batch(slab, 1));
  const inlay = r.batch(solid(roundedRect(1, 1, 0.45, 5), [[0.05, 0.5], [0, 0.1], [0, -0.5]]), N * 4);
  const shade = r.batch(quad(), N);
  const lift = new Float32Array(N);
  let active: number | null = null;
  return {
    event(e) {
      if (e.type === 'plate') active = e.index === null ? null : ((e.index % N) + N) % N;
    },
    busy: () => lift.some((l, i) => Math.abs(l - (i === active ? 1 : 0)) > 0.01),
    shot({ t, enter, frame }) {
      const px = Math.min(frame.hw / 1.75, frame.hh / 1.12);
      return {
        camera: { cx: frame.cx, cy: frame.cy, px, dist: 7, pitch: 0.26, yaw: 0.62 + Math.sin(t * 0.17) * 0.09, fog: [7.2, 11] },
        point: { pos: [1.7 + Math.sin(t * 0.3) * 0.9, 0.9, 1.5], power: 0.75 * enter, fall: 0.8 },
        glow: { radius: px * 1.9, power: 0.09 * enter },
      };
    },
    draw({ t, dt, enter, frame, pal }) {
      // A wide slot (desktop) opens the fan further.
      const open = Math.min(1.9, Math.max(1, frame.hw / frame.hh / 1.25));
      // Resting state: a gentle wave of attention passes through the fan.
      const glance = ((t * 0.55) % (N + 7)) - 2;
      shade.reset();
      inlay.reset();
      for (let i = N - 1; i >= 0; i--) {
        lift[i] = approach(lift[i]!, i === active ? 1 : 0, 7, dt);
        const e = smooth(enter * 1.7 - (i / N) * 0.7), k = i - (N - 1) / 2;
        const w = active === null ? Math.exp(-Math.pow(glance - i, 2) * 0.9) * 0.4 : 0;
        const up = lift[i]! + w;
        const x = k * 0.2 * open * e, z = -k * 0.46 * e, y = -0.04 + Math.sin(t * 0.45 + i * 0.6) * 0.022 + up * 0.3 - Math.abs(k) * 0.012 - (1 - e) * 0.5;
        const q = qmul(axisAngle(0, 0, 1, -k * 0.052 * e), axisAngle(0, 1, 0, 0.1 - k * 0.018));
        const b = slabs[i]!;
        b.reset().put(x, y, z, 1, 1, 1, q, mixRGB(pal.deep, pal.body, 0.05 + 0.4 * (1 - i / N) + up * 0.35), lift[i]! * 0.12, 0.85);
        r.draw(b, { alpha: Math.min(1, 0.84 + up * 0.25) });
        // Engraved "text": a title bar and two lines, enough to read as a page of knowledge.
        const row = (dx: number, dy: number, w2: number, h2: number, emit: number) => {
          const c = Math.cos(-k * 0.052 * e), s = Math.sin(-k * 0.052 * e);
          inlay.put(x + dx * c - dy * s, y + dx * s + dy * c, z + 0.055, w2, h2, 0.02, q, pal.light ? pal.deep : pal.body, emit, 0.4);
        };
        inlay.reset();
        row(-0.34, 0.52, 0.27, 0.085, Math.min(1, 0.35 + up * 1.4));
        row(-0.08, 0.26, 0.8, 0.045, 0);
        row(-0.17, 0.13, 0.62, 0.045, 0);
        r.draw(inlay);
      }
      if (pal.light) {
        for (let i = 0; i < N; i++) {
          const k = i - (N - 1) / 2;
          shade.put(k * 0.2 * open + 0.1, -0.98, -k * 0.46, 0.85, 0.16, 1, [0, 0, 0, 1], pal.shadow, 0.1);
        }
        r.draw(shade, { shadow: true });
      }
    },
  };
};
