/** Data engineering: a data lake. Streams run off the hills, carrying packets, into one calm water. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, axisAngle, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';
import { slab } from './core-cs';

const BASE = -0.46;
const LAKE = { x: 1.55, z: -0.45, rx: 1.25, rz: 0.85 };
/** Below 1 inside the lake. */
const shore = (x: number, z: number) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);

/** Low ground on the left and in front, hills behind and to the right of the water. */
function height(x: number, z: number): number {
  const back = smooth((-z - 1.15) / 2.1) * (0.16 + 0.84 * smooth((x + 1.4) / 2.6));
  const side = smooth((x - 2.75) / 1.5) * smooth((0.9 - z) / 1.6);
  const crag = 0.64 + 0.24 * Math.sin(x * 2.1 + z * 0.8) + 0.16 * Math.sin(x * 4.3 - z * 2.2 + 1) + 0.07 * Math.sin(x * 9 + z * 7);
  const rise = Math.max(back, side * 0.85) * Math.max(0.15, crag) * 0.92 * smooth((z + 6) / 1.6);
  const s = shore(x, z);
  const roll = 0.025 * Math.sin(x * 2.7 + z * 2) * Math.sin(z * 3.1 - x) * smooth((s - 1) * 3);
  return BASE + rise + roll - 0.05 * (1 - smooth((s - 0.8) * 4));
}

type P3 = [number, number, number];

export const dataEngineering: SceneFactory = (r) => {
  const rnd = seeded(23);
  const land = r.batch(terrain(15, 9, 170, 100, (x, z) => height(x, z - 2)), 1);
  const water = r.batch(sphere(64, 12), 1);
  const bank = bars(r, 700);
  const ripple = bars(r, 500);
  const packet = r.batch(slab(0.12, 12, 8), 20);

  // Where each stream starts in the hills, and the bearing at which it meets the shore.
  const N = 44;
  const streams = ([[-0.4, -3.4, -2.3], [0.9, -3.9, -1.9], [2.0, -3.5, -1.45], [3.1, -3.9, -1.0], [4.2, -2.9, -0.65], [4.4, -1.4, -0.15], [4.3, -0.1, 0.3], [-1.5, -1.5, -2.75]] as const).map(([x, z, a], i) => {
    const ex = LAKE.x + Math.cos(a) * LAKE.rx * 0.97, ez = LAKE.z + Math.sin(a) * LAKE.rz * 0.97;
    const bend = 0.14 + rnd() * 0.14, turns = 2 + rnd() * 1.5, phase = rnd() * 6;
    const dx = ex - x, dz = ez - z, l = Math.hypot(dx, dz);
    const pts: P3[] = Array.from({ length: N + 1 }, (_, k) => {
      const u = k / N, w = Math.sin(u * turns * Math.PI + phase) * bend * Math.sin(u * Math.PI);
      const px = x + dx * u - (dz / l) * w, pz = z + dz * u + (dx / l) * w;
      return [px, height(px, pz) + 0.022, pz];
    });
    // The order in which streams start to flow as more is learned.
    return { pts, mouth: [ex, ez] as const, phase: rnd(), speed: 0.055 + rnd() * 0.02, rank: [0.1, 0.5, 0, 0.75, 0.2, 0.9, 0.3, 0.6][i]! };
  });

  let goal = 0.35, share = 0.35;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - share) > 0.004,
    shot({ t, enter, frame }) {
      const camera = headerCamera(frame, t, { pitch: 0.23, drop: 0.3, fog: [8.8, 15.2] });
      camera.yaw = Math.sin(t * 0.06) * 0.025;
      if (frame.hw < 260) camera.cx -= camera.px * 0.1;
      return {
        camera,
        point: { pos: [LAKE.x, BASE + 0.5, LAKE.z], power: (0.5 + 0.4 * share) * enter, fall: 0.9 },
        glow: { radius: camera.px * 0.9, power: (0.08 + 0.08 * share) * enter },
        floor: 0,
      };
    },
    draw({ t, dt, enter, pal }) {
      share = approach(share, goal, 2.6, dt);
      const L = pal.light;
      land.reset().put(0, 0, -2, 1, 1, 1, NOROT, L ? landTone(pal, 0.24) : mixRGB(pal.canvas, pal.deep, 0.3), 0, 0.1);
      r.draw(land);
      const lake = 0.12 + 0.1 * share;
      water.reset().put(LAKE.x, BASE - 0.02, LAKE.z, LAKE.rx * 1.02, 0.012, LAKE.rz * 1.02, NOROT, mixRGB(pal.canvas, pal.deep, L ? 0.3 : 0.45), lake, 1);
      r.draw(water);

      bank.reset();
      ripple.reset();
      packet.reset();
      const onWater = BASE - 0.004;
      // The shore, a fine bright rim.
      const rim = (a: number): P3 => [LAKE.x + Math.cos(a) * LAKE.rx, onWater, LAKE.z + Math.sin(a) * LAKE.rz];
      for (let k = 0; k < 90; k++) line(bank, rim((k / 90) * Math.PI * 2), rim(((k + 1) / 90) * Math.PI * 2), 0.015, pal.canvas, 0.3);

      streams.forEach((s, i) => {
        const on = s.rank < 0.4 + 0.6 * share;
        const reach = Math.round(N * clamp01(enter * 1.6 - i * 0.07));
        for (let k = 0; k < reach; k++) line(bank, s.pts[k]!, s.pts[k + 1]!, 0.014 + 0.012 * (k / N), landTone(pal, 0.3), on ? 0.28 + 0.26 * (k / N) : 0.08);
        if (!on) return;
        for (let j = 0; j < 2; j++) {
          const u = (s.phase + j * 0.5 + t * s.speed) % 1;
          const p = s.pts[Math.floor(u * N)]!, q = s.pts[Math.floor(u * N) + 1]!, k = (u * N) % 1;
          const size = 0.095 * enter * Math.min(1, u * 8, (1 - u) * 14);
          packet.put(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + 0.02, p[2] + (q[2] - p[2]) * k, size, size * 0.7, size, axisAngle(0, 1, 0, 0.6), pal.accent, 0.9, 0.2);
        }
        // Slow rings where the stream comes in, spreading over the water only.
        for (let j = 0; j < 2; j++) {
          const u = (t * 0.16 + s.phase + j * 0.5) % 1, rad = 0.06 + 0.34 * u;
          const at = (a: number): P3 => [s.mouth[0] + Math.cos(a) * rad, onWater, s.mouth[1] + Math.sin(a) * rad];
          for (let k = 0; k < 22; k++) {
            const p = at((k / 22) * Math.PI * 2), q = at(((k + 1) / 22) * Math.PI * 2);
            if (shore(p[0], p[2]) < 0.97 && shore(q[0], q[2]) < 0.97) line(ripple, p, q, 0.014, pal.accent, lake + (1 - u) * 0.34 * enter);
          }
        }
      });
      r.draw(bank);
      r.draw(ripple);
      r.draw(packet);
    },
  };
};
