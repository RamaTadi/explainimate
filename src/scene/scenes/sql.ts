/** SQL: terraced fields planted in rows and columns. A light passes over one row at a time, like a query scanning a table. */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';

const ROWS = 7, DEPTH = 0.68, RISE = 0.22, BASE = -0.72, NX = 120;
const X0 = -7.5, X1 = 8;
/** The hill is tall on the right and almost flat under the title. */
const amp = (x: number) => 0.2 + 0.8 * smooth((x + 1.6) / 3.6);
const level = (k: number, x: number) => BASE + (k + 1) * RISE * amp(x);
/** Front edge of terrace k: a contour curving round the hillside. */
const edge = (k: number, x: number) => 1.35 - k * DEPTH + 0.62 * Math.cos((x - 2.1) * 0.82) + 0.09 * Math.sin(x * 2.3 + k * 0.5);

/** One terrace: its riser, then its flat field reaching back to the next one. */
function terrace(k: number): Geo {
  const v: number[] = [], ix: number[] = [];
  const strip = (f: (x: number) => [number, number, number, number, number, number][]) => {
    const start = v.length / 6;
    for (let i = 0; i <= NX; i++) for (const p of f(X0 + ((X1 - X0) * i) / NX)) v.push(...p);
    for (let i = 0; i < NX; i++) {
      const a = start + i * 2;
      ix.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
    }
  };
  const low = (x: number) => (k ? level(k - 1, x) : BASE - 0.7);
  strip((x) => [[x, low(x), edge(k, x), 0, -0.25, 0.97], [x, level(k, x), edge(k, x), 0, 0.1, 1]]);
  // The last field falls away into the haze.
  const back = (x: number) => edge(k + 1, x) - (k === ROWS - 1 ? 0.5 : 0);
  strip((x) => [[x, level(k, x), edge(k, x), 0, 1, 0.12], [x, level(k, x) - (k === ROWS - 1 ? 0.3 : 0), back(x), 0, 1, -0.05]]);
  return { verts: new Float32Array(v), index: new Uint16Array(ix) };
}

export const sql: SceneFactory = (r) => {
  const rnd = seeded(5);
  const fields = Array.from({ length: ROWS }, (_, k) => r.batch(terrace(k), 1));
  const ridge = r.batch(
    terrain(18, 2.6, 160, 20, (x, z) => (0.55 + 0.28 * Math.sin(x * 0.8 + 1.4) + 0.14 * Math.sin(x * 1.9)) * Math.exp(-z * z * 1.4) * (0.35 + 0.65 * amp(x)) + 0.02 * Math.sin(x * 7 + z * 5)),
    1,
  );
  const lips = bars(r, ROWS * 90);
  const plants = r.batch(sphere(6, 4), ROWS * 64 * 2);
  /** Columns line up from terrace to terrace, so the field reads as a table. */
  const cols = Array.from({ length: 52 }, (_, i) => -4.6 + i * 0.2);
  const match = Array.from({ length: ROWS }, () => cols.map(() => rnd() < 0.34));
  let goal = 0, lit = 0;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 1.8, dt);
      const camera = headerCamera(frame, t, { pitch: 0.36, drop: 0.45, fog: [7.6, 14.8] });
      if (frame.hw < 260) {
        camera.cx -= camera.px * 0.3;
        camera.cy += camera.px * 0.1;
      }
      const k = scanRow(t);
      return { camera, point: { pos: [2.2, level(k, 2.2) + 0.3, edge(k, 2.2)], power: 0.6, fall: 0.9 }, glow: { radius: camera.px * 0.9, power: 0.12 * enter }, floor: 0 };
    },
    draw({ t, enter, pal }) {
      const tone = landTone(pal, pal.light ? 0.3 : 0.25);
      fields.forEach((b, k) => {
        // Neighbouring fields differ a little, like different crops.
        const c = mixRGB(mixRGB(tone, pal.accent, k % 2 ? 0.05 : 0.015), pal.canvas, k % 2 ? 0 : 0.12);
        b.reset().put(0, 0, 0, 1, 1, 1, NOROT, c, 0, 0.05);
        r.draw(b);
      });
      ridge.reset().put(0, -0.05, -5.1, 1, 1, 1, NOROT, landTone(pal, 0.75), 0, 0.05);
      r.draw(ridge);
      const scan = scanRow(t), pulse = smooth(Math.min(1, ((t / STEP) % 1) * 3.5)) * smooth((1 - ((t / STEP) % 1)) * 3.5);
      const rows = Math.round((0.38 + lit * 0.62) * ROWS);
      lips.reset();
      plants.reset();
      const leaf = mixRGB(pal.body, pal.deep, pal.light ? 0.9 : 0.6);
      for (let k = 0; k < ROWS; k++) {
        const on = k === scan ? pulse * enter : 0;
        for (let i = 0; i < 80; i++) {
          const a = -4.5 + i * 0.12, b = a + 0.125;
          const near = smooth((a + 1.2) / 2.2) * smooth((5.6 - a) / 1.4);
          line(lips, [a, level(k, a) + 0.006, edge(k, a)], [b, level(k, b) + 0.006, edge(k, b)], 0.015 + on * 0.012, mixRGB(pal.canvas, leaf, 0.55), on * near * 0.72);
        }
        cols.forEach((x, i) => {
          const near = smooth((x + 1.4) / 1.8);
          const found = match[k]![i]!;
          const glow = found ? Math.max(k < rows ? (pal.light ? 0.44 : 0.32) : 0, on * (pal.light ? 0.68 : 0.72)) * near : on * 0.12 * near;
          const s = (0.036 + 0.012 * on * (found ? 1 : 0)) * (0.55 + 0.45 * near) * enter;
          for (const d of [0.27, 0.56]) plants.put(x, level(k, x) + s * 0.8, edge(k, x) - d * DEPTH, s, s * 1.15, s, NOROT, leaf, glow, 0.2);
        });
      }
      r.draw(lips);
      r.draw(plants);
    },
  };
};

const STEP = 2.6;
/** The row being read, front to back. The first terrace sits below the frame, so it is skipped. */
const scanRow = (t: number) => 1 + (Math.floor(t / STEP) % (ROWS - 1));
