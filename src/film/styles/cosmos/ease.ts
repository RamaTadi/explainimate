/** Small pure easing helpers. All take absolute film time so everything is a function of t. */
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Smooth 0..1 between a and b. */
export const ss = (a: number, b: number, t: number) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Fast start, soft landing. */
export const eo = (a: number, b: number, t: number) => 1 - Math.pow(1 - cl((t - a) / (b - a)), 3);
/** Slow-fast-slow with more punch than ss. */
export const io = (a: number, b: number, t: number) => { const k = cl((t - a) / (b - a)); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
/** Pop with a slight overshoot. */
export const pop = (a: number, b: number, t: number) => { const k = cl((t - a) / (b - a)); if (k === 0) return 0; const c = 1.5; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
/** Fades in at a, out at b. */
export const win = (t: number, a: number, b: number, f = 0.6) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
/** Short flash that peaks at a and decays over d. */
export const flash = (t: number, a: number, d = 0.9) => (t < a - 0.12 ? 0 : t < a ? (t - a + 0.12) / 0.12 : Math.pow(1 - cl((t - a) / d), 2));
/** Repeatable pseudo-random generator. */
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

export const C = {
  ink: '#eef1ff', dim: '#aab2d8', blue: '#7fb6ff', amber: '#ffc861', purple: '#c49bff',
  mint: '#5cf0b0', coral: '#ff7d72', pink: '#ff8fd0', teal: '#58dbe8', night: '#070918',
};
