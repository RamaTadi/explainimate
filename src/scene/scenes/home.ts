/** Home: a still mountain lake at blue hour, nine stars joined over the peaks (nine subjects). */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { along, bars, headerCamera, landTone, line } from '../land';

/** World position that the camera shows at header point (x, y) when it lies at depth z. */
const at = (x: number, y: number, z: number): [number, number, number] => {
  const k = 1 - z / 9;
  return [x * k, (y * k + 0.1 * z) / 0.995, z];
};
const PEAK_Z = -2.5, HILL_Z = -4.5;
/** Height of the water, so that the far shore of the peaks sits just under the middle. */
const WATER = at(0, -0.08, PEAK_Z)[1];
/** A soft summit: rounded at the very top, long feet. */
const summit = (x: number, c: number, h: number, w: number) => h * Math.exp(-Math.pow(Math.hypot(x - c, 0.07) / w, 1.35));
const peakLine = (x: number) =>
  (Math.max(summit(x, 1.45, 0.52, 0.5), summit(x, 2.4, 0.76, 0.6), summit(x, 3.35, 0.48, 0.52), summit(x, 4.5, 0.3, 0.7)) +
    0.028 * Math.sin(x * 7.3) + 0.016 * Math.sin(x * 15.1 + 1)) * smooth((x - 0.35) / 0.95);
/** Low far hills along the whole shore, a little higher behind the peaks. */
const hillLine = (x: number) => 0.17 + 0.09 * Math.sin(x * 1.3 + 0.6) + 0.045 * Math.sin(x * 3.1) + 0.014 * Math.sin(x * 9.7) + 0.16 * smooth((x - 0.9) / 2);

/** A range whose two sides fall to the water, in header units. */
function range(z0: number, depth: number, f: (x: number) => number): Geo {
  const k = 1 - z0 / 9;
  const g = terrain(14, depth, 260, 14, (x, z) => {
    const v = Math.max(0, 1 - ((2 * z) / depth) ** 2);
    return f(x / k + Math.sin(z * 4) * 0.08) * k * Math.pow(v, 0.8) * (1 + 0.09 * Math.sin(x * 6 + z * 9) + 0.04 * Math.sin(x * 13 - z * 15));
  });
  // Drop the flat ground around the land, or it shows as a plate on the water.
  const keep: number[] = [];
  for (let i = 0; i < g.index.length; i += 3) {
    const tri = [g.index[i]!, g.index[i + 1]!, g.index[i + 2]!];
    if (tri.some((n) => g.verts[n * 6 + 1]! > 0.02)) keep.push(...tri);
  }
  return { verts: g.verts, index: new Uint16Array(keep) };
}
/** The same land upside down; normals are kept so the image is lit like the real one. */
function mirrored(g: Geo): Geo {
  const verts = g.verts.slice();
  for (let i = 1; i < verts.length; i += 6) verts[i] = -verts[i]!;
  return { verts, index: g.index };
}

/** The nine stars, in header units, and the threads between them. */
const STARS: [number, number][] = [[0.9, 0.64], [1.22, 0.92], [1.68, 0.78], [1.98, 1.1], [2.4, 0.91], [2.76, 1.13], [2.98, 0.78], [3.36, 0.97], [3.62, 0.69]];
const THREADS: [number, number][] = [[0, 1], [1, 2], [2, 3], [2, 4], [3, 4], [4, 5], [4, 6], [6, 7], [5, 7], [7, 8]];
const ROUTE = [0, 1, 2, 3, 4, 5, 7, 8, 7, 6, 4, 2, 1, 0];

export const home: SceneFactory = (r) => {
  const peakGeo = range(PEAK_Z, 1.1, peakLine), hillGeo = range(HILL_Z, 1.2, hillLine);
  const peaks = r.batch(peakGeo, 1), peaksBelow = r.batch(mirrored(peakGeo), 1);
  const hills = r.batch(hillGeo, 1), hillsBelow = r.batch(mirrored(hillGeo), 1);
  const ripples = bars(r, 60), threads = bars(r, 12), dots = r.batch(sphere(12, 8), 12);
  const rnd = seeded(11);
  // Glints on the water: most near the far shore, a few close by.
  const glints = Array.from({ length: 56 }, () => ({ x: rnd() * 9 - 3.8, z: PEAK_Z + 0.55 + rnd() ** 1.6 * 2.6, len: 0.08 + rnd() * 0.3, p: rnd() * 6 }));
  let goal = 0, lit = 0;
  const layout = (hw: number) => (hw < 260 ? -0.96 : 0);
  const star = (i: number, dx: number) => at(STARS[i]![0] + dx, STARS[i]![1], PEAK_Z);
  const pulse = (t: number, dx: number) => along(ROUTE.map((i) => star(i, dx)), (t * 0.045 + 0.22) % 1);
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      const camera = headerCamera(frame, t * 0.5, { fog: [7, 17] });
      camera.yaw *= 0.4;
      return {
        camera,
        point: { pos: pulse(t, layout(frame.hw)), power: 0.5 * enter, fall: 1.4 },
        glow: { radius: camera.px * 0.55, power: 0.13 * enter },
        floor: 0,
      };
    },
    draw({ t, enter, frame, pal }) {
      const dx = layout(frame.hw), rise = 0.55 + 0.45 * enter;
      const peakC = pal.light ? mixRGB(pal.deep, pal.shadow, 0.14) : landTone(pal, 0.25), hillC = pal.light ? pal.deep : landTone(pal, 0.4);
      const px = dx * (1 - PEAK_Z / 9);
      peaks.reset().put(px, WATER, PEAK_Z, 1, rise, 1, NOROT, peakC, 0, 0.1);
      peaksBelow.reset().put(px, WATER, PEAK_Z, 1, rise, 1, NOROT, peakC, 0, 0.1);
      hills.reset().put(0, WATER, HILL_Z, 1, 1, 1, NOROT, hillC, 0, 0.1);
      hillsBelow.reset().put(0, WATER, HILL_Z, 1, 1, 1, NOROT, hillC, 0, 0.1);
      r.draw(hills);
      r.draw(peaks);
      r.draw(hillsBelow, { alpha: 0.3 });
      r.draw(peaksBelow, { alpha: 0.4 });

      ripples.reset();
      glints.forEach((g, i) => {
        const x = g.x + Math.sin(t * 0.12 + g.p) * 0.06, len = g.len * (0.8 + 0.2 * Math.sin(t * 0.3 + g.p));
        line(ripples, [x - len / 2, WATER + 0.002, g.z], [x + len / 2, WATER + 0.002, g.z], 0.012, i % 3 ? mixRGB(pal.canvas, pal.deep, pal.light ? 0.8 : 0.7) : pal.canvas, 0);
      });
      r.draw(ripples);

      const n = 4 + lit * 5, on = (i: number) => clamp01(n - ((i * 4) % 9));
      const thread = mixRGB(pal.deep, pal.canvas, pal.light ? 0.1 : 0.3);
      threads.reset();
      THREADS.forEach(([a, b]) => line(threads, star(a, dx), star(b, dx), 0.012, thread, (0.12 + 0.32 * Math.min(on(a), on(b))) * enter));
      r.draw(threads);
      dots.reset();
      STARS.forEach((_, i) => {
        const [x, y, z] = star(i, dx), k = on(i), s = (0.028 + 0.012 * k) * (1 + 0.06 * Math.sin(t * 0.7 + i * 2)) * smooth(enter * 2 - i / 9);
        dots.put(x, y, z + 0.02, s, s, s, NOROT, pal.deep, 0.3 + 0.62 * k, 0);
      });
      const p = pulse(t, dx), s = 0.036 * enter;
      dots.put(p[0], p[1], p[2] + 0.05, s, s, s, NOROT, pal.accent, 1, 0);
      r.draw(dots);
    },
  };
};
