/** Home: a faint network of four layers spread softly across the header. A pale pulse runs forward, a brighter one runs back, and every round the links learn a little. */
import { sphere } from '../geometry';
import { NOROT, approach, clamp01, lerp, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, line } from '../land';

/** World position that the camera shows at header point (x, y) when it lies at depth z. */
const at = (x: number, y: number, z: number): [number, number, number] => {
  const k = 1 - z / 9;
  return [x * k, (y * k + 0.1 * z) / 0.995, z];
};
/** Layer positions across the header, -1 = left edge, 1 = right edge. */
const LAYER_U = [-0.78, -0.24, 0.3, 0.8];
const rnd = seeded(5);
/** u, v are header fractions; z is depth. */
const NODES: { l: number; u: number; v: number; z: number }[] = [];
[4, 6, 6].forEach((n, l) => {
  for (let i = 0; i < n; i++) NODES.push({ l, u: LAYER_U[l]! + (rnd() - 0.5) * 0.1, v: -0.75 + (1.6 * (i + 0.5)) / n + (rnd() - 0.5) * 0.08, z: -3.4 + rnd() * 2.2 });
});
const FIRST_LAST = NODES.length;
/** The nine subjects, a 3 x 3 grid that leans into the depth. */
for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) NODES.push({ l: 3, u: LAYER_U[3]! + (k - 1) * 0.04, v: -0.3 + 0.6 * j, z: -3.7 + 1.2 * k });
const EDGES: [number, number][] = [];
const ofLayer = (l: number) => NODES.map((n, i) => ({ n, i })).filter((o) => o.n.l === l).map((o) => o.i);
for (let l = 0; l < 3; l++) {
  const from = ofLayer(l), to = ofLayer(l + 1);
  if (l < 2) from.forEach((a) => to.forEach((b) => EDGES.push([a, b])));
  else to.forEach((b, bi) => [bi % from.length, (bi * 2 + 1) % from.length].forEach((ai, k, arr) => (k === 0 || ai !== arr[0]) && EDGES.push([from[ai]!, b])));
}

const CYCLE = 12, ROUNDS = 5;
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

export const home: SceneFactory = (r) => {
  const links = bars(r, EDGES.length + 2), dots = r.batch(sphere(10, 7), NODES.length + 2);
  let goal = 0, lit = 0;
  /** Pulse head in layer units, which way it runs, and how far learning has come (0..1), at clock t. */
  const state = (t: number) => {
    const rounds = t / CYCLE, k = rounds % ROUNDS, u = k % 1;
    const fw = smooth(u / 0.36), bw = smooth((u - 0.5) / 0.36);
    const head = u < 0.5 ? -0.5 + fw * 4 : 3.5 - bw * 4;
    const on = (u > 0 && u < 0.4) || (u >= 0.5 && u < 0.9);
    const learn = (0.15 + 0.85 * clamp01((k + smooth((u - 0.5) / 0.4) * 0.6) / 4.4)) * (1 - smooth((k - 4.55) / 0.4));
    return { head, back: u >= 0.5, on, learn };
  };
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 2.4, dt);
      const camera = headerCamera(frame, t * 0.5, { fog: [8, 19] });
      camera.yaw *= 0.4;
      const s = state(t), px = camera.px, W = frame.hw / px;
      const u = lerp(LAYER_U[0]!, LAYER_U[3]!, clamp01((s.head + 0.5) / 4));
      return {
        camera,
        point: { pos: at(u * W, 0.42, -2.6), power: 0.45 * enter * (s.on ? 1 : 0.5), fall: 1.2 },
        glow: { radius: px * 1.1, power: 0.07 * enter },
        floor: 0,
      };
    },
    draw({ t, enter, frame, pal, }) {
      const s = state(t), light = pal.light;
      const px = Math.max(frame.hh / 1.25, frame.hw / 4.6), W = frame.hw / px, H = frame.hh / px;
      const phone = frame.hw < 260;
      // Fainter behind the headline on the left and where the header melts into the page below.
      const seen = (u: number, v: number) => lerp(phone ? 0.55 : 0.3, 1, smooth((u + 0.95) / 1.4)) * smooth((v + 0.95) / 0.7);
      const place = (n: { u: number; v: number; z: number }) => at(n.u * W, 0.42 + n.v * H * 1.45, n.z);
      const ink = mixRGB(pal.deep, pal.accent, light ? 0.45 : 0.3);
      const lead = (c: number, w: number, back: boolean) => (s.on && s.back === back ? bump(s.head, c, w) : 0);
      links.reset();
      EDGES.forEach(([a, b], i) => {
        const A = NODES[a]!, B = NODES[b]!, c = A.l + 0.5, jitter = ((i * 37) % 7) / 50;
        const f = lead(c + jitter, 0.5, false), k = lead(c - jitter, 0.55, true);
        const vis = seen((A.u + B.u) / 2, (A.v + B.v) / 2);
        const str = (light ? 0.5 : 0.3) + (light ? 0.3 : 0.3) * s.learn;
        const a2 = clamp01((str + f * 0.3 + k * 0.5) * vis * enter);
        const col = mixRGB(pal.canvas, light ? mixRGB(ink, pal.shadow, 0.35) : ink, a2);
        const width = (phone ? 0.018 : 0.013) * (1 + 1.2 * s.learn) * (1 + 0.8 * k + 0.3 * f);
        line(links, place(A), place(B), width, col, clamp01(k * 0.7 * vis + f * 0.25 * vis) * enter);
      });
      r.draw(links);
      dots.reset();
      NODES.forEach((n, i) => {
        const last = i >= FIRST_LAST, kk = last ? clamp01(lit * 9 - (i - FIRST_LAST)) : 0;
        const f = lead(n.l, 0.45, false), k = lead(n.l, 0.5, true);
        const vis = seen(n.u, n.v) * smooth(enter * 2 - n.l / 4);
        const [x, y, z] = place(n);
        const pulse = f * 0.3 + k * 0.7;
        const sz = (phone ? 0.075 : 0.062) * (last ? 1 + 0.55 * kk : 1) * (1 + 0.35 * pulse);
        // Unlit subjects stay dim; lit ones take the accent and glow.
        const base = last ? 0.45 + 0.5 * kk : 0.62;
        const col = mixRGB(pal.canvas, ink, clamp01(base * vis));
        const emit = last ? clamp01((1.0 * kk + pulse * 0.6) * (0.6 + 0.4 * vis)) : clamp01(pulse * 0.8 * vis);
        dots.put(x, y, z, sz, sz, sz, NOROT, col, emit, 0.1);
      });
      r.draw(dots);
    },
  };
};
