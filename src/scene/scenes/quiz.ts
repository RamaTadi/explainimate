/** Quiz: paper lanterns on still water. A tap sends one ring out; a right answer lets three of them rise. */
import { box, terrain, type Geo } from '../geometry';
import { NOROT, approach, axisAngle, clamp01, mixRGB, project, seeded, smooth, type Camera, type SceneFactory } from '../kit';
import type { RGB } from '../gl';
import { bars, headerCamera, landTone, line } from '../land';

const PITCH = 0.18, WATER = -0.6;
/** Where each lantern floats: header x, and depth on the water. The first five are the brightest at the start. */
const SPOTS: [number, number][] = [[2.15, -0.9], [1.25, -2], [3.15, -1.7], [2.7, -3.7], [1.75, -4.2], [0.85, -4.8], [3.8, -4.9], [2.3, -6], [1.3, -6.3]];
const RING_S = 1.8, RISE_S = 4.6, BORN_S = 1.8, BOB_S = 1.6;

/** A slice of a soft square paper shade, a little wider at the top: half width 1, total height 1. */
function shade(from: number, to: number, closed = false): Geo {
  const SEG = 48, RINGS = 8, v: number[] = [], ix: number[] = [];
  const radius = (h: number) => (0.76 + 0.24 * h) * (h > 0.9 ? 1 - ((h - 0.9) / 0.1) ** 2 * 0.14 : 1);
  for (let j = 0; j <= RINGS; j++) {
    const h = from + ((to - from) * j) / RINGS;
    for (let i = 0; i <= SEG; i++) {
      const a = (i / SEG) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const q = Math.pow(c ** 6 + s ** 6, -1 / 6) * radius(h), nx = c ** 5, nz = s ** 5, l = Math.hypot(nx, nz);
      v.push(c * q, h, s * q, nx / l, -0.12, nz / l);
      if (j < RINGS && i < SEG) {
        const k = j * (SEG + 1) + i;
        ix.push(k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2);
      }
    }
  }
  if (closed) {
    const mid = v.length / 6, r = radius(to);
    v.push(0, to - 0.04, 0, 0, 1, 0);
    for (let i = 0; i < SEG; i++) ix.push(RINGS * (SEG + 1) + i, mid, RINGS * (SEG + 1) + i + 1);
  }
  return { verts: new Float32Array(v), index: new Uint16Array(ix) };
}
/** A flat square for the soft halo (drawn with the round falloff shader). */
const quad = (): Geo => ({ verts: new Float32Array([-1, -1, 0, 0, 0, 1, 1, -1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, -1, 1, 0, 0, 0, 1]), index: new Uint16Array([0, 1, 2, 0, 2, 3]) });

interface Lantern {
  /** Seconds since it started rising (negative: waiting), or since it was born; null when floating. */
  rise: number | null;
  born: number | null;
  bob: number | null;
  /** Depth of a bob: a tap bobs, a wrong answer only dips. */
  dip: number;
}

export const quiz: SceneFactory = (r) => {
  const n = SPOTS.length;
  const bands = [r.batch(shade(0, 0.34), n), r.batch(shade(0.34, 0.68), n), r.batch(shade(0.68, 1, true), n)];
  const below = r.batch(shade(0, 1, true), n);
  const rafts = r.batch(box(), n), halos = r.batch(quad(), n);
  const frames = bars(r, n * 9), water = bars(r, 160), rings = bars(r, 48 * 3);
  const hills = [0, 1].map((k) =>
    r.batch(
      terrain(22, 1.6, 200, 10, (x, z) => (0.2 + 0.13 * Math.sin(x * 0.8 + k * 2.4) + 0.07 * Math.sin(x * 1.9 + k) + 0.012 * Math.sin(x * 9 + z * 7)) * Math.max(0, 1 - (z / 0.8) ** 2) * (k ? 1.6 : 0.9) - 0.004),
      1,
    ),
  );
  const rnd = seeded(23);
  const glints = Array.from({ length: 60 }, () => ({ x: rnd() * 11 - 4.8, z: -6.6 + rnd() ** 0.8 * 7, len: 0.1 + rnd() * 0.42, p: rnd() * 6 }));
  const lanterns: Lantern[] = SPOTS.map(() => ({ rise: null, born: null, bob: null, dip: 1 }));
  let ripples: { x: number; z: number; age: number }[] = [];
  let goal = 0, lit = 0, cam: Camera | null = null, phone = false, turn = 0;

  const place = (i: number): [number, number, number] => {
    const [x, z] = SPOTS[i]!;
    return [(phone ? x * 0.7 + 0.1 : x) * (1 - z / 9), WATER, z];
  };
  const nearest = (sx: number, sy: number) => {
    let best = 0, dist = Infinity;
    if (cam)
      lanterns.forEach((l, i) => {
        if (l.rise !== null) return;
        const [px, py] = project(cam!, place(i)), d = Math.hypot(px - sx, py - sy);
        if (d < dist) [best, dist] = [i, d];
      });
    return best;
  };

  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
      else if (e.type === 'tap') {
        const i = nearest(e.x, e.y), p = place(i);
        lanterns[i]!.bob = 0;
        lanterns[i]!.dip = 1;
        ripples = [...ripples.slice(-2), { x: p[0], z: p[2], age: 0 }];
      } else if (e.type === 'reveal') {
        if (!e.correct) {
          const l = lanterns[nearest(e.x, e.y)]!;
          l.bob = 0;
          l.dip = 0.5;
          return;
        }
        // Three lanterns in turn, so the same ones do not leave every time.
        for (let k = 0, picked = 0; k < n && picked < 3; k++) {
          const l = lanterns[(turn + k * 2) % n]!;
          if (l.rise === null) l.rise = -0.4 * picked++;
        }
        turn++;
      }
    },
    busy: () => ripples.length > 0 || lanterns.some((l) => l.rise !== null || l.born !== null || l.bob !== null) || Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      phone = frame.hw < 260;
      ripples = ripples.filter((q) => (q.age += dt) < RING_S);
      lanterns.forEach((l) => {
        if (l.bob !== null && (l.bob += dt) > BOB_S) l.bob = null;
        if (l.born !== null && (l.born += dt) > BORN_S) l.born = null;
        if (l.rise !== null && (l.rise += dt) > RISE_S) [l.rise, l.born] = [null, 0];
      });
      cam = headerCamera(frame, t, { pitch: PITCH, fog: [8, 19] });
      cam.yaw *= 0.3;
      const p = place(0);
      return {
        camera: cam,
        point: { pos: [p[0], p[1] + 0.25, p[2]], power: 0.6 * enter, fall: 1.1 },
        glow: { radius: cam.px * 0.85, power: 0.11 * enter },
        floor: 0,
      };
    },
    draw({ t, enter, pal }) {
      hills.forEach((b, k) => {
        b.reset().put(k ? 1.5 : -0.5, WATER, k ? -9 : -7.2, 1, 1, 1, NOROT, pal.light ? mixRGB(pal.deep, pal.shadow, 0.2 - k * 0.12) : landTone(pal, 0.3 + k * 0.3), 0, 0.1);
        r.draw(b);
      });

      water.reset();
      const glint = mixRGB(pal.canvas, pal.deep, pal.light ? 0.75 : 0.65);
      glints.forEach((g) => {
        const x = g.x + Math.sin(t * 0.12 + g.p) * 0.07, len = g.len * (0.8 + 0.2 * Math.sin(t * 0.3 + g.p));
        line(water, [x - len / 2, WATER, g.z], [x + len / 2, WATER, g.z], 0.013, glint, 0);
      });

      bands.forEach((b) => b.reset());
      below.reset();
      rafts.reset();
      halos.reset();
      frames.reset();
      // On the pale page the light colour is deep, so the paper takes a brighter, warmer mix of it.
      const amber = pal.accent.map((v) => v * 2.8) as RGB;
      const wood = mixRGB(pal.deep, pal.shadow, pal.light ? 0.25 : 0.2);
      lanterns.forEach((l, i) => {
        const [x, , z] = place(i);
        const up = l.rise === null ? 0 : Math.max(0, l.rise) / RISE_S;
        const size = (l.born === null ? 1 : smooth(l.born / BORN_S)) * smooth(enter * 2 - i / n) * (i === 0 ? 1.12 : 1);
        if (size <= 0) return;
        const bob = l.bob === null ? 0 : -0.09 * l.dip * Math.sin(l.bob * 7) * Math.exp(-l.bob * 2.4);
        const y = WATER + 0.012 * Math.sin(t * 0.6 + i * 2.1) + bob + up * up * 3.6;
        const px = x + Math.sin(up * 5 + i) * 0.12 * up + Math.sin(t * 0.11 + i) * 0.03;
        const turnQ = axisAngle(0, 1, 0, 0.25 + ((i * 0.37) % 0.9));
        const w = 0.155 * size, h = 0.37 * size;
        // Warmer at the bottom, where the flame is.
        const on = i < 5 ? 1 : clamp01(lit * 4 - (i - 5));
        const warm = (pal.light ? [0.92, 0.66, 0.42] : [0.83, 0.68, 0.46]).map((v) => v * (0.62 + 0.38 * on));
        bands.forEach((b, k) => b.put(px, y, z, w, h, w, turnQ, pal.light ? mixRGB(pal.body, amber, warm[k]!) : pal.deep, pal.light ? 0.06 : warm[k]!, 0.1));
        rafts.put(px, y, z, w * 2.1, 0.028 * size, w * 2.1, turnQ, wood, 0, 0.2);
        // The alpha of a halo travels in `emit`.
        halos.put(px, y + h * 0.5, z - 0.1, w * 3.4, h * 1.5, 1, NOROT, pal.accent, (pal.light ? 0.15 : 0.1) * (0.4 + 0.6 * on) * size, 0);
        // The thin wooden frame: four posts, a rim at the mouth and a short roof knot.
        const yaw = 0.25 + ((i * 0.37) % 0.9);
        const corner = (k: number, up2: number): [number, number, number] => {
          const a = yaw + Math.PI / 4 + (k * Math.PI) / 2, d = w * (0.76 + 0.24 * up2) * 1.26;
          return [px + Math.cos(a) * d, y + h * up2, z - Math.sin(a) * d];
        };
        for (let k = 0; k < 4; k++) {
          line(frames, corner(k, 0), corner(k, 1), 0.012 * size, wood, 0.1);
          line(frames, corner(k, 1), corner(k + 1, 1), 0.014 * size, wood, 0.1);
        }
        const mirror = 2 * WATER - y;
        below.put(px, mirror, z, w, -h, w, turnQ, pal.light ? mixRGB(pal.body, amber, 0.6 * on + 0.1) : pal.deep, (pal.light ? 0.06 : 0.75) * (0.62 + 0.38 * on), 0);
        // Broken light on the water under each one.
        for (let k = 0; k < 4 && up === 0; k++) {
          const zk = z + 0.18 + k * 0.17, len = w * (1.7 - k * 0.3) * (0.8 + 0.2 * Math.sin(t * 0.8 + i + k * 2)), dx = Math.sin(t * 0.5 + i * 3 + k * 1.7) * 0.03;
          line(water, [px + dx - len, WATER, zk], [px + dx + len, WATER, zk], 0.014, glint, (0.5 - k * 0.1) * on * size);
        }
      });
      r.draw(water);
      r.draw(below, { alpha: 0.24 });
      bands.forEach((b) => r.draw(b));
      r.draw(rafts);
      r.draw(frames);
      r.draw(halos, { shadow: true });

      rings.reset();
      ripples.forEach((q) => {
        const u = q.age / RING_S, rad = 0.18 + (1 - (1 - u) ** 2) * 0.85, c = mixRGB(pal.deep, pal.canvas, u * u);
        for (let s = 0; s < 48; s++) {
          const a = (s / 48) * Math.PI * 2, b = ((s + 1) / 48) * Math.PI * 2;
          line(rings, [q.x + Math.cos(a) * rad, WATER + 0.005, q.z + Math.sin(a) * rad], [q.x + Math.cos(b) * rad, WATER + 0.005, q.z + Math.sin(b) * rad], 0.022, c, 0.75 * (1 - u));
        }
      });
      r.draw(rings);
    },
  };
};
