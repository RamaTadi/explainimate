/** Concepts: the curve of a world, nine places on it (nine subjects) joined by arcs that carry signals. */
import { sphere, type Geo } from '../geometry';
import type { RGB } from '../gl';
import { NOROT, approach, clamp01, mixRGB, smooth, type SceneFactory } from '../kit';
import { along, bars, headerCamera, line } from '../land';

type P3 = [number, number, number];
/** World position that the camera shows at header point (x, y) when it lies at depth z. */
const at = (x: number, y: number, z: number): P3 => {
  const k = 1 - z / 9;
  return [x * k, (y * k + 0.1 * z) / 0.995, z];
};
const Z = -3.2, CX = 2.5, CY = -3.05, R = 3.55;
const unit = (x: number, y: number, z: number): P3 => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
/** Gentle relief: height of the ground in a direction from the centre, about -1..1. */
const relief = (x: number, y: number, z: number) =>
  0.5 * Math.sin(x * 7 + y * 4 + 1) * Math.sin(y * 9 - z * 6) + 0.3 * Math.sin(x * 15 - z * 11 + 2) * Math.sin(y * 17 + x * 6) + 0.2 * Math.sin(z * 29 + x * 21) * Math.sin(y * 25 - x * 9);
function globe(): Geo {
  const g = sphere(200, 120), v = g.verts, d = 0.004;
  for (let i = 0; i < v.length; i += 6) {
    const x = v[i]!, y = v[i + 1]!, z = v[i + 2]!, h = relief(x, y, z);
    const gx = (relief(x + d, y, z) - h) / d, gy = (relief(x, y + d, z) - h) / d, gz = (relief(x, y, z + d) - h) / d;
    const out = gx * x + gy * y + gz * z, bump = 0.03;
    v.set(unit(x - (gx - out * x) * bump, y - (gy - out * y) * bump, z - (gz - out * z) * bump), i + 3);
    const s = 1 + 0.006 * h;
    v[i] = x * s; v[i + 1] = y * s; v[i + 2] = z * s;
  }
  return g;
}

/** The nine places in header units, and the pairs joined by an arc. */
const PLACES: [number, number][] = [[0.7, -0.34], [1.18, 0.02], [1.75, -0.2], [2.0, 0.38], [2.55, 0.14], [3.05, 0.42], [3.32, -0.08], [3.85, 0.18], [2.45, -0.36]];
const ARCS: [number, number][] = [[0, 1], [1, 3], [1, 2], [3, 4], [2, 4], [4, 5], [5, 7], [4, 6], [6, 7], [2, 8], [8, 6]];
/** Order in which the places light up. */
const ORDER = [3, 1, 4, 5, 0, 7, 2, 6, 8];
const STEPS = 22;

/** Point of the arc between two directions, lifted off the ground in the middle. */
function arc(a: P3, b: P3, s: number, lift: number): P3 {
  const u = unit(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s);
  const k = 1.006 + lift * Math.sin(Math.PI * s);
  return [u[0] * k, u[1] * k, u[2] * k];
}

export const concepts: SceneFactory = (r) => {
  const world = r.batch(globe(), 1);
  const grid = bars(r, 520), arcs = bars(r, ARCS.length * STEPS), dots = r.batch(sphere(12, 8), 32);
  let goal = 0, lit = 0, narrow: boolean | null = null;
  let centre: P3 = [0, 0, 0], radius = 1, places: P3[] = [], paths: P3[][] = [];
  const onWorld = (u: P3, k = 1): P3 => [centre[0] + u[0] * radius * k, centre[1] + u[1] * radius * k, centre[2] + u[2] * radius * k];

  /** The world moves in a little on phones, so all nine places stay on screen. */
  function layout(phone: boolean) {
    if (narrow === phone) return;
    narrow = phone;
    const fit = (x: number) => (phone ? x * 0.69 + 0.08 : x);
    centre = at(fit(CX), CY, Z);
    radius = R * (1 - Z / 9);
    // Each place is where the line of sight through its header point meets the ball.
    const dirs = PLACES.map(([x, y]) => {
      const a = at(fit(x), y, 0), b = at(fit(x), y, 1);
      let qa = 0, qb = 0, qc = -radius * radius;
      for (let i = 0; i < 3; i++) {
        const d = b[i]! - a[i]!, o = a[i]! - centre[i]!;
        qa += d * d; qb += 2 * d * o; qc += o * o;
      }
      const s = (-qb + Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc))) / (2 * qa);
      const q = at(fit(x), y, s);
      return unit(q[0] - centre[0], q[1] - centre[1], q[2] - centre[2]);
    });
    places = dirs.map((u) => onWorld(u, 1.008));
    paths = ARCS.map(([i, j]) => {
      const a = dirs[i]!, b = dirs[j]!, lift = 0.008 + 0.24 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) ** 1.3;
      return Array.from({ length: STEPS + 1 }, (_, s) => onWorld(arc(a, b, s / STEPS, lift)));
    });
  }

  /** Pale meridians and parallels about a tilted axis. */
  function lines(c: RGB) {
    grid.reset();
    const tilt = 0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
    const point = (lat: number, lon: number): P3 => {
      const x = Math.cos(lat) * Math.sin(lon), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon);
      const y = y0 * 0.85 + z0 * 0.53, z = -y0 * 0.53 + z0 * 0.85;
      return onWorld([x * ct - y * st, x * st + y * ct, z], 1.008);
    };
    const run = (f: (s: number) => P3, n: number) => {
      for (let i = 0; i < n; i++) {
        const a = f(i / n), b = f((i + 1) / n);
        // Only the part of the ball that can be in the header.
        if (a[2] > centre[2] - 0.2 && a[1] > -1.6) line(grid, a, b, 0.014, c, 0);
      }
    };
    for (let k = 0; k < 14; k++) run((s) => point(-1.5 + 3 * s, (k / 14) * Math.PI * 2 + 0.2), 40);
    for (let k = 1; k < 8; k++) run((s) => point(-1.35 + k * 0.34, s * Math.PI * 2), 90);
  }

  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      layout(frame.hw < 260);
      const camera = headerCamera(frame, t, { fog: [7.2, 16] });
      camera.yaw *= 0.25;
      return {
        camera,
        point: { pos: along(paths[3]!, (t * 0.2) % 1), power: 0.5 * enter, fall: 1.2 },
        glow: { radius: camera.px * 0.6, power: 0.12 * enter },
        floor: 0,
      };
    },
    draw({ t, enter, pal }) {
      const rise = (enter - 1) * 0.35;
      const ground = pal.light ? mixRGB(pal.deep, pal.shadow, 0.08) : mixRGB(pal.canvas, pal.deep, 0.85);
      world.reset().put(centre[0], centre[1] + rise, centre[2], radius, radius, radius, NOROT, ground, 0, 0.05);
      r.draw(world);
      lines(pal.light ? pal.canvas : mixRGB(pal.deep, pal.body, 0.2));
      r.draw(grid);

      const n = 4 + lit * 5, on = (i: number) => clamp01(n - ORDER.indexOf(i));
      const thread = mixRGB(pal.deep, pal.shadow, pal.light ? 0.15 : 0.1);
      arcs.reset();
      dots.reset();
      paths.forEach((path, k) => {
        const [i, j] = ARCS[k]!, both = Math.min(on(i), on(j)), grow = clamp01(enter * 2.2 - k / 14);
        for (let s = 0; s < STEPS * grow - 0.5; s++) line(arcs, path[s]!, path[s + 1]!, 0.015, thread, 0.14 + 0.42 * both);
        if (both <= 0) return;
        const len = Math.hypot(path[STEPS]![0] - path[0]![0], path[STEPS]![1] - path[0]![1]) + 0.3;
        const p = along(path, (t * 0.24 / len + k * 0.37) % 1), s = 0.028 * both * enter;
        dots.put(p[0], p[1], p[2], s, s, s, NOROT, pal.accent, 1, 0);
      });
      places.forEach((p, i) => {
        const k = on(i), s = (0.03 + 0.016 * k) * (1 + 0.06 * Math.sin(t * 0.7 + i * 2)) * smooth(enter * 2 - ORDER.indexOf(i) / 9);
        dots.put(p[0], p[1], p[2], s, s, s, NOROT, pal.deep, 0.28 + 0.66 * k, 0);
      });
      r.draw(arcs);
      r.draw(dots);
    },
  };
};
