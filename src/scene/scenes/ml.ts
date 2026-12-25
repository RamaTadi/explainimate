/** Machine learning: a wide valley drawn with contour rings. Small balls roll down it to the lowest point: gradient descent. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';

/** Centre of the bowl, its half widths (x and z) and depth. */
const CX = 2, CZ = -1.3, AX = 2.7, AZ = 2.3, DEEP = 1.0, FLOOR = -0.86;
/** Radius in bowl units: 1 is the rim. */
const radius = (x: number, z: number) => Math.hypot((x - CX) / AX, (z - CZ) / AZ);
const height = (x: number, z: number) => {
  const q = radius(x, z);
  // Rises like a parabola to the rim, then rolls over and falls away.
  const bowl = q < 1 ? q ** 1.7 : 1 + 0.34 * (q - 1) * Math.exp(-(q - 1) * 2.2) - 0.3 * smooth((q - 1.15) / 1.1);
  const calm = 0.45 + 0.55 * smooth((x + 1.6) / 2.4);
  return FLOOR + DEEP * bowl * calm + 0.025 * Math.sin(x * 2.1 + z) * Math.sin(z * 1.7 - x) * smooth(q);
};
type P3 = [number, number, number];
const onBowl = (q: number, a: number, lift = 0): P3 => {
  const x = CX + Math.cos(a) * q * AX, z = CZ + Math.sin(a) * q * AZ;
  return [x, height(x, z) + lift, z];
};
const RINGS = [0.14, 0.28, 0.43, 0.58, 0.73, 0.88, 1.03];
const SIDES = 90;
const BALLS = 9;

export const ml: SceneFactory = (r) => {
  const rnd = seeded(23);
  const MID = -1.3;
  const land = r.batch(terrain(16, 8.4, 160, 110, (x, z) => height(x, z + MID)), 1);
  const far = r.batch(
    terrain(20, 3, 180, 24, (x, z) => (0.62 + 0.3 * Math.sin(x * 0.9 + 0.6) + 0.14 * Math.sin(x * 2.1 + 2)) * Math.exp(-z * z) * (0.4 + 0.6 * smooth((x + 1.5) / 3)) + 0.02 * Math.sin(x * 8 + z * 4)),
    1,
  );
  const rings = bars(r, RINGS.length * SIDES);
  const trails = bars(r, BALLS * 22);
  const balls = r.batch(sphere(14, 10), BALLS + 1);
  /** Each ball starts at a point on the rim and curls down, faster or slower, left or right. */
  const paths = Array.from({ length: BALLS }, (_, i) => ({
    a: (i * 2.39996 + 0.9) % (Math.PI * 2),
    curl: (i % 2 ? 1 : -1) * (0.9 + rnd() * 1.1),
    phase: (i * 0.618 + 0.12) % 1,
    time: 13 + rnd() * 6,
  }));
  let goal = 0, lit = 0;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 1.8, dt);
      const camera = headerCamera(frame, t, { pitch: 0.56, drop: 0.36, fog: [8.8, 14] });
      if (frame.hw < 260) {
        camera.px *= 0.82;
        camera.cx -= camera.px * 0.3;
        camera.cy += camera.px * 0.1;
      }
      return {
        camera,
        point: { pos: [CX, FLOOR + 0.3, CZ], power: (0.7 + lit * 0.5) * enter, fall: 1.4 },
        glow: { radius: camera.px * (0.7 + lit * 0.3), power: (0.2 + 0.1 * lit) * enter },
        floor: 0,
      };
    },
    draw({ t, enter, pal }) {
      land.reset().put(0, 0, MID, 1, 1, 1, NOROT, landTone(pal, pal.light ? 0.36 : 0.2), 0, 0.1);
      r.draw(land);
      far.reset().put(0, -0.55, -6.1, 1, 1, 1, NOROT, landTone(pal, 0.7), 0, 0.05);
      r.draw(far);
      rings.reset();
      const chalk = pal.light ? mixRGB(pal.deep, pal.shadow, 0.14) : pal.body;
      RINGS.forEach((q, k) => {
        // Rings light from the bottom of the valley outwards as more is learned.
        const on = clamp01((0.4 + lit * 0.6) * RINGS.length - k);
        for (let i = 0; i < SIDES; i++) {
          const a = (i / SIDES) * Math.PI * 2, b = ((i + 1.06) / SIDES) * Math.PI * 2;
          line(rings, onBowl(q, a, 0.008), onBowl(q, b, 0.008), 0.016, chalk, on * (0.36 - k * 0.028));
        }
      });
      r.draw(rings);
      trails.reset();
      balls.reset();
      const count = Math.round(4 + lit * (BALLS - 4));
      paths.slice(0, count).forEach((p, i) => {
        const s = (t / p.time + p.phase) % 1;
        // Quick on the steep side, slow near the bottom.
        const at = (u: number) => {
          const left = (1 - u) ** 1.6;
          return onBowl(1.02 * left, p.a + p.curl * (1 - left) + 0.22 * Math.sin(u * 13) * left, 0.055);
        };
        const seen = smooth(s * 10) * smooth((1 - s) * 7) * smooth(enter * 2 - i / BALLS);
        for (let j = 0; j < 20; j++) {
          const u0 = Math.max(0, s - 0.3 + j * 0.015), u1 = Math.max(0, s - 0.3 + (j + 1) * 0.015);
          if (u1 > u0) line(trails, at(u0), at(u1), 0.014 + j * 0.0008, chalk, (j / 20) * 0.8 * seen);
        }
        const [x, y, z] = at(s);
        const size = 0.082 * seen;
        balls.put(x, y, z, size, size, size, NOROT, pal.accent, pal.light ? 0.76 : 0.92, 0.6);
      });
      // The lowest point.
      const beat = 0.1 * (1 + 0.1 * Math.sin(t * 1.4)) * enter;
      balls.put(CX, FLOOR + 0.02, CZ, beat * 1.5, beat * 0.35, beat * 1.5, NOROT, pal.accent, pal.light ? 0.7 : 0.85, 0.2);
      r.draw(trails);
      r.draw(balls);
    },
  };
};
