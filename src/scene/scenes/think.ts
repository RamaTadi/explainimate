/** Think: a path over quiet ground that forks into three ways, and one light that picks a way. */
import { cone, sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { along, bars, headerCamera, line } from '../land';

type P3 = [number, number, number];
const PITCH = 0.2, GROUND = -0.56;
/** World x of header x at depth z, so the path can be drawn as it is seen. */
const wx = (x: number, z: number) => x * (1 - z / 9);
const ground = (x: number, z: number) => {
  const away = smooth((Math.abs(x - 1.9) - 2) / 3) + smooth((-z - 6) / 2.5);
  return GROUND + 0.035 * Math.sin(x * 1.7 + z * 0.9) + 0.025 * Math.sin(x * 0.8 - z * 1.9 + 2) + away * (0.16 + 0.12 * Math.sin(x * 1.3 + z * 0.7));
};

/** Ways as (header x, depth). The first leads to the fork, the others leave it. */
const WAYS: [number, number][][] = [
  [[-0.35, 1.6], [0.3, 0.4], [1.2, -0.6], [1.4, -1.9]],
  [[1.4, -1.9], [0.95, -2.9], [1.3, -4], [0.85, -5.4], [1.15, -7.6]],
  [[1.4, -1.9], [2.05, -2.8], [1.95, -4.2], [2.55, -5.6], [2.35, -7.6]],
  [[1.4, -1.9], [2.35, -2.1], [3.15, -2.9], [3.35, -4.2], [4.4, -5.6]],
];
const SAMPLES = 90;

/** A smooth curve through the points (Catmull-Rom), lying on the ground. */
function curve(way: [number, number][]): P3[] {
  const p = way.map(([x, z]) => [wx(x, z), z] as const);
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const u = Math.min(0.99999, i / SAMPLES) * (p.length - 1), k = Math.floor(u), s = u - k;
    const a = p[Math.max(0, k - 1)]!, b = p[k]!, c = p[k + 1]!, d = p[Math.min(p.length - 1, k + 2)]!;
    const at = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s);
    const x = at(0), z = at(1);
    return [x, ground(x, z) + 0.016, z];
  });
}
/** Unit direction across a way at point i. */
function side(path: P3[], i: number): [number, number] {
  const a = path[Math.max(0, i - 1)]!, b = path[Math.min(path.length - 1, i + 1)]!;
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
}
/** All ways as flat ribbons in one mesh, the far ends running to a point. */
function ribbons(paths: P3[][]): Geo {
  const v: number[] = [], ix: number[] = [];
  paths.forEach((path, n) => {
    const first = v.length / 6;
    path.forEach(([x, y, z], i) => {
      const [sx, sz] = side(path, i), w = n ? 0.09 * (1 - 0.55 * (i / SAMPLES) ** 2) : 0.115 - 0.025 * (i / SAMPLES);
      for (const e of [-1, 1]) v.push(x + sx * w * e, y + n * 0.0012, z + sz * w * e, 0, 1, 0);
      const k = first + i * 2;
      if (i < SAMPLES) ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    });
  });
  return { verts: new Float32Array(v), index: new Uint16Array(ix) };
}

export const think: SceneFactory = (r) => {
  const paths = WAYS.map(curve);
  const land = r.batch(terrain(18, 11, 170, 120, (x, z) => ground(x, z - 3.5)), 1);
  const trail = r.batch(ribbons(paths), 1);
  const far = [0, 1].map((k) =>
    r.batch(
      terrain(24, 1.8, 200, 10, (x, z) => (0.26 + 0.15 * Math.sin(x * 0.7 + k * 2.6 + 1) + 0.08 * Math.sin(x * 1.7 + k * 4)) * Math.max(0, 1 - (z / 0.9) ** 2)),
      1,
    ),
  );
  const trees = r.batch(cone(11), 120), posts = bars(r, 40), sparks = bars(r, 20), lamps = r.batch(sphere(10, 8), 32);

  const rnd = seeded(7);
  // Fir trees stand in small groves beside the ways, never on them.
  const groves: [number, number, number][] = [[-4.3, -5.4, 4], [-1.3, -6.6, 4], [0.1, -4.3, 3], [3.35, -1.6, 3], [4.15, -3.5, 5], [3.3, -6.4, 5], [1.75, -7.4, 3], [5, -1.5, 3]];
  const firs = groves.flatMap(([x, z, n]) =>
    Array.from({ length: n }, () => {
      const tz = z + (rnd() - 0.5) * 0.9, tx = wx(x, z) + (rnd() - 0.5) * 0.95;
      return { x: tx, z: tz, h: 0.32 + rnd() * 0.34 };
    }),
  );
  /** Lantern posts: way, share of the way, side of the path. */
  const POSTS: [number, number, number][] = [[0, 0.56, -1], [0, 0.8, 1], [1, 0.06, -1], [1, 0.3, 1], [1, 0.6, -1], [2, 0.22, -1], [2, 0.48, 1], [2, 0.76, -1], [3, 0.2, 1], [3, 0.46, -1], [3, 0.74, 1]];
  /** The order in which the lamps light up. */
  const ORDER = [1, 8, 2, 6, 0, 3, 9, 5, 10, 4, 7];

  // The walk: time against distance, slowing to a near stop at the fork.
  const length = (p: P3[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i]![0], q[2] - p[i]![2]), 0);
  const stem = length(paths[0]!), STEP = 0.05;
  const walks = [1, 2, 3].map((n) => {
    const total = stem + length(paths[n]!) * 0.92, times = [0];
    for (let d = STEP; d <= total; d += STEP) times.push(times[times.length - 1]! + STEP / (0.36 - 0.28 * Math.exp(-(((d - stem) / 0.25) ** 2))));
    return { n, times, total: times[times.length - 1]! };
  });
  const START = 3.6;
  /** Which way this round takes, and how far along (0..1 of stem or branch). */
  function walk(t: number) {
    let u = t + START, round = 0;
    let w = walks[1]!;
    while (u >= w.total) {
      u -= w.total;
      w = walks[[1, 2, 0][++round % 3]!]!;
    }
    let lo = 0;
    while (lo < w.times.length - 2 && w.times[lo + 1]! < u) lo++;
    const d = (lo + (u - w.times[lo]!) / (w.times[lo + 1]! - w.times[lo]!)) * STEP;
    return { n: w.n, d, fade: smooth(u / 1.2) * smooth((w.total - u) / 2) };
  }
  const spot = (n: number, d: number) => (d < stem ? along(paths[0]!, d / stem) : along(paths[n]!, (d - stem) / length(paths[n]!)));

  let goal = 0, lit = 0;
  const layout = (hw: number) => (hw < 260 ? { dx: -0.12, fit: 0.72 } : { dx: 0, fit: 1 });

  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      const camera = headerCamera(frame, t, { pitch: PITCH, fog: [9, 20] });
      camera.yaw *= 0.3;
      const w = walk(t), p = spot(w.n, w.d), l = layout(frame.hw);
      return {
        camera,
        point: { pos: [p[0] * l.fit + l.dx, p[1] + 0.12, p[2]], power: 0.7 * w.fade * enter, fall: 2 },
        glow: { radius: camera.px * 0.42, power: 0.18 * w.fade * enter },
        floor: 0,
      };
    },
    draw({ t, enter, frame, pal }) {
      const { dx, fit } = layout(frame.hw), X = (x: number) => x * fit + dx;
      const soil = pal.light ? mixRGB(pal.deep, pal.body, 0.3) : mixRGB(pal.canvas, pal.deep, 0.6);
      far.forEach((b, k) => {
        b.reset().put(k ? -1 : 1, GROUND - 0.05, k ? -10.6 : -9, 1, 0.7 + 0.3 * enter + k * 0.5, 1, NOROT, pal.light ? mixRGB(pal.deep, pal.shadow, 0.12 - k * 0.1) : mixRGB(pal.canvas, pal.deep, 0.8 - k * 0.2), 0, 0.1);
        r.draw(b);
      });
      land.reset().put(dx, 0, -3.5, fit, 1, 1, NOROT, soil, 0, 0.05);
      r.draw(land);
      trail.reset().put(dx, 0, 0, fit, 1, 1, NOROT, pal.light ? mixRGB(pal.deep, pal.shadow, 0.4) : mixRGB(pal.deep, pal.body, 0.45), 0, 0);
      r.draw(trail);

      const green = pal.light ? mixRGB(pal.deep, pal.shadow, 0.45) : mixRGB(pal.deep, pal.body, 0.12);
      trees.reset();
      firs.forEach((f) => {
        const x = X(f.x), y = ground(f.x, f.z) - 0.02, h = f.h * (0.7 + 0.3 * enter);
        for (let k = 0; k < 3; k++) trees.put(x, y + h * (0.12 + k * 0.24), f.z, h * (0.27 - k * 0.06), h * (0.56 - k * 0.05), h * (0.27 - k * 0.06), NOROT, green, 0, 0.05);
      });
      r.draw(trees);

      const n = 4 + lit * 7, pole = mixRGB(pal.deep, pal.shadow, pal.light ? 0.6 : 0.2);
      posts.reset();
      lamps.reset();
      POSTS.forEach(([way, s, e], i) => {
        const path = paths[way]!, k = Math.round(s * SAMPLES), p = path[k]!, [sx, sz] = side(path, k);
        const x = X(p[0] + sx * 0.17 * e), z = p[2] + sz * 0.17 * e, up = 0.24 * smooth(enter * 2 - i / 12), on = clamp01(n - ORDER.indexOf(i));
        line(posts, [x, p[1] - 0.02, z], [x, p[1] + up, z], 0.018, pole, 0);
        const size = 0.022 + 0.01 * on;
        lamps.put(x, p[1] + up + 0.02, z, size, size * 1.2, size, NOROT, pal.deep, (0.15 + 0.6 * on) * (1 + 0.04 * Math.sin(t * 0.9 + i)), 0);
      });
      r.draw(posts);

      const w = walk(t), a = w.fade * enter;
      sparks.reset();
      for (let k = 0; k < 12; k++) {
        const d0 = w.d - k * 0.07, d1 = d0 - 0.07;
        if (d1 < 0) break;
        const p = spot(w.n, d0), q = spot(w.n, d1), fade = (1 - k / 12) * a;
        line(sparks, [X(p[0]), p[1] + 0.03, p[2]], [X(q[0]), q[1] + 0.03, q[2]], 0.03 * fade + 0.008, pal.deep, 0.85 * fade);
      }
      r.draw(sparks);
      const p = spot(w.n, w.d), size = 0.065 * a;
      lamps.put(X(p[0]), p[1] + 0.07, p[2], size, size, size, NOROT, pal.accent, 1, 0);
      r.draw(lamps);
    },
  };
};
