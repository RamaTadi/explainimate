/** Generative AI: a calm sea of text. Words lift off the water one at a time and settle as the next token of a line being written. */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, clamp01, faceTo, lerp, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone } from '../land';

const SEA = -0.66;
/** The rolling surface the text lies on. It swells a little more towards the back. */
const swell = (x: number, z: number) =>
  SEA + (0.15 * Math.sin(x * 1.05 + z * 1.3) + 0.09 * Math.sin(x * 2.2 - z * 0.8 + 1.7) + 0.05 * Math.sin(z * 2.9 + x * 0.6)) * (1 + 0.5 * smooth(-z / 4));

/** The lines being written: where they start, their depth and height above the sea. */
const PAGE = [
  { z: -1.8, x: 0.7, y: 0.74 },
  { z: -0.9, x: 0.5, y: 0.5 },
  { z: 0, x: 0.8, y: 0.28 },
];
/** A line of writing ripples like the water it came from. */
const wave = (x: number, row: number) => 0.07 * Math.sin(x * 2 + row * 1.9);
const STEP = 1.05;

/** A rounded dash: a ball squared off along its length. */
function pill(): Geo {
  const g = sphere(16, 14);
  for (let i = 0; i < g.verts.length; i += 6) g.verts[i + 2] = Math.sign(g.verts[i + 2]!) * Math.abs(g.verts[i + 2]!) ** 0.35;
  return g;
}

export const genai: SceneFactory = (r) => {
  const rnd = seeded(41);
  const MID = -2.2;
  const sea = r.batch(terrain(17, 9.6, 160, 100, (x, z) => swell(x, z + MID) - 0.035 - Math.max(0, z + MID - 1.6) * 0.5), 1);
  // Rows of words: each a short dash of its own length, with spaces between.
  const words: { x: number; z: number; len: number }[] = [];
  for (let row = 0; row < 19; row++) {
    const z = 1.45 - row * 0.34 - row * row * 0.004;
    for (let x = -6.6 + rnd() * 0.3; x < 7.4; ) {
      const len = 0.07 + rnd() * 0.24;
      words.push({ x: x + len / 2, z, len });
      x += len + 0.085;
    }
  }
  /** The tokens, in reading order, with their place on the page. */
  const tokens = PAGE.flatMap((p, line) => {
    const out: { x: number; y: number; z: number; len: number; from: [number, number] }[] = [];
    for (let x = p.x; x < 3.3 - (line === 2 ? 0.5 : 0); ) {
      const len = 0.16 + rnd() * 0.24;
      out.push({ x: x + len / 2, y: SEA + p.y + wave(x + len / 2, line), z: p.z, len, from: [1.3 + rnd() * 1.8, 0.5 + rnd() * 0.8] });
      x += len + 0.075;
    }
    return out;
  });
  const dashes = bars(r, words.length);
  const text = r.batch(pill(), tokens.length + 8);
  const cursor = r.batch(sphere(10, 8), 1);
  let goal = 0, lit = 0;
  /** How many tokens are written at this moment: the learned ones, plus one every STEP seconds. */
  const written = (t: number) => {
    const base = Math.round(tokens.length * (0.5 + lit * 0.3));
    const cycle = tokens.length - base + 4;
    return base + ((t / STEP) % cycle);
  };
  const place = (n: number) => tokens[Math.min(tokens.length - 1, Math.floor(n))]!;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 1.8, dt);
      const camera = headerCamera(frame, t, { pitch: 0.34, drop: 0.38, fog: [7.6, 15] });
      if (frame.hw < 260) camera.cx -= camera.px * 0.35;
      const p = place(written(t));
      return { camera, point: { pos: [p.x, p.y + 0.1, p.z + 0.1], power: 0.6 * enter, fall: 1.2 }, glow: { radius: camera.px * 0.8, power: 0.13 * enter }, floor: 0 };
    },
    draw({ t, enter, pal }) {
      sea.reset().put(0, 0, MID, 1, 1, 1, NOROT, landTone(pal, pal.light ? 0.3 : 0.15), 0, 0.3);
      r.draw(sea);
      const ink = pal.light ? mixRGB(pal.deep, pal.shadow, 0.3) : pal.body;
      const haze = landTone(pal, 0.6);
      dashes.reset();
      words.forEach(({ x, z, len }, i) => {
        // Words surface from haze on the left and are clearest on the right.
        const clear = smooth((x + 2.4) / 3.8);
        const h = len / 2, y0 = swell(x - h, z), y1 = swell(x + h, z);
        const dx = len, dy = y1 - y0, l = Math.hypot(dx, dy);
        const gleam = Math.max(0, Math.sin(x * 1.3 + z * 2.1 - t * 0.35)) ** 8;
        dashes.put(x, (y0 + y1) / 2 + 0.012, z, 0.038, 0.022, l, faceTo(dx / l, dy / l, 0), mixRGB(haze, ink, clear * (i % 3 ? 0.75 : 1)), gleam * clear * 0.35, 0.1);
      });
      r.draw(dashes);
      const n = written(t), whole = Math.floor(n), f = n - whole;
      text.reset();
      const flight = (k: (typeof tokens)[number], u: number): [number, number, number] => {
        const [fx, fz] = k.from, z0 = fz - 1.2;
        return [lerp(fx, k.x, u), lerp(swell(fx, z0), k.y, u) + Math.sin(u * Math.PI) * 0.25, lerp(z0, k.z, u)];
      };
      tokens.forEach((k, i) => {
        if (i > whole) return;
        // The token in flight rises off the sea and arcs into its place, leaving a few drops behind.
        const u = i === whole ? smooth(f / 0.85) : 1;
        const newest = i === whole ? u : i === whole - 1 ? 1 - smooth(f) : 0;
        const glow = i === whole ? 0.35 + 0.55 * u : (pal.light ? 0.22 : 0.18) + 0.6 * newest;
        const slope = faceTo(1, 0.14 * Math.cos(k.x * 2 + PAGE.findIndex((p) => p.z === k.z) * 1.9) * u, 0);
        const [x, y, z] = flight(k, u);
        text.put(x, y, z, 0.036, 0.036, k.len * 0.5 * enter, slope, pal.accent, glow * enter * (pal.light ? 0.84 : 1), 0.2);
        if (i === whole && u < 1)
          for (let j = 1; j <= 7; j++) {
            const [a, b, c] = flight(k, Math.max(0, u - j * 0.05));
            const size = 0.022 * (1 - j / 9) * enter;
            text.put(a, b, c, size, size, size, NOROT, pal.accent, 0.8 - j * 0.07, 0.2);
          }
      });
      r.draw(text);
      const at = place(n);
      const done = smooth(f / 0.85);
      const size = 0.026 * enter * (0.8 + 0.2 * Math.sin(t * 3));
      cursor.reset().put(at.x - at.len / 2 - 0.05 + (at.len + 0.14) * done, at.y, at.z, size, size * 3.6, size, NOROT, pal.accent, pal.light ? 0.75 : 0.92, 0);
      r.draw(cursor);
    },
  };
};
