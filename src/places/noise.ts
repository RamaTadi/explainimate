/** Seeded randomness and value noise. A place must look the same on every visit. */
export const rand = (s: number) => () => {
  s = (Math.imul(s ^ (s >>> 15), s | 1) + 0x6d2b79f5) | 0;
  return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export type V3 = [number, number, number];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

const next = rand(7);
/** 256 x 256 random values, shared with the shaders as a texture. */
export const LATTICE = new Float32Array(65536).map(() => next());

export function vn(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y);
  let f = x - i, g = y - j;
  f = f * f * f * (f * (f * 6 - 15) + 10);
  g = g * g * g * (g * (g * 6 - 15) + 10);
  const a = (j & 255) * 256, b = ((j + 1) & 255) * 256, p = i & 255, q = (i + 1) & 255;
  return mix(mix(LATTICE[a + p]!, LATTICE[a + q]!, f), mix(LATTICE[b + p]!, LATTICE[b + q]!, f), g);
}
/** Soft, cloud-like noise: `o` layers of finer and finer detail. */
export function fbm(x: number, y: number, o: number): number {
  let s = 0, a = 0.5;
  for (let k = 0; k < o; k++) {
    s += a * vn(x, y);
    const t = x * 1.62 - y * 1.21 + 17;
    y = x * 1.21 + y * 1.62 + 9;
    x = t;
    a *= 0.5;
  }
  return s;
}
/** Mountain noise: sharp crests, eroded flanks. */
export function ridged(x: number, y: number, o: number): number {
  let s = 0, a = 0.55, w = 1;
  for (let k = 0; k < o; k++) {
    let n = 1 - Math.abs(vn(x, y) * 2 - 1);
    n *= n * w;
    w = Math.min(1, n * 1.7);
    s += n * a;
    const t = x * 1.62 - y * 1.21 + 31;
    y = x * 1.21 + y * 1.62 + 5;
    x = t;
    a *= 0.48;
  }
  return s;
}
