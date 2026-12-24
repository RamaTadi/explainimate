/** Home: scattered facts settle into a connected constellation; one pulse of light travels it. */
import { sphere, solid, polygon } from '../geometry';
import { NOROT, clamp01, faceTo, lerp, mixRGB, seeded, smooth, type SceneFactory } from '../kit';

type P = [number, number, number];
export const constellation: SceneFactory = (r) => {
  const rnd = seeded(11);
  const N = 46;
  const nodes: { p: P; from: P; s: number; late: number }[] = [];
  // Best-candidate sampling gives an even, organic spread without overlaps.
  for (let i = 0; i < N; i++) {
    let best: P = [0, 0, 0], score = -1;
    for (let k = 0; k < 14; k++) {
      const a = rnd() * 6.283, q = Math.sqrt(rnd());
      const c: P = [Math.cos(a) * q * 2.3, Math.sin(a) * q * 0.95, (rnd() - 0.5) * 1.9];
      const d = Math.min(9, ...nodes.map((n) => Math.hypot(n.p[0] - c[0], n.p[1] - c[1], (n.p[2] - c[2]) * 0.7)));
      if (d > score) { score = d; best = c; }
    }
    nodes.push({ p: best, from: [best[0] * 1.5 + (rnd() - 0.5) * 3, best[1] * 1.6 + (rnd() - 0.5) * 2, best[2] + (rnd() - 0.5) * 3], s: 0.035 + Math.pow(rnd(), 2.6) * 0.13, late: rnd() * 0.4 });
  }
  const links: [number, number][] = [];
  const near: number[][] = nodes.map(() => []);
  const link = (a: number, b: number) => {
    if (near[a]!.includes(b)) return;
    links.push([a, b]);
    near[a]!.push(b);
    near[b]!.push(a);
  };
  nodes.forEach((n, i) => {
    const order = nodes.map((m, j) => [Math.hypot(n.p[0] - m.p[0], n.p[1] - m.p[1], n.p[2] - m.p[2]), j] as const).sort((a, b) => a[0] - b[0]);
    link(i, order[1]![1]);
    link(i, order[2]![1]);
    if (i % 3 === 0) link(i, order[3]![1]);
  });
  // The pulse walks a fixed route, avoiding the node it just left.
  const path = [0];
  for (let i = 0; i < 60; i++) {
    const at = path[path.length - 1]!, prev = path[path.length - 2];
    const opts = near[at]!.filter((n) => n !== prev);
    path.push((opts.length ? opts : near[at]!)[Math.floor(rnd() * Math.max(1, opts.length))]!);
  }
  const dust = Array.from({ length: 40 }, () => [(rnd() - 0.5) * 7, (rnd() - 0.5) * 3, (rnd() - 0.5) * 4, rnd() * 6.28] as const);

  const balls = r.batch(sphere(20, 14), N + 1);
  const motes = r.batch(sphere(6, 4), dust.length);
  const rods = r.batch(solid(polygon(6), [[0, 0.5], [0, -0.5]]), links.length);
  let pulse: P = [0, 0, 0];

  return {
    shot({ t, frame, enter }) {
      const px = Math.min(frame.hw / 2.5, frame.hh / 0.95);
      const leg = (t * 0.42) % (path.length - 1), k = Math.floor(leg), f = smooth(leg - k);
      const a = nodes[path[k]!]!.p, b = nodes[path[k + 1]!]!.p;
      pulse = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
      return {
        camera: { cx: frame.cx, cy: frame.cy, px, dist: 7, pitch: 0.1 + Math.sin(t * 0.11) * 0.05, yaw: Math.sin(t * 0.13) * 0.34, fog: [6.2, 10] },
        point: { pos: pulse, power: 1.5 * enter, fall: 7 },
        glow: { radius: px * 1.5, power: 0.13 * enter },
      };
    },
    draw({ t, enter, pal }) {
      const at = nodes.map((n): P => {
        const e = smooth((enter - n.late * 0.6) / (1 - n.late * 0.6));
        return [lerp(n.from[0], n.p[0], e), lerp(n.from[1], n.p[1], e), lerp(n.from[2], n.p[2], e)];
      });
      balls.reset();
      nodes.forEach((n, i) => {
        const p = at[i]!, d = Math.hypot(p[0] - pulse[0], p[1] - pulse[1], p[2] - pulse[2]);
        const s = n.s * (0.4 + 0.6 * enter) * (1 + 0.18 * Math.exp(-d * d * 30));
        balls.put(...p, s, s, s, NOROT, mixRGB(pal.deep, pal.body, clamp01(n.s * 9)), 0.75 * Math.exp(-d * d * 26) * enter, 0.65);
      });
      balls.put(...pulse, 0.032, 0.032, 0.032, NOROT, pal.accent, enter, 0);
      r.draw(balls);
      rods.reset();
      const grow = smooth((enter - 0.55) / 0.45);
      if (grow > 0)
        for (const [i, j] of links) {
          const a = at[i]!, b = at[j]!, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
          rods.put((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0.011, 0.011, l * grow, faceTo(dx / l, dy / l, dz / l), pal.deep, 0, 0.2);
        }
      r.draw(rods);
      motes.reset();
      for (const [x, y, z, ph] of dust) motes.put(x + Math.sin(t * 0.1 + ph) * 0.15, y + Math.cos(t * 0.13 + ph) * 0.12, z, 0.011, 0.011, 0.011, NOROT, pal.body, 0, 0);
      r.draw(motes);
    },
  };
};
