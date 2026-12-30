/* Colours and time maths shared by the 3D table, the monitor and the lettering. Everything is a pure function of t. */
export const C = {
  air: '#d99c70', sand: '#e2be8f', groove: '#c79a68', ink: '#3b2420', cream: '#fbeed3', paper: '#fff4dc', stone: '#b9a48c', deep: '#7d5a49',
  teal: '#3f9a92', ochre: '#eba63a', plum: '#9a6390', sage: '#93b06c', rust: '#d2593b', blush: '#e9a58c',
} as const;
export const CLAYS = [C.teal, C.ochre, C.plum, C.sage, C.rust, C.blush];

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0..1 progress of t through [a, b]. */
export const seg = (t: number, a: number, b: number) => (a === Infinity ? 0 : clamp((t - a) / (b - a)));
export const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export const outCubic = (x: number) => 1 - (1 - x) ** 3;
export const outBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Eases in after `a`, holds, eases out before `b`. */
export const hold = (t: number, a: number, b: number, f = 0.5) => smooth(seg(t, a, a + f)) * (1 - smooth(seg(t, b - f, b)));
/** 0→1 fall with a small bounce at the end. */
export const bounce = (x: number) => {
  if (x < 0.7) return (x / 0.7) ** 2;
  const u = (x - 0.7) / 0.3;
  return 1 - 0.09 * Math.sin(Math.PI * u) * (1 - u * 0.4);
};
/** Stable pseudo-random 0..1. */
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/** How far the monitor has slid in: away for the opening poster and for the closing wide shot. */
export const cardOn = (t: number) => smooth(seg(t, 3.7, 4.7)) * (1 - smooth(seg(t, 174.6, 175.6)));
/** The picture sits right of the monitor (or of the opening poster), then recentres for the finale. */
export const sideOn = (t: number) => 1 - smooth(seg(t, 174.6, 176));
