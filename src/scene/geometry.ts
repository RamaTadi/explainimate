/** Procedural meshes: positions and normals interleaved (6 floats per vertex), plus indices. */
export interface Geo {
  verts: Float32Array;
  index: Uint16Array;
}
type V3 = [number, number, number];

const pack = (v: number[], i: number[]): Geo => ({ verts: new Float32Array(v), index: new Uint16Array(i) });
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function sphere(seg = 16, rings = 10): Geo {
  const v: number[] = [], ix: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const a = (r / rings) * Math.PI;
    for (let s = 0; s <= seg; s++) {
      const b = (s / seg) * Math.PI * 2;
      const n: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      v.push(...n, ...n);
      if (r < rings && s < seg) {
        const k = r * (seg + 1) + s;
        ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1);
      }
    }
  }
  return pack(v, ix);
}

/** A height field over x/z with normals taken from the slope. */
export function terrain(w: number, d: number, nx: number, nz: number, h: (x: number, z: number) => number): Geo {
  const v: number[] = [], ix: number[] = [];
  const e = w / nx;
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * w, z = (0.5 - j / nz) * d;
      const n = unit([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)]);
      v.push(x, h(x, z), z, ...n);
      if (i < nx && j < nz) {
        const k = j * (nx + 1) + i;
        ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
      }
    }
  return pack(v, ix);
}

/** A unit box, centred. */
export function box(): Geo {
  const v: number[] = [], ix: number[] = [];
  for (const [n, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]] as [V3, V3, V3][])
    for (const s of [1, -1]) {
      const k = v.length / 6;
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const)
        v.push(...([0, 1, 2].map((i) => (n[i]! * s + a[i]! * p + b[i]! * q * s) / 2) as V3), n[0] * s, n[1] * s, n[2] * s);
      ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  return pack(v, ix);
}

/** A cone or, with `top` above 0, a tapering column: base radius 1 at y = 0, height 1. */
export function cone(sides = 7, top = 0): Geo {
  const v: number[] = [], ix: number[] = [];
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = unit([c, 1 - top, s]);
    v.push(c, 0, s, ...n, c * top, 1, s * top, ...n);
    if (i < sides) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  return pack(v, ix);
}
