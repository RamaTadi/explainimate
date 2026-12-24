/** Turns descriptions into meshes: terrain, trees, boxes, ribbons of light. */
import type { Kit, Mesh } from './gpu';
import { FFLOW, FPOINT, VBLOCK, VFLAT, VFLOW, VLAND, VSKY, VSTAR, VTREE, mote, sky, solid, water } from './glsl';
import { mix, type V3 } from './noise';
import type { Layer } from './place';

type Height = (x: number, z: number) => number;

export const skyLayer = (k: Kit, body: string): Layer => ({ prog: k.program(VSKY, sky(body)), mesh: k.mesh([0, 0, 0], [1]) });

/** Rows get further apart with distance, so detail is spent where the eye is. `slopeOf` takes the slope from another surface. */
export function land(k: Kit, nx: number, nz: number, zNear: number, zFar: number, half: (q: number) => number, h: Height, extra?: Height, slopeOf?: Height): Mesh {
  const W = nx + 1, n = W * (nz + 1), P = new Float32Array(n * 3), S = slopeOf ? new Float32Array(n * 3) : P, v = new Float32Array(n * 7), ix: number[] = [];
  for (let j = 0; j <= nz; j++) {
    const z = mix(zNear, zFar, Math.pow(j / nz, 1.35)), w = half(j / nz);
    for (let i = 0; i <= nx; i++) {
      const x = ((i / nx) * 2 - 1) * w, q = (j * W + i) * 3;
      P[q] = x;
      P[q + 1] = h(x, z);
      P[q + 2] = z;
      if (slopeOf) S.set([x, slopeOf(x, z), z], q);
    }
  }
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      // Slope from the neighbours, so each height is worked out only once.
      const c = j * W + i, l = (j * W + Math.max(0, i - 1)) * 3, r = (j * W + Math.min(nx, i + 1)) * 3, b = (Math.max(0, j - 1) * W + i) * 3, f = (Math.min(nz, j + 1) * W + i) * 3;
      const ax = S[r]! - S[l]!, ay = S[r + 1]! - S[l + 1]!, az = S[r + 2]! - S[l + 2]!, bx = S[b]! - S[f]!, by = S[b + 1]! - S[f + 1]!, bz = S[b + 2]! - S[f + 2]!;
      const x = az * by - ay * bz, y = ax * bz - az * bx, z = ay * bx - ax * by, m = Math.sign(y) / Math.hypot(x, y, z);
      v.set([P[c * 3]!, P[c * 3 + 1]!, P[c * 3 + 2]!, x * m, y * m, z * m, extra ? extra(P[c * 3]!, P[c * 3 + 2]!) : 0], c * 7);
      if (i < nx && j < nz) ix.push(c, c + 1, c + W, c + 1, c + W + 1, c + W);
    }
  return k.mesh(v, [3, 3, 1], { index: ix });
}
export const landLayer = (k: Kit, mesh: Mesh, surface: string, mist?: string, fog?: string, alpha?: string): Layer => ({ prog: k.program(VLAND, solid('in float vE;', surface, mist, fog, alpha)), mesh });

/** Each ring: radius, height, and the outward and upward parts of its normal. */
type Rings = [number, number, number, number][];
export const PINE: Rings = [[0.3, 0.12, 0.8, 0.5], [0.05, 0.55, 0.8, 0.5], [0.23, 0.38, 0.8, 0.5], [0.04, 0.78, 0.8, 0.5], [0.15, 0.62, 0.8, 0.5], [0, 1.05, 0.8, 0.5]];
export const CROWN: Rings = [[0.3, 0, 1, -0.2], [0.42, 0.25, 1, 0.1], [0.38, 0.5, 0.85, 0.5], [0.22, 0.75, 0.5, 0.85], [0, 0.86, 0, 1]];
/** `spots` holds x, y, z and size for every tree. */
export function forest(k: Kit, rings: Rings, sides: number, spots: number[], joined = false): Mesh {
  const v: number[] = [], ix: number[] = [], W = sides + 1;
  rings.forEach(([rad, y, nr, ny], j) => {
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = j * W + i;
      v.push(c * rad, y, s * rad, c * nr, ny, s * nr);
      if ((joined || j % 2 === 0) && j + 1 < rings.length && i < sides) ix.push(q, q + 1, q + W, q + 1, q + W + 1, q + W);
    }
  });
  return k.mesh(v, [3, 3], { index: ix, copies: spots });
}
export const treeLayer = (k: Kit, mesh: Mesh, surface: string, mist?: string): Layer => ({ prog: k.program(VTREE, solid('in vec2 vE;', surface, mist)), mesh });

const CUBE = (() => {
  const v: number[] = [];
  for (const axis of [0, 1, 2])
    for (const s of [-1, 1])
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) {
        const p = [0, 0, 0], n = [0, 0, 0];
        p[axis] = s / 2;
        p[(axis + 1) % 3] = a / 2;
        p[(axis + 2) % 3] = b / 2;
        n[axis] = s;
        v.push(p[0]!, p[1]! + 0.5, p[2]!, n[0]!, n[1]!, n[2]!);
      }
  return v;
})();
/** `list` holds x, y, z, random id, then width, height, depth, kind for every box. */
export const boxLayer = (k: Kit, list: number[], surface: string, move: string, mist?: string, fog?: string, alpha?: string): Layer => ({
  prog: k.program(VBLOCK + move, solid('in vec3 vL; flat in vec4 vI,vJ;', surface, mist, fog, alpha)),
  mesh: k.mesh(CUBE, [3, 3], { copies: list, copySizes: [4, 4] }),
});

export interface Path {
  pts: V3[];
  /** Metres. */
  width: number;
  id: number;
  /** Share learned at which it lights, 0..1. */
  at: number;
}
/** `look` = resting light, packets per metre, speed, tail length (higher is shorter). */
export function flowLayer(k: Kit, paths: Path[], look: [number, number, number, number], a: V3, b: V3, spark = 1): Layer {
  const v: number[] = [], ix: number[] = [];
  let base = 0;
  for (const p of paths) {
    let s = p.id * 40;
    p.pts.forEach((q, i) => {
      const u = p.pts[Math.max(0, i - 1)]!, w = p.pts[Math.min(p.pts.length - 1, i + 1)]!, t: V3 = [w[0] - u[0], w[1] - u[1], w[2] - u[2]], l = Math.hypot(...t) || 1;
      if (i) s += Math.hypot(q[0] - u[0], q[1] - u[1], q[2] - u[2]);
      for (const side of [-1, 1]) v.push(...q, t[0] / l, t[1] / l, t[2] / l, side, s, p.id, p.at, p.width);
      if (i + 1 < p.pts.length) {
        const c = base + i * 2;
        ix.push(c, c + 1, c + 2, c + 1, c + 3, c + 2);
      }
    });
    base += p.pts.length * 2;
  }
  return { prog: k.program(VFLOW, FFLOW), mesh: k.mesh(v, [3, 3, 4, 1], { index: ix }), vals: { uFlow: look, uColA: a, uColB: b, uSpark: spark } };
}

/** Points: x, y, z, then when it lights, size, tint, phase. */
export const starLayer = (k: Kit, pts: number[]): Layer => ({ prog: k.program(VSTAR, FPOINT), mesh: k.mesh(pts, [3, 4], { mode: 'points' }) });
export const moteLayer = (k: Kit, pts: number[], body: string, max?: number): Layer => ({ prog: k.program(mote(body, max), FPOINT), mesh: k.mesh(pts, [3, 4], { mode: 'points' }) });

/** `wave` = ripple sideways, ripple up and down, ripple size, shine when looking straight down. */
export const waterLayer = (k: Kit, wave: [number, number, number, number], deep: V3, body?: string): Layer => ({
  prog: k.program(VFLAT, water(body)),
  mesh: k.mesh([-400, 0, 40, 400, 0, 40, 400, 0, -400, -400, 0, 40, 400, 0, -400, -400, 0, -400], [3]),
  vals: { uWave: wave, uDeep: deep },
});
