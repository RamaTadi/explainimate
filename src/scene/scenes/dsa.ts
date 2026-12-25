/** Data structures and algorithms: one binary tree on a low hill. A light walks from the root down to a leaf, node by node. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';

type P3 = [number, number, number];
const LEVELS = 5, BITS = 5;
const ROOT: P3 = [2.5, -0.12, -0.6];
const STEPS = 9, WALK = 0.75, REST = 3.5;

export const dsa: SceneFactory = (r) => {
  const rnd = seeded(7);
  const hill = (x: number, z: number) =>
    -0.95 + 0.54 * Math.exp(-((x - ROOT[0]) ** 2 / 2.2 + (z - ROOT[2]) ** 2 / 1.4)) + 0.05 * Math.sin(x * 2.3 + z) * Math.sin(z * 2 - x * 0.6) - Math.max(0, z - 0.9) * 0.4;
  const MID = -0.8;
  const ground = r.batch(terrain(17, 5.4, 190, 80, (x, z) => hill(x, z + MID)), 1);
  const ridges = [0, 1].map((k) =>
    r.batch(terrain(18, 2.2, 160, 18, (x, z) => (0.4 + 0.2 * Math.sin(x * (0.75 + k * 0.3) + k * 3) + 0.1 * Math.sin(x * 2 + k)) * Math.exp(-z * z * 1.6) + 0.015 * Math.sin(x * 8 + z * 5)), 1),
  );
  // Heap numbering: node i has children 2i and 2i + 1. Level 0 is the root.
  const nodes: P3[] = [];
  const level = (i: number) => Math.floor(Math.log2(i));
  const YS = [0.02, 0.4, 0.7, 0.93, 1.1];
  const SPREAD = [0, 0.78, 0.42, 0.22, 0.11];
  nodes[1] = [ROOT[0], YS[0]!, ROOT[2]];
  for (let i = 2; i < 1 << LEVELS; i++) {
    const l = level(i), p = nodes[i >> 1]!, side = i & 1 ? 1 : -1;
    // Branches also reach forwards and back, so the crown has some body.
    const turn = (i >> 1) & 1 ? 1 : -1;
    nodes[i] = [p[0] + side * SPREAD[l]! + (rnd() - 0.5) * 0.04, YS[l]! + (rnd() - 0.5) * 0.07, p[2] + side * turn * (0.34 - l * 0.05)];
  }
  /** A branch leaves its parent upwards, then turns out to the child. */
  const bend = (a: P3, b: P3, u: number): P3 => {
    const c: P3 = [a[0] + (b[0] - a[0]) * 0.12, a[1] + (b[1] - a[1]) * 0.75, (a[2] + b[2]) / 2];
    const v = 1 - u;
    return [0, 1, 2].map((k) => v * v * a[k]! + 2 * v * u * c[k]! + u * u * b[k]!) as P3;
  };
  const branches = nodes.map((b, i) => (i < 2 ? [] : Array.from({ length: STEPS + 1 }, (_, s) => bend(nodes[i >> 1]!, b, s / STEPS))));
  const trunk: P3[] = Array.from({ length: STEPS + 1 }, (_, s) => [ROOT[0] + 0.05 * Math.sin((s / STEPS) * Math.PI), ROOT[1] - 0.42 + (nodes[1]![1] - ROOT[1] + 0.42) * (s / STEPS), ROOT[2]]);
  const wood = bars(r, 30 * STEPS + STEPS);
  const trail = bars(r, BITS * STEPS);
  const dots = r.batch(sphere(10, 8), 64);
  const leaves = Array.from({ length: 16 }, (_, k) => 16 + k);
  /** The order in which leaves light as more is learned. */
  const order = [5, 10, 2, 13, 7, 0, 15, 9, 4, 11, 1, 14, 6, 8, 3, 12];
  const walks = [11, 3, 14, 6, 9, 0, 12, 5];
  let goal = 0, lit = 0;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 1.8, dt);
      const camera = headerCamera(frame, t, { pitch: 0.13, drop: 0.42, fog: [8, 16.5] });
      if (frame.hw < 260) {
        camera.px *= 0.86;
        camera.cx -= camera.px * 0.65;
      }
      return { camera, point: { pos: [ROOT[0], 0.55, 0], power: 0.55 * enter, fall: 1.1 }, glow: { radius: camera.px * 1.2, power: (0.1 + 0.08 * lit) * enter }, floor: 0 };
    },
    draw({ t, enter, pal }) {
      ground.reset().put(0, 0, MID, 1, 1, 1, NOROT, landTone(pal, pal.light ? 0.08 : 0.2), 0, 0.1);
      r.draw(ground);
      ridges.forEach((b, k) => {
        b.reset().put(0, -0.92 + k * 0.06, -3.6 - k * 2, 1, 1, 1, NOROT, landTone(pal, 0.4 + k * 0.3), 0, 0.05);
        r.draw(b);
      });
      const bark = pal.light ? mixRGB(pal.deep, pal.shadow, 0.08) : pal.body;
      /** The tree grows out of the hill as the page arrives. */
      const grown = (l: number) => smooth(enter * (LEVELS + 1.5) - l);
      wood.reset();
      for (let s = 0; s < STEPS; s++) line(wood, trunk[s]!, trunk[s + 1]!, 0.085 - s * 0.003, bark);
      branches.forEach((path, i) => {
        if (i < 2) return;
        const l = level(i), g = grown(l);
        for (let s = 0; s < STEPS && s < g * STEPS; s++) line(wood, path[s]!, path[s + 1]!, 0.062 - l * 0.0125 + (1 - s / STEPS) * 0.008, bark);
      });
      r.draw(wood);

      // One walk: BITS - 1 branches from the root to a leaf, then a short rest.
      const span = (LEVELS - 1) * WALK + REST;
      const turn = Math.floor(t / span), u = (t - turn * span) / WALK;
      const leaf = 16 + walks[turn % walks.length]!;
      const route = [1, leaf >> 3, leaf >> 2, leaf >> 1, leaf];
      const fade = 1 - smooth((t - turn * span - span + 0.8) / 0.8);
      const reached = Math.min(LEVELS - 1, u);
      trail.reset();
      dots.reset();
      for (let j = 1; j < LEVELS; j++) {
        const path = branches[route[j]!]!;
        for (let s = 0; s < STEPS; s++) if (j - 1 + (s + 1) / STEPS <= reached) line(trail, path[s]!, path[s + 1]!, 0.074 - j * 0.0125, pal.accent, (pal.light ? 0.54 : 0.8) * fade * enter);
      }
      r.draw(trail);
      const known = Math.round((0.38 + lit * 0.62) * leaves.length);
      const rank = new Map(order.map((leafIndex, k) => [16 + leafIndex, k]));
      nodes.forEach((p, i) => {
        const l = level(i), on = route[l] === i && reached >= l - 0.02;
        const isLeaf = l === LEVELS - 1;
        const learned = isLeaf && rank.get(i)! < known;
        const size = (isLeaf ? 0.05 : 0.062 - l * 0.004) * grown(l) * (on ? 1.2 : 1);
        const glow = on ? 0.35 + (pal.light ? 0.3 : 0.57) * fade : learned ? (pal.light ? 0.48 : 0.42) : 0;
        dots.put(p[0], p[1], p[2], size, size, size, NOROT, on || learned ? bark : mixRGB(bark, pal.canvas, 0.15), glow * enter, 0.3);
      });
      // The walking light itself.
      if (u < LEVELS - 1) {
        const j = Math.floor(u) + 1, k = smooth(u - j + 1);
        const [x, y, z] = bend(nodes[route[j - 1]!]!, nodes[route[j]!]!, k);
        dots.put(x, y, z + 0.03, 0.07 * enter, 0.07 * enter, 0.07 * enter, NOROT, pal.accent, pal.light ? 0.78 : 0.92, 0.2);
      }
      r.draw(dots);
    },
  };
};
