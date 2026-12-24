/** Think: raised tracks on two levels. A bead slows at each junction, chooses, and moves on. */
import { polygon, solid, sphere, tube } from '../geometry';
import { NOROT, axisAngle, clamp01, mixRGB, smooth, type SceneFactory } from '../kit';

type P = [number, number, number];
const A = 0.55; // height of the upper level
const NODES: P[] = [[-2.3, 0, 0.7], [-1.15, 0, 0.7], [-0.35, 0, -0.1], [-0.35, 0, 1.2], [0.75, A, -0.1], [0.85, 0, 1.2], [1.75, A, 0.75], [0.75, A, -1.15], [2.5, A, -1.15], [2.6, 0, 1.2], [-1.15, A, -0.95]];
const EDGES: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [4, 7], [7, 8], [5, 6], [5, 9], [10, 7], [2, 10]];
/** The walk visits different branches from the same junctions: several routes can work. */
const WALK = [0, 1, 2, 4, 6, 5, 3, 1, 2, 10, 7, 4, 6, 5, 9, 5, 3, 1, 0];

/** An L-shaped track with a rounded corner that also climbs between levels. */
function track(a: P, b: P): P[] {
  const out: P[] = [];
  const straight = Math.abs(a[0] - b[0]) < 0.01 || Math.abs(a[2] - b[2]) < 0.01;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, s = smooth(t);
    out.push(straight ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * t] : [a[0] + (b[0] - a[0]) * smooth(t * 1.35), a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * smooth(t * 1.35 - 0.35)]);
  }
  return out;
}

export const routes: SceneFactory = (r) => {
  const paths = new Map<string, P[]>();
  const tracks = EDGES.map(([i, j]) => {
    const p = track(NODES[i]!, NODES[j]!);
    paths.set(`${i}-${j}`, p);
    paths.set(`${j}-${i}`, [...p].reverse());
    return r.batch(tube(p, 0.055, 10), 1);
  });
  const hubs = r.batch(solid(polygon(28), [[0.25, 0.5], [0, 0.36], [0, -0.5]]), NODES.length);
  const posts = r.batch(solid(polygon(10), [[0, 0.5], [0, -0.5]]), NODES.length);
  const bead = r.batch(sphere(18, 12), 26);
  const up = axisAngle(1, 0, 0, -Math.PI / 2);
  const LEG = 2.5;
  const where = (t: number): P => {
    const n = WALK.length - 1, u = ((t / LEG) % n + n) % n, k = Math.floor(u);
    // Slow into the junction, wait there a moment, then commit.
    const f = smooth(clamp01((u - k) / 0.74)) * 24;
    const p = paths.get(`${WALK[k]}-${WALK[k + 1]}`)!, i = Math.min(23, Math.floor(f)), g = f - i, a = p[i]!, b = p[i + 1]!;
    return [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g];
  };
  return {
    shot({ t, enter, frame }) {
      const px = Math.min(frame.hw / 2.35, frame.hh / 1.25), p = where(t);
      return {
        camera: { cx: frame.cx, cy: frame.cy, px, dist: 8, pitch: 0.72, yaw: 0.42 + Math.sin(t * 0.1) * 0.07, fog: [8, 13] },
        point: { pos: [p[0], p[1] + 0.22, p[2]], power: 1.7 * enter, fall: 3.2 },
        glow: { radius: px * 1.2, power: 0.13 * enter },
      };
    },
    draw({ t, enter, pal }) {
      const drop = (1 - enter) * 0.5, here = where(t);
      tracks.forEach((b) => {
        b.reset().put(0, -drop, 0, 1, 1, 1, NOROT, mixRGB(pal.deep, pal.body, 0.55), 0, 0.5);
        r.draw(b);
      });
      hubs.reset();
      posts.reset();
      for (const n of NODES) {
        const d = Math.hypot(n[0] - here[0], n[1] - here[1], n[2] - here[2]);
        hubs.put(n[0], n[1] - drop, n[2], 0.17, 0.17, 0.13, up, pal.body, 0.35 * Math.exp(-d * d * 14), 0.6);
        if (n[1] > 0) posts.put(n[0], n[1] / 2 - drop - 0.05, n[2], 0.03, 0.03, n[1], up, pal.deep, 0, 0.2);
      }
      r.draw(hubs);
      r.draw(posts);
      bead.reset();
      for (let i = 25; i >= 0; i--) {
        const p = where(t - i * 0.055), s = i ? 0.062 * (1 - i / 27) : 0.105;
        bead.put(p[0], p[1] - drop + 0.03, p[2], s, s, s, NOROT, pal.accent, enter * (i ? 0.75 * (1 - i / 26) : 1), 0.4);
      }
      r.draw(bead);
    },
  };
};
