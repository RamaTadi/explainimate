/** Leaderboard: three snowy summits standing in a sea of low mist, first in the middle, each with a beacon. */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, line } from '../land';
import type { RGB } from '../gl';

type P3 = [number, number, number];
/** World position that the camera shows at header point (x, y) when it lies at depth z. */
const at = (x: number, y: number, z: number): P3 => {
  const k = 1 - z / 9;
  return [x * k, (y * k + 0.1 * z) / 0.995, z];
};
/** First, second, third: header x of the summit, header y of its top, depth, half width of the foot. */
const PEAKS: { x: number; top: number; z: number; w: number; seed: number }[] = [
  { x: 2.3, top: 0.86, z: -3, w: 1.25, seed: 1 },
  { x: 1.12, top: 0.53, z: -2.5, w: 0.95, seed: 4 },
  { x: 3.42, top: 0.32, z: -2.6, w: 0.9, seed: 9 },
];
const FOOT = -0.75;
const SWEEP_S = 2.6;

/** One summit: a rounded-off point, sharp arêtes running down it and a shoulder. Height 1, foot radius 1. */
function mountain(seed: number): Geo {
  const cone = (x: number, z: number) => {
    const a = Math.atan2(z, x), d0 = Math.hypot(x, z * 1.15, 0.045);
    const spur = 0.34 * (1 - Math.abs(Math.sin(a * 2 + seed + d0 * 1.6))) + 0.12 * (1 - Math.abs(Math.sin(a * 5 + seed * 2.3 - d0 * 4))) - 0.2;
    return Math.pow(Math.max(0, 1 - d0 / (1 + spur * smooth(d0 * 3))), 1.4) * 1.07;
  };
  const side = seed % 2 ? 1 : -1;
  return terrain(3, 2.2, 140, 100, (x, z) => {
    const h = Math.max(cone(x, z), cone((x - side * 0.42) * 1.9, z * 1.5) * 0.5);
    const rough = 0.022 * Math.sin(x * 13 + z * 9 + seed) * Math.sin(z * 17 - x * 7) + 0.012 * Math.sin(x * 29 - z * 23 + seed);
    return h > 0 ? h + rough * smooth(h * 5) * smooth((0.9 - h) * 4) : -0.05;
  });
}
/** A bank of cloud: low rolling billows that run into each other. */
function cloud(seed: number): Geo {
  const rnd = seeded(seed);
  const puffs = Array.from({ length: 70 }, () => ({ x: rnd() * 14 - 7, z: (rnd() - 0.5) * 0.7, r: 0.22 + rnd() * 0.4 }));
  return terrain(14, 1.3, 240, 16, (x, z) => {
    let h = 0;
    for (const p of puffs) h += p.r * 0.14 * Math.exp((-((x - p.x) ** 2 + ((z - p.z) * 1.4) ** 2) / (p.r * p.r)) * 2.2);
    return h - 0.6 * (z / 0.65) ** 4;
  });
}

/** A flat square for the soft halo (drawn with the round falloff shader). */
const quad = (): Geo => ({ verts: new Float32Array([-1, -1, 0, 0, 0, 1, 1, -1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, -1, 1, 0, 0, 0, 1]), index: new Uint16Array([0, 1, 2, 0, 2, 3]) });

export const leaderboard: SceneFactory = (r) => {
  const tops = PEAKS.map((p) => r.batch(mountain(p.seed), 1));
  /** Header height of each bank's upper side, and its depth: two behind the summits, three in front. */
  const BANKS: [number, number][] = [[-0.03, -5.4], [-0.14, -3.9], [-0.3, -1.7], [-0.47, -0.7], [-0.68, 0.4]];
  const banks = BANKS.map((_, k) => r.batch(cloud(31 + k * 7), 1));
  const beacons = bars(r, 6), lamps = r.batch(sphere(12, 8), 3);
  const halos = r.batch(quad(), 3);
  /** Seconds since the last sweep; null when quiet. */
  let sweep: number | null = null;
  const layout = (hw: number) => (hw < 260 ? { dx: -0.72, fit: 0.84 } : { dx: 0, fit: 1 });
  const summit = (i: number, l: { dx: number; fit: number }) => at(PEAKS[i]!.x * l.fit + 0.12 + l.dx * 0.6, PEAKS[i]!.top, PEAKS[i]!.z);
  /** Third flares first, then second, then first. */
  const flare = (i: number) => {
    if (sweep === null) return 0;
    const u = sweep - (2 - i) * 0.55;
    return u < 0 ? 0 : smooth(u / 0.2) * Math.exp(-Math.max(0, u - 0.2) * 3);
  };

  return {
    event(e) {
      if (e.type === 'sweep') sweep = 0;
    },
    busy: () => sweep !== null,
    shot({ t, dt, enter, frame }) {
      if (sweep !== null && (sweep += dt) > SWEEP_S) sweep = null;
      const camera = headerCamera(frame, t, { fog: [9, 18] });
      camera.yaw *= 0.4;
      const f = [flare(0), flare(1), flare(2)], best = f[1]! > f[0]! ? 1 : f[2]! > f[0]! ? 2 : 0;
      const p = summit(best, layout(frame.hw));
      return {
        camera,
        point: { pos: [p[0], p[1] + 0.15, p[2] + 0.1], power: (0.45 + f[best]! * 1.2) * enter, fall: 1.3 },
        glow: { radius: camera.px * (0.6 + f[best]! * 0.4), power: (0.12 + f[best]! * 0.2) * enter },
        floor: 0,
      };
    },
    draw({ t, enter, frame, pal }) {
      const l = layout(frame.hw), rise = 0.6 + 0.4 * enter;
      const snow = pal.light ? mixRGB(pal.deep, pal.body, 0.3) : mixRGB(pal.deep, pal.body, 0.3);
      beacons.reset();
      lamps.reset();
      halos.reset();
      // On the pale page the light colour is deep, so the beacons take a brighter mix of it.
      const amber = pal.accent.map((v) => v * (pal.light ? 2.4 : 1)) as RGB;
      PEAKS.forEach((p, i) => {
        const [x, y, z] = summit(i, l), k = 1 - p.z / 9, foot = at(0, FOOT, p.z)[1], h = (y - foot) * rise;
        tops[i]!.reset().put(x, foot, z, p.w * k * l.fit, h, p.w * k * 0.75, NOROT, snow, 0, 0.15);
        r.draw(tops[i]!);
        const top = foot + h * 0.985, f = flare(i), breathe = 1 + 0.07 * Math.sin(t * 0.9 + i * 2);
        const tall = ([0.3, 0.23, 0.18][i]! * breathe + f * 0.28) * enter;
        line(beacons, [x, top, z], [x, top + tall, z], (pal.light ? 0.034 : 0.022) + f * 0.022, amber, pal.light ? 0.75 : 0.85);
        const s = (0.03 + f * 0.035) * enter;
        lamps.put(x, top + 0.02, z, s, s, s, NOROT, amber, pal.light ? 0.6 : 0.92, 0);
        // The alpha of a halo travels in `emit`.
        const hr = (0.2 + f * 0.2) * enter;
        halos.put(x, top + tall * 0.4, z - 0.02, hr * 0.75, hr + tall * 0.3, 1, NOROT, amber, (pal.light ? 0.55 : 0.16) + f * 0.3, 0);
      });
      r.draw(beacons);
      r.draw(lamps);

      BANKS.forEach(([top, z], k) => {
        const b = banks[k]!, y = at(0, top, z)[1] - 0.14;
        const c = pal.light ? mixRGB(pal.body, pal.deep, 0.5 + 0.25 * (k % 2)) : mixRGB(pal.canvas, pal.deep, 0.5 + 0.2 * (k % 2));
        b.reset().put(Math.sin(t * 0.035 + k * 2.2) * 0.3 - k * 0.4 + 0.6, y - (1 - enter) * 0.1, z, 1, 1, 1, NOROT, c, 0, 0);
        r.draw(b, { alpha: k < 2 ? 0.75 : 0.82 });
      });
      r.draw(halos, { shadow: true });
    },
  };
};
