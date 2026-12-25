/** AWS: three islands above a sea of clouds, each with its own servers: regions, linked. */
import { sphere, terrain, type Geo } from '../geometry';
import { NOROT, approach, axisAngle, clamp01, mixRGB, seeded, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone, line } from '../land';
import { slab } from './core-cs';

type P3 = [number, number, number];

/** A floating rock: a nearly flat top of radius about 1 at y = 0, narrowing to a ragged foot at y = -1. */
function island(seed: number, seg = 64, rings = 24): Geo {
  const rnd = seeded(seed), ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  const point = (i: number, j: number): P3 => {
    const a = (i / seg) * Math.PI * 2, u = j / rings; // u: 0 centre of the top, 0.4 rim, 1 foot
    const edge = 1 + 0.13 * Math.sin(a * 3 + ph[0]!) + 0.08 * Math.sin(a * 5 + ph[1]!) + 0.04 * Math.sin(a * 11 + ph[2]!);
    const side = Math.max(0, (u - 0.4) / 0.6);
    const rad = edge * (u < 0.4 ? u / 0.4 : (1 - side) ** 0.7 * (1 + 0.14 * Math.sin(a * 9 + side * 13) * side) + 0.04);
    const y = u < 0.4 ? 0.04 * Math.sin(a * 4 + u * 17) * u - 0.06 * (u / 0.4) ** 6 : -0.06 - side * 0.94 + 0.05 * Math.sin(a * 13 + side * 21) * side;
    return [Math.cos(a) * rad, y, Math.sin(a) * rad];
  };
  const v: number[] = [], ix: number[] = [];
  for (let j = 0; j <= rings; j++)
    for (let i = 0; i <= seg; i++) {
      const p = point(i, j), e = point(i + 1, j), w = point(i - 1, j), s = point(i, Math.min(rings, j + 1)), n = point(i, Math.max(0, j - 1));
      const a = [e[0] - w[0], e[1] - w[1], e[2] - w[2]], b = [s[0] - n[0], s[1] - n[1], s[2] - n[2]];
      const m = j === 0 ? [0, 1, 0] : [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
      const l = Math.hypot(...m) || 1;
      v.push(...p, m[0]! / l, m[1]! / l, m[2]! / l);
      if (i < seg && j < rings) {
        const k = j * (seg + 1) + i;
        ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1);
      }
    }
  return { verts: new Float32Array(v), index: new Uint16Array(ix) };
}

/** A soft, heaped cloud top: many round puffs. */
function cloud(seed: number, w: number, d: number, nx: number, nz: number): Geo {
  const rnd = seeded(seed);
  const puffs = Array.from({ length: 230 }, () => [(rnd() - 0.5) * w, (rnd() - 0.5) * d, 0.3 + rnd() * rnd() * 0.75] as const);
  return terrain(w, d, nx, nz, (x, z) => {
    let sum = 0;
    for (const [px, pz, rad] of puffs) {
      const q = 1 - ((x - px) ** 2 + (z - pz) ** 2) / (rad * rad);
      if (q > 0) sum += (q * q * rad * 0.46) ** 3;
    }
    return Math.cbrt(sum);
  });
}

/** x, height of the top, z, radius. */
const ISLANDS = [[0.95, -0.22, -0.2, 0.55], [2.95, -0.04, -0.7, 0.62], [1.95, 0.24, -2.8, 0.66]] as const;
/** Server blocks on an island: offset x, offset z, height (in island radii). */
const BLOCKS = [
  [[-0.38, 0.05, 0.62], [0.02, -0.2, 0.9], [0.4, 0.1, 0.5]],
  [[-0.42, -0.05, 0.55], [-0.08, 0.2, 0.42], [0.1, -0.3, 0.95], [0.45, 0.1, 0.68]],
  [[-0.35, 0, 0.75], [0.05, 0.1, 0.55], [0.42, -0.15, 0.85]],
] as const;

export const aws: SceneFactory = (r) => {
  const rocks = ISLANDS.map((_, i) => r.batch(island(31 + i * 7), 1));
  const sea = [cloud(3, 15, 9, 120, 76), cloud(8, 15, 8, 100, 60), cloud(15, 15, 7, 84, 48)].map((g) => r.batch(g, 1));
  const soft = r.batch(slab(0.12, 16, 10), 24);
  const trim = bars(r, 200);
  const hot = bars(r, 60);
  const dot = r.batch(sphere(10, 7), 24);

  // The top of the middle block of each island, and arcs between them.
  const tops: P3[] = ISLANDS.map(([x, y, z, rad], i) => {
    const b = BLOCKS[i]![i === 1 ? 2 : 1]!;
    return [x + b[0] * rad, y + b[2] * rad, z + b[1] * rad];
  });
  const LINKS = [[0, 1, 0.42], [1, 2, 0.4], [2, 0, 0.34]] as const;
  const arc = (k: number, u: number): P3 => {
    const [from, to, lift] = LINKS[k]!, a = tops[from]!, b = tops[to]!;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * lift, a[2] + (b[2] - a[2]) * u];
  };

  let goal = 0.35, share = 0.35;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - share) > 0.004,
    shot({ t, enter, frame }) {
      const narrow = frame.hw < 260;
      const camera = headerCamera(frame, t, { pitch: 0.15, drop: 0.4, fog: [8.9, 15.8] });
      camera.yaw = Math.sin(t * 0.06) * 0.035;
      if (narrow) {
        camera.cx -= camera.px * 0.42;
        camera.px *= 0.88;
      }
      return {
        camera,
        point: { pos: [1.95, 0.55, -0.6], power: (0.45 + 0.35 * share) * enter, fall: 0.9 },
        glow: { radius: camera.px * 1.0, power: (0.1 + 0.08 * share) * enter },
        floor: 0,
      };
    },
    draw({ t, dt, enter, pal }) {
      share = approach(share, goal, 2.6, dt);
      const L = pal.light;
      const rock = L ? mixRGB(pal.deep, pal.body, 0.35) : mixRGB(pal.canvas, pal.deep, 0.8), stone = L ? mixRGB(pal.deep, pal.body, 0.25) : landTone(pal, 0.9);
      soft.reset();
      trim.reset();
      hot.reset();
      dot.reset();

      ISLANDS.forEach(([x, y, z, rad], i) => {
        const lift = y + Math.sin(t * 0.25 + i * 2) * 0.012 - (1 - enter) * (0.2 + i * 0.08);
        rocks[i]!.reset().put(x, lift, z, rad, rad * 1.2, rad * 0.8, axisAngle(0, 1, 0, i), rock, 0, 0.15);
        r.draw(rocks[i]!);
        BLOCKS[i]!.forEach(([ox, oz, oh], k) => {
          const w = rad * 0.3, h = oh * rad, bx = x + ox * rad, bz = z + oz * rad;
          soft.put(bx, lift + h / 2, bz, w, h, w, NOROT, stone, 0, 0.5);
          // Status strips; more of them glow as more is learned.
          for (let j = 1; j * 0.095 < h - 0.02; j++) {
            const lit = (Math.sin(i * 7.1 + k * 12.9 + j * 4.7) * 0.5 + 0.5) < 0.35 + 0.65 * share;
            const sy = lift + j * 0.095;
            line(trim, [bx - w * 0.3, sy, bz + w / 2], [bx + w * 0.3, sy, bz + w / 2], 0.018, stone, lit ? 0.7 * enter : 0);
          }
        });
      });

      LINKS.forEach((_, k) => {
        for (let j = 0; j < 30; j++) line(trim, arc(k, j / 30), arc(k, (j + 1) / 30), 0.014, landTone(pal, 0.3), (0.28 + 0.2 * share) * enter);
        // One signal each way, half a turn apart.
        for (const way of [1, -1]) {
          if (way < 0 && share < 0.2 + k * 0.25) continue;
          const u = (t * 0.15 + k * 0.33 + (way < 0 ? 0.5 : 0)) % 1;
          const at = (d: number) => arc(k, way > 0 ? clamp01(u - d) : 1 - clamp01(u - d));
          const head = at(0), size = 0.044 * enter * Math.min(1, u * 9, (1 - u) * 9);
          line(hot, at(0.1), head, 0.022, pal.accent, 0.75);
          line(hot, at(0.22), at(0.1), 0.014, pal.accent, 0.4);
          dot.put(head[0], head[1], head[2], size, size, size, NOROT, pal.accent, 0.95, 0);
        }
      });
      r.draw(soft);
      r.draw(trim);
      r.draw(hot);
      r.draw(dot);

      // The cloud sea, last: a solid floor, then two thinner veils that swallow the islands' feet.
      const white = L ? mixRGB(pal.body, pal.deep, 0.55) : mixRGB(pal.canvas, pal.deep, 0.45);
      ([[-0.86, -2.2, 0.95], [-0.73, -1.5, 0.6], [-0.65, -0.5, 0.4]] as const).forEach(([y, z, alpha], i) => {
        sea[i]!.reset().put(Math.sin(t * (0.035 + i * 0.012) + i * 2) * 0.45, y, z, 1, 1, 1, NOROT, white, 0, 0);
        r.draw(sea[i]!, { alpha });
      });
    },
  };
};
