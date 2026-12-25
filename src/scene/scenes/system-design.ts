/** System design: a city of servers. Requests reach the gateway, are spread across the towers, and come back. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';
import { slab } from './core-cs';

type P3 = [number, number, number];

const Y = -0.5; // the street
const GATE: P3 = [1.6, Y + 0.44, 0.15];
/** x, z, height, width. Near towers first: they are the ones requests are sent to, and they get floor lines. */
const TOWERS = [
  [0.55, -1.3, 0.62, 0.32], [1.2, -1.7, 1.0, 0.34], [2.15, -1.4, 0.8, 0.36], [2.8, -1.8, 1.24, 0.34], [3.45, -1.2, 0.66, 0.34],
  [0.15, -3.2, 0.8, 0.36], [0.9, -3.6, 1.3, 0.3], [1.75, -3.1, 1.52, 0.34], [2.45, -3.5, 1.0, 0.4], [3.6, -3.0, 1.45, 0.34], [4.3, -2.3, 1.0, 0.36],
  [-0.7, -5.4, 0.9, 0.5], [0.4, -5.8, 1.4, 0.4], [1.4, -5.2, 1.1, 0.46], [3.1, -5.6, 1.9, 0.4], [4.2, -5.1, 1.3, 0.5], [5.2, -4.6, 1.7, 0.45],
] as const;
const NEAR = 5;

export const systemDesign: SceneFactory = (r) => {
  const rnd = seeded(5);
  const street = r.batch(terrain(20, 10, 60, 40, (_, z) => -Math.max(0, z - 3.6) * 0.5), 1);
  const soft = r.batch(slab(0.09, 24, 12), 40);
  const trim = bars(r, 260);
  const hot = bars(r, 120);
  const dot = r.batch(sphere(10, 7), 40);

  // Roads into the gateway: from both sides and from the front.
  const roads: P3[][] = ([[-1.6, 0.55], [4.8, 0.45], [0.2, 1.7], [3.1, 1.7]] as const).map(([x, z]) => [
    [x, Y + 0.012, z], [GATE[0] + (x - GATE[0]) * 0.3, Y + 0.012, GATE[2] + 0.12], [GATE[0], Y + 0.012, GATE[2] + 0.06],
  ]);
  /** A thin arc from the gateway to the roof of tower i. */
  const hop = (i: number, u: number): P3 => {
    const [x, z, h] = TOWERS[i]!, end = Y + h + 0.03;
    return [GATE[0] + (x - GATE[0]) * u, GATE[1] + (end - GATE[1]) * u + Math.sin(u * Math.PI) * 0.34, GATE[2] + (z - GATE[2]) * u];
  };
  // Load balancing: each request takes the next tower in turn.
  const ORDER = [1, 3, 0, 4, 2];
  const CYCLE = 9, requests = ORDER.map((_, k) => ({ road: k % roads.length, offset: (k / ORDER.length) * CYCLE, jitter: rnd() }));

  let goal = 0.35, share = 0.35;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - share) > 0.004,
    shot({ t, enter, frame }) {
      const camera = headerCamera(frame, t, { pitch: 0.07, drop: 0.33, fog: [7.6, 16.2] });
      camera.yaw = Math.sin(t * 0.06) * 0.03;
      if (frame.hw < 260) camera.cx -= camera.px * 0.18;
      return {
        camera,
        point: { pos: [GATE[0], GATE[1] + 0.12, GATE[2] + 0.2], power: (0.5 + 0.35 * share) * enter, fall: 1.4 },
        glow: { radius: camera.px * 0.75, power: (0.14 + 0.08 * share) * enter },
        floor: 0,
      };
    },
    draw({ t, dt, enter, pal }) {
      share = approach(share, goal, 2.6, dt);
      const L = pal.light;
      street.reset().put(0, Y, -3, 1, 1, 1, NOROT, L ? landTone(pal, 0.45) : mixRGB(pal.canvas, pal.deep, 0.08), 0, 0.1);
      // Seen this low, the dark theme's rim light would turn the whole street grey.
      r.draw(street, { alpha: L ? 1 : 0.35 });

      soft.reset();
      trim.reset();
      hot.reset();
      dot.reset();
      const stone = landTone(pal, L ? 0 : 0.6), mid = landTone(pal, L ? 0.15 : 0.55), dark = landTone(pal, L ? 0 : 1);

      TOWERS.forEach(([x, z, full, w], i) => {
        const h = full * clamp01(enter * 1.5 - (i % 5) * 0.1);
        soft.put(x, Y + h / 2, z, w, h, w, NOROT, z < -4 ? mid : stone, 0, 0.45);
        // A cap on each roof, and floors on the near towers: lit floors grow with what is learned.
        soft.put(x, Y + h + 0.015, z, w * 0.55, 0.03, w * 0.55, NOROT, stone, 0, 0.4);
        // Antennas break up the skyline.
        if (i % 4 === 1) line(trim, [x, Y + h, z], [x, Y + h + 0.2, z], 0.018, dark, 0);
        if (i >= NEAR + 6) return;
        const floors = Math.floor(h / 0.16);
        for (let k = 1; k <= floors; k++) {
          const lit = (Math.sin(i * 12.9 + k * 4.7) * 0.5 + 0.5) < 0.35 + 0.65 * share;
          const y = Y + k * 0.16 - 0.05, a = x - w * 0.34, b = x + w * (i < NEAR && k % 3 === 0 ? 0.08 : 0.34);
          if (i < NEAR) line(trim, [a, y, z + w / 2], [b, y, z + w / 2], 0.018, dark, lit ? 0.45 : 0);
          else if (lit && k % 2 === 0) line(trim, [a, y, z + w / 2], [b, y, z + w / 2], 0.02, mid, 0.25);
        }
      });

      // The gateway: a low arch in front, with its light along the top.
      const rise = clamp01(enter * 1.4);
      for (const side of [-0.24, 0.24]) soft.put(GATE[0] + side, Y + 0.19 * rise, GATE[2], 0.13, 0.38 * rise, 0.2, NOROT, stone, 0, 0.5);
      soft.put(GATE[0], Y + 0.41 * rise, GATE[2], 0.68, 0.11, 0.24, NOROT, stone, 0, 0.5);
      line(hot, [GATE[0] - 0.22, Y + 0.41 * rise, GATE[2] + 0.125], [GATE[0] + 0.22, Y + 0.41 * rise, GATE[2] + 0.125], 0.035, pal.accent, 0.9 * enter);

      for (const road of roads)
        for (let k = 0; k < 2; k++) line(trim, road[k]!, road[k + 1]!, 0.016, dark, 0.14);
      // The routes to the near towers.
      for (let i = 0; i < NEAR; i++)
        for (let k = 0; k < 20; k++) line(trim, hop(i, k / 20), hop(i, (k + 1) / 20), 0.014, landTone(pal, L ? 0.3 : 0.7), (0.3 + 0.18 * share) * enter);

      requests.forEach((q, k) => {
        const run = t + q.offset + q.jitter * 0.4, s = run % CYCLE, turn = Math.floor(run / CYCLE);
        const tower = ORDER[(turn + k) % ORDER.length]!, road = roads[q.road]!;
        // In along the road (3.6 s), over to a tower (2.4 s), a short stay, and back again.
        let at: (d: number) => P3;
        if (s < 3.6) at = (d) => {
          const u = clamp01((s - d) / 3.6) * 2, j = Math.min(1, Math.floor(u)), a = road[j]!, b = road[j + 1]!;
          return [a[0] + (b[0] - a[0]) * (u - j), a[1] + 0.02, a[2] + (b[2] - a[2]) * (u - j)];
        };
        else if (s < 6) at = (d) => hop(tower, clamp01((s - 3.6 - d) / 2.4));
        else if (s < 6.6) return;
        else at = (d) => hop(tower, 1 - clamp01((s - 6.6 - d) / 2.4));
        const head = at(0), size = 0.034 * enter * Math.min(1, s * 2, (CYCLE - s) * 2);
        line(hot, at(0.18), head, 0.022, pal.accent, 0.75);
        line(hot, at(0.42), at(0.18), 0.014, pal.accent, 0.4);
        dot.put(head[0], head[1], head[2], size, size, size, NOROT, pal.accent, 0.95, 0);
      });
      r.draw(soft);
      r.draw(trim);
      r.draw(hot);
      r.draw(dot);
    },
  };
};
