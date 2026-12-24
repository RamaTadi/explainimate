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

export interface OutlinePoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
}
export function polygon(sides: number, radius = 1): OutlinePoint[] {
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return { x: Math.cos(a) * radius, y: Math.sin(a) * radius, nx: Math.cos(a), ny: Math.sin(a) };
  });
}
export function roundedRect(w: number, h: number, r: number, steps = 6): OutlinePoint[] {
  const out: OutlinePoint[] = [];
  const corners: [number, number, number][] = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [cx, cy, q] of corners)
    for (let i = 0; i <= steps; i++) {
      const a = ((q + i / steps) * Math.PI) / 2;
      out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) });
    }
  return out;
}

/**
 * A solid with a bevelled front edge, facing +z: front cap, bevel, side wall.
 * `profile` is a list of [inset, z] rings from the front cap to the back.
 */
export function solid(outline: OutlinePoint[], profile: [number, number][]): Geo {
  const v: number[] = [], ix: number[] = [];
  const n = outline.length;
  const at = (p: OutlinePoint, inset: number): [number, number] => [p.x - p.nx * inset, p.y - p.ny * inset];
  // front cap (triangle fan around the centre)
  v.push(0, 0, profile[0]![1], 0, 0, 1);
  for (const p of outline) v.push(...at(p, profile[0]![0]), profile[0]![1], 0, 0, 1);
  for (let i = 0; i < n; i++) ix.push(0, 1 + i, 1 + ((i + 1) % n));
  for (let r = 0; r + 1 < profile.length; r++) {
    const [i0, z0] = profile[r]!, [i1, z1] = profile[r + 1]!;
    const nr = z0 - z1, nz = i0 - i1; // outward and forward parts of this band's normal
    const l = Math.hypot(nr, nz) || 1;
    const start = v.length / 6;
    for (const p of outline) {
      const nn = [(p.nx * nr) / l, (p.ny * nr) / l, nz / l];
      v.push(...at(p, i0), z0, ...nn, ...at(p, i1), z1, ...nn);
    }
    for (let i = 0; i < n; i++) {
      const a = start + i * 2, b = start + ((i + 1) % n) * 2;
      ix.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  return pack(v, ix);
}

export function tube(points: V3[], radius: number, sides = 8): Geo {
  const v: number[] = [], ix: number[] = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)]!, b = points[Math.min(points.length - 1, i + 1)]!;
    const t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const side = unit(cross(t, Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]));
    const up = cross(side, t);
    for (let s = 0; s < sides; s++) {
      const q = (s / sides) * Math.PI * 2, c = Math.cos(q), d = Math.sin(q);
      const n: V3 = [side[0] * c + up[0] * d, side[1] * c + up[1] * d, side[2] * c + up[2] * d];
      v.push(p[0] + n[0] * radius, p[1] + n[1] * radius, p[2] + n[2] * radius, ...n);
      if (i + 1 < points.length) {
        const k = i * sides + s, m = i * sides + ((s + 1) % sides);
        ix.push(k, m, k + sides, m, m + sides, k + sides);
      }
    }
  });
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

/** Flat unit quad facing +z, used for soft contact shadows. */
export const quad = (): Geo => pack([-1, -1, 0, 0, 0, 1, 1, -1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, -1, 1, 0, 0, 0, 1], [0, 1, 2, 0, 2, 3]);
