/** Small Canvas 2D toolkit for the city style. Logical space is 1280 x 720. */
export type Ctx = CanvasRenderingContext2D;
export const W = 1280;
export const H = 720;
/** Street level: everything stands on this line. */
export const GROUND = 600;

export const C = {
  white: '#fbf6ff', dim: '#c8c1e6', amber: '#ffcb61', blue: '#92c8ff', purple: '#cfabff',
  mint: '#72f2b6', coral: '#ff8f7d', ink: '#1a1538', glass: 'rgba(15,13,40,0.84)', line: 'rgba(255,255,255,0.2)',
};
const SANS = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const out = (x: number) => 1 - Math.pow(1 - x, 3);
export const back = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
/** Springy 0 to 1 reveal starting at `a`. */
export const pop = (t: number, a: number, d = 0.6) => (t <= a ? 0 : back(seg(t, a, a + d)));
export const ease = (t: number, a: number, b: number) => io(seg(t, a, b));
/** 1 between a and b, with soft edges of length f. */
export const win = (t: number, a: number, b: number, f = 0.45) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Draw with an extra opacity; skips the work completely when invisible. */
export function fade(c: Ctx, a: number, fn: () => void) {
  if (a <= 0.004) return;
  c.save();
  c.globalAlpha *= Math.min(1, a);
  fn();
  c.restore();
}
/** Draw scaled around a point (for pop-in reveals). */
export function zoom(c: Ctx, x: number, y: number, s: number, fn: () => void) {
  if (s <= 0.004) return;
  c.save();
  c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
  fn();
  c.restore();
}

export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill?: string | CanvasGradient, stroke?: string, lw = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export function poly(c: Ctx, pts: number[], fill: string | CanvasGradient) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
export function dot(c: Ctx, x: number, y: number, r: number, fill: string, stroke?: string, lw = 3) {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, 7);
  c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export function line(c: Ctx, pts: number[], color: string, lw: number, dash?: number[], off = 0) {
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = color; c.lineWidth = lw;
  if (dash) { c.setLineDash(dash); c.lineDashOffset = off; }
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!);
  c.stroke();
  c.restore();
}
export function vgrad(c: Ctx, y0: number, y1: number, ...stops: string[]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
/** Soft additive light. rgb is "r,g,b". */
export function glow(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  if (a <= 0.004 || r <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.42})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

interface TxtOpts { color?: string; weight?: number; align?: CanvasTextAlign; mono?: boolean; halo?: boolean }
export function txt(c: Ctx, s: string, x: number, y: number, size: number, o: TxtOpts = {}) {
  c.font = `${o.weight ?? 700} ${size}px ${o.mono ? MONO : SANS}`;
  c.textAlign = o.align ?? 'center';
  c.textBaseline = 'middle';
  if (o.halo) {
    c.lineJoin = 'round';
    c.lineWidth = size * 0.2;
    c.strokeStyle = 'rgba(12,10,34,0.6)';
    c.strokeText(s, x, y);
  }
  c.fillStyle = o.color ?? C.white;
  c.fillText(s, x, y);
}
const KEY: Record<string, string> = { a: C.amber, b: C.blue, p: C.purple, m: C.mint, c: C.coral, d: C.dim };
/** Coloured text: "plain [a:amber words] plain". Shrinks to fit maxW. */
export function rich(c: Ctx, s: string, x: number, y: number, size: number, o: TxtOpts & { maxW?: number } = {}) {
  const parts = s.split(/(\[\w:[^\]]+\])/).filter(Boolean).map((p) => {
    const m = /^\[(\w):([^\]]+)\]$/.exec(p);
    return m ? { s: m[2]!, col: KEY[m[1]!] ?? C.white } : { s: p, col: o.color ?? C.white };
  });
  const width = (z: number) => {
    c.font = `${o.weight ?? 700} ${z}px ${o.mono ? MONO : SANS}`;
    return parts.reduce((n, p) => n + c.measureText(p.s).width, 0);
  };
  let z = size;
  let w = width(z);
  if (o.maxW && w > o.maxW) { z = (z * o.maxW) / w; w = width(z); }
  let cx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  for (const p of parts) {
    txt(c, p.s, cx, y, z, { ...o, color: p.col, align: 'left' });
    cx += c.measureText(p.s).width;
  }
}

export function panel(c: Ctx, x: number, y: number, w: number, h: number, r = 24, stroke = C.line) {
  rr(c, x, y + 8, w, h, r, 'rgba(6,5,20,0.35)');
  rr(c, x, y, w, h, r, C.glass, stroke, 2.5);
}
/** Pill label. */
export function pill(c: Ctx, s: string, x: number, y: number, size: number, color: string, mono = false) {
  c.font = `800 ${size}px ${mono ? MONO : SANS}`;
  const w = c.measureText(s).width + size * 1.1;
  const h = size * 1.6;
  rr(c, x - w / 2, y - h / 2, w, h, h / 2, C.glass, color, 3);
  txt(c, s, x, y + 1, size, { color, weight: 800, mono });
}

export type Pt = [number, number];
export const quad = (a: Pt, b: Pt, m: Pt, k: number): Pt => [
  (1 - k) * (1 - k) * a[0] + 2 * (1 - k) * k * b[0] + k * k * m[0],
  (1 - k) * (1 - k) * a[1] + 2 * (1 - k) * k * b[1] + k * k * m[1],
];
/** Partial quadratic curve from p0 via ctrl to p1, drawn up to k. */
export function curve(c: Ctx, p0: Pt, ctrl: Pt, p1: Pt, k: number, color: string, lw: number, arrow = false, dash?: number[], off = 0) {
  if (k <= 0) return;
  const pts: number[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(...quad(p0, ctrl, p1, (i / n) * k));
  line(c, pts, color, lw, dash, off);
  if (arrow && k > 0.15) {
    const e = quad(p0, ctrl, p1, k);
    const q = quad(p0, ctrl, p1, k - 0.06);
    const a = Math.atan2(e[1] - q[1], e[0] - q[0]);
    const s = lw * 3.2;
    line(c, [e[0] - s * Math.cos(a - 0.55), e[1] - s * Math.sin(a - 0.55), e[0], e[1], e[0] - s * Math.cos(a + 0.55), e[1] - s * Math.sin(a + 0.55)], color, lw);
  }
}
/** A travelling point of light with a fading tail along a curve. */
export function comet(c: Ctx, p0: Pt, ctrl: Pt, p1: Pt, k: number, rgb: string, size = 9) {
  if (k <= 0 || k >= 1) return;
  for (let i = 9; i >= 0; i--) {
    const q = quad(p0, ctrl, p1, Math.max(0, k - i * 0.022));
    dot(c, q[0], q[1], size * (1 - i * 0.085), `rgba(${rgb},${0.75 - i * 0.07})`);
  }
  const e = quad(p0, ctrl, p1, k);
  glow(c, e[0], e[1], size * 7, rgb, 0.75);
  dot(c, e[0], e[1], size * 0.75, '#fff');
}

const WALLS: [string, string, string][] = [
  ['#7b5ea8', '#54407f', '#ff9a76'], ['#4f6db0', '#374c86', '#f2b36b'], ['#a8587f', '#773d62', '#6c5bb8'],
  ['#3f8a94', '#2b616e', '#e98a7c'], ['#8a6bb8', '#5e4889', '#f0c070'], ['#b86a6a', '#824653', '#5a6fc0'], ['#5a7fb8', '#3e5889', '#e8866f'],
];
/** Cosy gabled house with one big lit window that shows the stored value. */
export function house(c: Ctx, x: number, base: number, w: number, h: number, i: number, value: string, lit: number, big = 44) {
  const [w1, w2, roof] = WALLS[mod(i, WALLS.length)]!;
  const L = x - w / 2;
  const top = base - h;
  const rh = h * 0.42;
  rr(c, L + w * 0.68, top - rh * 0.95, w * 0.11, rh * 0.8, 3, w2);
  rr(c, L, top, w, h, [4, 4, 0, 0], vgrad(c, top, base, w1, w2));
  poly(c, [L - w * 0.05, top + 4, x, top - rh, L + w * 1.05, top + 4], roof);
  poly(c, [x, top - rh, L + w * 1.05, top + 4, x + w * 0.1, top + 4], 'rgba(20,10,50,0.22)');
  const ww = w * 0.62;
  const wh = Math.min(h * 0.55, ww * 0.86);
  const wy = top + h * 0.12;
  if (lit > 0) glow(c, x, wy + wh / 2, w * 0.95, '255,190,90', 0.42 * lit);
  rr(c, x - ww / 2, wy, ww, wh, 8, '#241c4a');
  fade(c, 0.25 + 0.75 * lit, () => rr(c, x - ww / 2, wy, ww, wh, 8, vgrad(c, wy, wy + wh, '#fff0c0', '#ffb84f')));
  rr(c, x - ww / 2, wy, ww, wh, 8, undefined, 'rgba(255,244,220,0.85)', 3);
  rr(c, x - ww / 2 - 5, wy + wh, ww + 10, 6, 3, '#f4e6ff');
  if (value) txt(c, value, x, wy + wh / 2 + 2, big, { color: lit > 0.3 ? '#35194a' : '#ffe2a6', mono: true, weight: 800 });
}

/** Flat little person, feet at (x, y). s = 1 is about 150 px tall. */
export function person(c: Ctx, x: number, y: number, s: number, coat: string, walk = 0, o: { face?: number; hair?: string; bag?: boolean; lantern?: boolean; skin?: string } = {}) {
  c.save();
  c.translate(x, y - Math.abs(Math.sin(walk)) * 4 * s);
  c.scale(s * (o.face ?? 1), s);
  const st = Math.sin(walk) * 15;
  line(c, [-7, -52, -7 + st, -3], '#2b2352', 13);
  line(c, [7, -52, 7 - st, -3], '#372d66', 13);
  line(c, [-7 + st, -3, 1 + st, -3], '#120e2b', 11);
  line(c, [7 - st, -3, 15 - st, -3], '#120e2b', 11);
  if (o.bag) rr(c, -38, -104, 24, 42, 9, '#ff8f5e');
  rr(c, -21, -108, 42, 64, [18, 18, 9, 9], coat);
  rr(c, 4, -108, 17, 64, [4, 18, 9, 4], 'rgba(10,6,40,0.18)');
  line(c, [2, -96, 10 + st * 0.5, -66], 'rgba(20,12,50,0.35)', 11);
  rr(c, -15, -113, 30, 11, 5, o.bag ? '#ff6f61' : 'rgba(255,255,255,0.75)');
  dot(c, 0, -128, 18, o.skin ?? '#f1b994');
  c.beginPath(); c.arc(-1, -131, 19, Math.PI * 0.95, Math.PI * 2.02); c.fillStyle = o.hair ?? '#2c1d3f'; c.fill();
  dot(c, 9, -127, 2.3, '#2a1838');
  if (o.lantern) {
    glow(c, 32, -58, 90, '255,200,100', 0.7);
    line(c, [11, -76, 32, -70], '#f1b994', 7);
    rr(c, 24, -68, 16, 21, 5, '#ffe9a8', '#6a4a2a', 2.5);
  }
  c.restore();
}
