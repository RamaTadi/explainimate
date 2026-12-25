/** Home: a faint network of four layers. A pale pulse runs forward, a brighter one runs back, and every round the links learn a little. */
import { sphere } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, line } from '../land';

/** World position that the camera shows at header point (x, y) when it lies at depth z. */
const at = (x: number, y: number, z: number): [number, number, number] => {
  const k = 1 - z / 9;
  return [x * k, (y * k + 0.1 * z) / 0.995, z];
};
/** Layers left to right; the last one holds the nine subjects as a 3 x 3 grid in depth. */
const LAYER_X = [0.85, 1.8, 2.75, 3.7];
const rnd = seeded(5);
const NODES: { l: number; p: [number, number, number] }[] = [];
const sizes = [3, 4, 5];
sizes.forEach((n, l) => {
  for (let i = 0; i < n; i++) NODES.push({ l, p: [LAYER_X[l]! + (rnd() - 0.5) * 0.12, 0.5 + (0.86 * (i + 0.5)) / n + (rnd() - 0.5) * 0.04, -3.6 + rnd() * 2.2] });
});
const FIRST_LAST = NODES.length;
for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) NODES.push({ l: 3, p: [LAYER_X[3]!, 0.58 + 0.38 * j, -3.5 + 1.1 * k] });
/** Every node links to its two nearest neighbours in the next layer (the last layer only to two). */
const EDGES: [number, number][] = [];
for (let l = 0; l < 3; l++) {
  const from = NODES.map((n, i) => ({ n, i })).filter((o) => o.n.l === l), to = NODES.map((n, i) => ({ n, i })).filter((o) => o.n.l === l + 1);
  if (l < 2) from.forEach((a) => to.forEach((b) => EDGES.push([a.i, b.i])));
  else to.forEach((b, bi) => [bi % from.length, (bi * 2 + 1) % from.length].forEach((ai, k) => (k === 0 || ai !== bi % from.length) && EDGES.push([from[ai]!.i, b.i])));
}

const CYCLE = 14, ROUNDS = 5;
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

export const home: SceneFactory = (r) => {
  const links = bars(r, EDGES.length + 2), dots = r.batch(sphere(10, 7), NODES.length + 2);
  let goal = 0, lit = 0;
  /** On a phone the network is squeezed into the free space right of the title. */
  const mapX = (x: number, hw: number) => (hw < 260 ? 1.9 + (x - LAYER_X[0]!) * 0.6 : x);
  /** Pulse heads in layer units, and how far learning has come (0..1), at clock t. */
  const state = (t: number) => {
    const rounds = t / CYCLE, k = rounds % ROUNDS, u = k % 1;
    const fw = smooth(u / 0.38), bw = smooth((u - 0.5) / 0.38);
    const head = u < 0.5 ? -0.4 + fw * 3.8 : 3.4 - bw * 3.8;
    const on = (u > 0 && u < 0.4) || (u >= 0.5 && u < 0.9);
    const learn = (0.2 + 0.8 * clamp01((k + smooth((u - 0.5) / 0.4) * 0.6) / 4.4)) * (1 - smooth((k - 4.55) / 0.4));
    return { head, back: u >= 0.5, on, learn };
  };
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      const camera = headerCamera(frame, t * 0.5, { fog: [7, 17] });
      camera.yaw *= 0.4;
      const s = state(t);
      const x = LAYER_X[0]! + clamp01((s.head + 0.4) / 3.8) * (LAYER_X[3]! - LAYER_X[0]!);
      return {
        camera,
        point: { pos: at(mapX(x, frame.hw), 0.9, -2.6), power: 0.5 * enter * (s.on ? 1 : 0.6), fall: 1.4 },
        glow: { radius: camera.px * 0.55, power: 0.11 * enter },
        floor: 0,
      };
    },
    draw({ t, enter, frame, pal }) {
      const s = state(t), hw = frame.hw;
      const wire = mixRGB(pal.deep, pal.canvas, pal.light ? 0.15 : 0.3);
      const place = (i: number): [number, number, number] => at(mapX(NODES[i]!.p[0], hw), NODES[i]!.p[1], NODES[i]!.p[2]);
      const fwd = (c: number, w: number) => (s.on && !s.back ? bump(s.head, c, w) : 0);
      const bck = (c: number, w: number) => (s.on && s.back ? bump(s.head, c, w) : 0);
      links.reset();
      EDGES.forEach(([a, b], i) => {
        const l = NODES[a]!.l, c = l + 0.5, jitter = ((i * 37) % 7) / 40;
        const glow = Math.max(fwd(c + jitter, 0.55) * 0.3, bck(c - jitter, 0.55) * 0.6);
        const width = 0.007 + 0.009 * s.learn;
        line(links, place(a), place(b), width, wire, (0.06 + 0.22 * s.learn + glow) * enter);
      });
      r.draw(links);
      dots.reset();
      NODES.forEach((n, i) => {
        const [x, y, z] = place(i);
        const last = i >= FIRST_LAST, k = last ? clamp01(lit * 9 - (i - FIRST_LAST)) : 0;
        const glow = Math.max(fwd(n.l, 0.5) * 0.35, bck(n.l, 0.5) * 0.7);
        const sz = (0.026 + 0.012 * k) * (1 + 0.1 * glow) * smooth(enter * 2 - n.l / 4);
        dots.put(x, y, z, sz, sz, sz, NOROT, pal.deep, (last ? 0.25 + 0.6 * k : 0.2) + glow, 0);
      });
      r.draw(dots);
    },
  };
};
