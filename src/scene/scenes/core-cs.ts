/** Core CS: inside a computer, seen as a landscape. Signals race along the board's traces into the processor. */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, seeded, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';

/** A unit box with softened edges (a superellipsoid); a lower `k` is squarer. */
export function slab(k = 0.18, seg = 28, rings = 16): Geo {
  const v: number[] = [], ix: number[] = [];
  const pw = (a: number, p: number) => Math.sign(a) * Math.abs(a) ** p;
  for (let r = 0; r <= rings; r++) {
    const a = (r / rings - 0.5) * Math.PI;
    for (let s = 0; s <= seg; s++) {
      const b = (s / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const n = [pw(ca, 2 - k) * pw(cb, 2 - k), pw(sa, 2 - k), pw(ca, 2 - k) * pw(sb, 2 - k)] as const;
      const l = Math.hypot(...n) || 1;
      v.push(pw(ca, k) * pw(cb, k) / 2, pw(sa, k) / 2, pw(ca, k) * pw(sb, k) / 2, n[0] / l, n[1] / l, n[2] / l);
      if (r < rings && s < seg) {
        const q = r * (seg + 1) + s;
        ix.push(q, q + seg + 1, q + 1, q + 1, q + seg + 1, q + seg + 2);
      }
    }
  }
  return { verts: new Float32Array(v), index: new Uint16Array(ix) };
}

type P2 = [number, number];
const Y = -0.42; // the board
const CPU: P2 = [1.95, -1.15];

/** A route from `from` to `to` that only turns in 45 degree steps: straight, diagonal, straight. */
function route(from: P2, to: P2, share: number): P2[] {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.min(Math.abs(dx), Math.abs(dz));
  const alongX = Math.abs(dx) > Math.abs(dz);
  const run = (alongX ? Math.abs(dx) : Math.abs(dz)) - d;
  const a: P2 = alongX ? [from[0] + Math.sign(dx) * run * share, from[1]] : [from[0], from[1] + Math.sign(dz) * run * share];
  return [from, a, [a[0] + Math.sign(dx) * d, a[1] + Math.sign(dz) * d], to];
}

export const coreCs: SceneFactory = (r) => {
  const rnd = seeded(11);
  const board = r.batch(terrain(22, 13, 48, 32, (x, z) => 0.012 * Math.sin(x * 2.3 + z) * Math.sin(z * 1.9)), 1);
  const soft = r.batch(slab(0.18, 20, 12), 90);
  const trace = bars(r, 500);
  const hot = bars(r, 200);
  const dot = r.batch(sphere(10, 7), 60);

  // Four sides of the processor, a few pins each, every trace running out to the edge of sight.
  const pins = [-0.4, -0.2, 0, 0.2, 0.4];
  const paths: P2[][] = [];
  pins.forEach((p, i) => {
    const o = i - 2;
    paths.push(route([-3.6 - rnd(), CPU[1] + o * 0.62 + 0.2], [CPU[0] - 0.7, CPU[1] + p], 0.6 + i * 0.04));
    paths.push(route([6 + rnd(), CPU[1] + o * 0.7], [CPU[0] + 0.7, CPU[1] + p], 0.35 + rnd() * 0.3));
    paths.push(route([CPU[0] + o * 0.75 - 0.2, 2.4], [CPU[0] + p, CPU[1] + 0.7], 0.4));
    paths.push(route([CPU[0] + o * 0.9 + 0.3, -6.5], [CPU[0] + p, CPU[1] - 0.7], 0.55));
  });
  const runs = paths.map((pts) => {
    const len = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]));
    return { pts, len, total: len.reduce((a, b) => a + b, 0), phase: rnd(), speed: 0.3 + rnd() * 0.1, rank: rnd() };
  });
  /** The point `d` world units along a run. */
  const at = (run: (typeof runs)[number], d: number): [number, number, number] => {
    let i = 0;
    while (i < run.len.length - 1 && d > run.len[i]!) d -= run.len[i++]!;
    const a = run.pts[i]!, b = run.pts[i + 1]!, k = clamp01(d / (run.len[i] || 1));
    return [a[0] + (b[0] - a[0]) * k, Y + 0.025, a[1] + (b[1] - a[1]) * k];
  };

  // Small chips like low buildings, and memory sticks standing in rows behind.
  const chips = [
    [3.45, -0.25, 0.55, 0.2, 0.42], [3.55, -2.3, 0.45, 0.45, 0.42], [0.45, -2.5, 0.36, 0.12, 0.36], [0.35, 0.15, 0.3, 0.09, 0.22],
    [-1.4, -3.3, 0.5, 0.12, 0.4], [-3, -2.4, 0.4, 0.1, 0.4], [4.6, -1.2, 0.4, 0.4, 0.4], [0.9, -3.2, 0.36, 0.34, 0.36], [-0.5, -4.6, 0.5, 0.2, 0.4], [4.4, -4.2, 0.6, 0.25, 0.5],
  ] as const;

  let goal = 0.35, share = 0.35;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - share) > 0.004,
    shot({ t, enter, frame }) {
      const narrow = frame.hw < 260;
      const camera = headerCamera(frame, t, { pitch: 0.36, yaw: -0.06, drop: 0.4, fog: [9.3, 13.6] });
      camera.yaw = -0.06 + Math.sin(t * 0.06) * 0.025;
      if (narrow) camera.cx -= camera.px * 0.25;
      return {
        camera,
        point: { pos: [CPU[0], Y + 0.75, CPU[1]], power: (0.75 + 0.35 * share) * enter, fall: 1.1 },
        glow: { radius: camera.px * 0.7, power: (0.13 + 0.07 * share) * enter },
        floor: 0,
      };
    },
    draw({ t, dt, enter, pal }) {
      share = approach(share, goal, 2.6, dt);
      const L = pal.light;
      board.reset().put(0, Y - 0.012, -2.5, 1, 1, 1, NOROT, L ? landTone(pal, 0.55) : mixRGB(pal.canvas, pal.deep, 0.22), 0, 0.1);
      r.draw(board, { alpha: L ? 1 : 0.65 });

      soft.reset();
      trace.reset();
      hot.reset();
      dot.reset();
      const stone = landTone(pal, L ? 0.08 : 0.75), far = landTone(pal, L ? 0.2 : 0.7);

      // Traces and the signals on them, then the processor they run into.
      let arrive = 0;
      runs.forEach((run, i) => {
        const on = run.rank < 0.4 + 0.6 * share;
        run.pts.slice(1).forEach((q, k) => {
          const p = run.pts[k]!;
          line(trace, [p[0], Y + 0.006, p[1]], [q[0], Y + 0.006, q[1]], 0.017, landTone(pal, L ? 0.05 : 0.9), on ? (p[0] < 0 ? 0.07 : 0.16) : 0);
        });
        // A solder pad at each bend.
        soft.put(run.pts[1]![0], Y + 0.008, run.pts[1]![1], 0.055, 0.02, 0.055, NOROT, stone, 0, 0.3);
        if (!on) return;
        // One pulse per trace, only the last 3.2 units before the processor, so it is seen arriving.
        const span = Math.min(3.2, run.total), cycle = span / run.speed + 1.4;
        const d = run.total - span + ((t + run.phase * cycle + i) % cycle) * run.speed;
        if (d >= run.total) {
          arrive += Math.max(0, 1 - (d - run.total) / 0.3);
          return;
        }
        const head = at(run, d);
        line(hot, at(run, d - 0.13), head, 0.022, pal.accent, 0.8);
        line(hot, at(run, d - 0.3), at(run, d - 0.13), 0.015, pal.accent, 0.4);
        const s = 0.032 * enter;
        dot.put(head[0], head[1], head[2], s, s, s, NOROT, pal.accent, 0.95, 0);
      });
      const pulse = Math.min(1, arrive / 3);
      const rise = 0.6 + 0.4 * enter;
      ([[1.4, 0.15, 0.075], [1.04, 0.16, 0.22], [0.7, 0.12, 0.35]] as const).forEach(([w, h, y], k) => {
        soft.put(CPU[0], Y + y * rise, CPU[1], w, h, w, NOROT, L && k === 1 ? mixRGB(stone, far, 0.8) : stone, 0, 0.5);
      });
      // Pins where the traces meet the package.
      for (const p of pins)
        for (const side of [-0.72, 0.72]) {
          soft.put(CPU[0] + p, Y + 0.025, CPU[1] + side, 0.06, 0.035, 0.12, NOROT, landTone(pal, L ? 0 : 0.95), 0, 0.6);
          soft.put(CPU[0] + side, Y + 0.025, CPU[1] + p, 0.12, 0.035, 0.06, NOROT, landTone(pal, L ? 0 : 0.95), 0, 0.6);
        }
      soft.put(CPU[0], Y + 0.41 * rise, CPU[1], 0.38, 0.04, 0.38, NOROT, pal.accent, (0.3 + 0.25 * share + 0.25 * pulse) * enter, 0.2);

      chips.forEach(([x, z, w, h, d], i) => {
        soft.put(x, Y + h / 2, z, w, h, d, NOROT, z < -2.4 ? far : stone, 0, 0.4);
        // A small status light on the chips that are "learned".
        if (i / chips.length < share) soft.put(x - w * 0.28, Y + h, z + d * 0.25, 0.05, 0.02, 0.05, NOROT, pal.accent, 0.6 * enter, 0);
      });
      // Memory sticks: two banks of thin tall boards with their chips.
      for (const [bx, bz, n] of [[3.0, -3.5, 4], [-0.2, -3.7, 3]] as const)
        for (let k = 0; k < n; k++) {
          const x = bx + k * 0.3, z = bz - k * 0.08;
          soft.put(x, Y + 0.26 * rise, z, 0.07, 0.5 * rise, 1.0, NOROT, far, 0, 0.35);
          soft.put(x, Y + 0.53 * rise, z + 0.3, 0.09, 0.05, 0.16, NOROT, stone, 0, 0.35);
        }
      r.draw(trace);
      r.draw(soft);
      r.draw(hot);
      r.draw(dot);
    },
  };
};
