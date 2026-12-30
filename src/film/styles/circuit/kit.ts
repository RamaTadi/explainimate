/** Small neon drawing kit for the Circuit stage. Everything is drawn in logical units (one scene = 1280 x 720). */
export const C = {
  bg: '#040816', panel: '#0a1328', panel2: '#0f1c38', line: '#2b4470', dim: '#5f7aa8',
  text: '#eef6ff', muted: '#a3b7d8',
  cyan: '#3fe4ff', magenta: '#ff62dc', lime: '#b4ff4a', amber: '#ffc857', coral: '#ff7272', violet: '#ab92ff',
} as const;

export type Pt = readonly [number, number];
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** Linear 0..1 between a and b. */
export const lin = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
/** Eased 0..1 between a and b. */
export const ease = (u: number, a: number, b: number) => {
  const p = lin(u, a, b);
  return p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
};
/** Eased with a small overshoot, for things that "click" into place. */
export const pop = (u: number, a: number, b: number) => {
  const p = lin(u, a, b);
  if (p <= 0) return 0;
  return 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
};
/** Visible between a and b with soft edges. */
export const vis = (u: number, a: number, b: number, f = 0.5) => Math.min(lin(u, a, a + f), 1 - lin(u, b - f, b));
/** Short flash that starts at a and decays over d seconds. */
export const flash = (u: number, a: number, d = 0.9) => (u < a ? 0 : (1 - lin(u, a, a + d)) ** 2);
/** Stable pseudo-random 0..1 for an integer. */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Replace right-angle corners with 45 degree board-style bends. */
export function route(pts: Pt[], cut = 22): Pt[] {
  const out: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[i - 1];
    const b = pts[i + 1];
    if (!a || !b) { out.push(p); return; }
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const k = Math.min(cut, la / 2, lb / 2);
    if (k < 1) return;
    out.push([p[0] + ((a[0] - p[0]) / la) * k, p[1] + ((a[1] - p[1]) / la) * k]);
    out.push([p[0] + ((b[0] - p[0]) / lb) * k, p[1] + ((b[1] - p[1]) / lb) * k]);
  });
  return out;
}

export function polyLen(pts: Pt[]) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  return l;
}

/** The part of a polyline between fractions a and b. */
export function slice(pts: Pt[], a: number, b: number): Pt[] {
  const L = polyLen(pts);
  const from = clamp(a) * L;
  const to = clamp(b) * L;
  const out: Pt[] = [];
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1]!;
    const q = pts[i]!;
    const s = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (s > 0 && d + s >= from && d <= to) {
      const x = clamp((from - d) / s);
      const y = clamp((to - d) / s);
      if (!out.length) out.push([mix(p[0], q[0], x), mix(p[1], q[1], x)]);
      out.push([mix(p[0], q[0], y), mix(p[1], q[1], y)]);
    }
    d += s;
  }
  return out;
}

export interface TextOpts {
  size?: number; color?: string; align?: CanvasTextAlign; weight?: number; mono?: boolean; glow?: number; alpha?: number; max?: number;
}
interface BoxOpts { color?: string; fill?: string; fillAlpha?: number; glow?: number; lw?: number; r?: number; alpha?: number }

const sprites = new Map<string, HTMLCanvasElement>();
function sprite(color: string) {
  let s = sprites.get(color);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = 128;
    const x = s.getContext('2d');
    if (x) {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, color);
      g.addColorStop(0.25, `${color}88`);
      g.addColorStop(0.6, `${color}22`);
      g.addColorStop(1, `${color}00`);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }
    sprites.set(color, s);
  }
  return s;
}

export class Kit {
  constructor(
    readonly c: CanvasRenderingContext2D,
    /** Film time; drives ambient loops only. Frozen for reduced motion. */
    readonly T: number,
    /** Device pixels per logical unit (canvas shadows ignore transforms). */
    readonly px: number,
  ) {}

  alpha(a: number, fn: () => void) {
    if (a <= 0.004) return;
    this.c.save();
    this.c.globalAlpha *= clamp(a);
    fn();
    this.c.restore();
  }

  /** Draw around a pivot with scale and offset. */
  at(x: number, y: number, s: number, fn: () => void, rot = 0) {
    if (s <= 0.001) return;
    this.c.save();
    this.c.translate(x, y);
    if (rot) this.c.rotate(rot);
    this.c.scale(s, s);
    fn();
    this.c.restore();
  }

  glow(x: number, y: number, r: number, color: string, a = 1) {
    if (a <= 0.004) return;
    const c = this.c;
    c.save();
    c.globalAlpha *= clamp(a);
    c.globalCompositeOperation = 'lighter';
    c.drawImage(sprite(color), x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  text(s: string, x: number, y: number, o: TextOpts = {}) {
    const c = this.c;
    const { size = 40, color = C.text, align = 'center', weight = 600, mono = false, glow = 0, alpha = 1, max } = o;
    if (alpha <= 0.004) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    c.font = `${weight} ${size}px ${mono ? MONO : SANS}`;
    if (max) {
      const w = c.measureText(s).width;
      if (w > max) c.font = `${weight} ${(size * max) / w}px ${mono ? MONO : SANS}`;
    }
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = color;
    if (glow) { c.shadowColor = color; c.shadowBlur = glow * this.px; }
    c.fillText(s, x, y);
    c.restore();
  }

  /** Several coloured pieces on one centred line. */
  rich(parts: [string, string][], x: number, y: number, o: TextOpts = {}) {
    const c = this.c;
    c.save();
    let size = o.size ?? 40;
    const set = () => { c.font = `${o.weight ?? 600} ${size}px ${o.mono ? MONO : SANS}`; };
    const total = () => parts.reduce((n, p) => n + c.measureText(p[0]).width, 0);
    set();
    if (o.max && total() > o.max) { size = (size * o.max) / total(); set(); }
    const w = total();
    let cx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    for (const [s, color] of parts) {
      const dx = c.measureText(s).width;
      this.text(s, cx, y, { ...o, size, max: undefined, align: 'left', color });
      cx += dx;
    }
    c.restore();
  }

  box(x: number, y: number, w: number, h: number, o: BoxOpts = {}) {
    const c = this.c;
    const { color = C.line, fill, fillAlpha = 1, glow = 0, lw = 3, r = 12, alpha = 1 } = o;
    if (alpha <= 0.004 || w <= 0 || h <= 0) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    const base = c.globalAlpha;
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    if (fill) { c.globalAlpha = base * clamp(fillAlpha); c.fillStyle = fill; c.fill(); }
    c.strokeStyle = color;
    if (glow > 0.01) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = base * 0.1 * glow; c.lineWidth = lw + 18; c.stroke();
      c.globalAlpha = base * 0.2 * glow; c.lineWidth = lw + 8; c.stroke();
      c.globalCompositeOperation = 'source-over';
    }
    if (lw > 0) { c.globalAlpha = base; c.lineWidth = lw; c.stroke(); }
    c.restore();
  }

  /** Neon trace, drawn up to fraction p. */
  trace(pts: Pt[], color: string, p = 1, o: { lw?: number; glow?: number; alpha?: number; ends?: boolean; arrow?: boolean } = {}) {
    const { lw = 4, glow = 1, alpha = 1, ends = false, arrow = false } = o;
    if (p <= 0.001 || alpha <= 0.004) return;
    const c = this.c;
    const s = p >= 1 ? pts : slice(pts, 0, p);
    const a = s[0];
    const z = s[s.length - 1];
    const y = s[s.length - 2];
    if (!a || !z || !y) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    const base = c.globalAlpha;
    c.strokeStyle = c.fillStyle = color;
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    s.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    if (glow > 0) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = base * 0.09 * glow; c.lineWidth = lw + 16; c.stroke();
      c.globalAlpha = base * 0.18 * glow; c.lineWidth = lw + 7; c.stroke();
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = base; c.lineWidth = lw; c.stroke();
    if (ends) { c.beginPath(); c.arc(a[0], a[1], lw * 1.9, 0, 7); c.fill(); }
    if (arrow && p > 0.95) {
      const ang = Math.atan2(z[1] - y[1], z[0] - y[0]);
      c.translate(z[0], z[1]);
      c.rotate(ang);
      c.beginPath(); c.moveTo(5, 0); c.lineTo(-17, -11); c.lineTo(-17, 11); c.closePath(); c.fill();
    }
    c.restore();
  }

  /** A packet of light at fraction p with a comet tail. Invisible at p<=0 and p>=1. */
  pulse(pts: Pt[], p: number, color: string, o: { size?: number; tail?: number; alpha?: number } = {}) {
    if (p <= 0 || p >= 1) return;
    const { size = 9, tail = 130, alpha = 1 } = o;
    const L = polyLen(pts) || 1;
    const c = this.c;
    c.save();
    c.globalAlpha *= clamp(alpha);
    const base = c.globalAlpha;
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = color;
    c.lineCap = 'round';
    const n = 5;
    for (let i = 0; i < n; i++) {
      const s = slice(pts, p - (tail * (1 - i / n)) / L, p);
      c.globalAlpha = base * 0.22;
      c.lineWidth = size * (0.5 + (i / n) * 0.9);
      c.beginPath();
      s.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.stroke();
    }
    c.restore();
    const h = slice(pts, 0, p).pop();
    if (!h) return;
    this.glow(h[0], h[1], size * 5.5, color, alpha);
    this.dot(h[0], h[1], size * 0.62, C.text, alpha);
  }

  dot(x: number, y: number, r: number, color: string, a = 1) {
    if (a <= 0.004 || r <= 0) return;
    const c = this.c;
    c.save();
    c.globalAlpha *= clamp(a);
    c.fillStyle = color;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.restore();
  }

  ring(x: number, y: number, r: number, color: string, a = 1, lw = 4) {
    if (a <= 0.004 || r <= 0) return;
    const c = this.c;
    c.save();
    c.globalAlpha *= clamp(a);
    const base = c.globalAlpha;
    c.strokeStyle = color;
    c.beginPath(); c.arc(x, y, r, 0, 7);
    c.lineWidth = lw; c.stroke();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = base * 0.18; c.lineWidth = lw + 10; c.stroke();
    c.restore();
  }

  /** Chip package with metal legs. `sides` picks where the legs are. */
  chip(x: number, y: number, w: number, h: number, o: { color?: string; glow?: number; sides?: 'lr' | 'all' | 'tb'; r?: number; pin?: number } = {}) {
    const c = this.c;
    const { color = C.cyan, glow = 0.6, sides = 'lr', r = 14, pin = 30 } = o;
    c.save();
    const base = c.globalAlpha;
    c.fillStyle = '#4d6796';
    c.beginPath();
    if (sides !== 'tb') {
      const n = Math.max(2, Math.floor((h - 24) / pin));
      for (let i = 0; i < n; i++) {
        const py = y + (h * (i + 0.5)) / n - 5;
        c.roundRect(x - 13, py, 15, 10, 2);
        c.roundRect(x + w - 2, py, 15, 10, 2);
      }
    }
    if (sides !== 'lr') {
      const n = Math.max(2, Math.floor((w - 24) / pin));
      for (let i = 0; i < n; i++) {
        const px = x + (w * (i + 0.5)) / n - 5;
        c.roundRect(px, y - 13, 10, 15, 2);
        c.roundRect(px, y + h - 2, 10, 15, 2);
      }
    }
    c.fill();
    const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
    g.addColorStop(0, '#152648');
    g.addColorStop(1, '#070e20');
    c.fillStyle = g;
    c.globalAlpha = base;
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
    c.restore();
    this.box(x, y, w, h, { color, glow, r, lw: 3 });
  }

  /** Processor: chip with a glowing die in the middle. */
  cpu(x: number, y: number, s: number, heat: number, label = 'CPU') {
    this.glow(x, y, s * 1.5, C.cyan, 0.16 + heat * 0.4);
    this.chip(x - s / 2, y - s / 2, s, s, { sides: 'all', color: C.cyan, glow: 0.7 + heat, pin: 24 });
    const d = s * 0.62;
    this.box(x - d / 2, y - d / 2, d, d, { color: C.cyan, fill: C.cyan, fillAlpha: 0.1 + heat * 0.35, lw: 2, r: 8, glow: heat });
    const c = this.c;
    c.save();
    c.strokeStyle = C.cyan; c.globalAlpha *= 0.28; c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 1; i < 6; i++) {
      const q = (d * i) / 6;
      c.moveTo(x - d / 2 + q, y - d / 2); c.lineTo(x - d / 2 + q, y + d / 2);
      c.moveTo(x - d / 2, y - d / 2 + q); c.lineTo(x + d / 2, y - d / 2 + q);
    }
    c.stroke();
    c.restore();
    if (label) this.text(label, x, y + 1, { size: s * 0.21, mono: true, weight: 700, glow: 10 });
  }

  /** One memory cell holding a value. */
  cell(x: number, y: number, w: number, h: number, value: string, o: { color?: string; lit?: number; valueColor?: string; size?: number; vAlpha?: number } = {}) {
    const { color = C.line, lit = 0, valueColor = C.amber, size = Math.min(h * 0.5, 60), vAlpha = 1 } = o;
    this.box(x, y, w, h, { color: C.line, fill: C.panel, r: 10 });
    if (lit > 0.01) this.box(x, y, w, h, { color, fill: color, fillAlpha: 0.22, glow: lit * 1.2, r: 10, alpha: lit });
    if (value) this.text(value, x + w / 2, y + h / 2 + 2, { size, mono: true, color: valueColor, weight: 700, glow: lit > 0.3 ? 12 : 0, alpha: vAlpha });
  }

  /** Curved jump arrow below a row. */
  arc(x1: number, x2: number, y: number, depth: number, color: string, p: number) {
    const pts: Pt[] = [];
    for (let i = 0; i <= 20; i++) {
      const q = i / 20;
      pts.push([mix(x1, x2, q), y + Math.sin(q * Math.PI) ** 0.7 * depth]);
    }
    this.trace(pts, color, p, { lw: 3.5, glow: 0.7, arrow: true });
  }

  headline(s: string, u: number, max = 1130) {
    const p = ease(u, -0.9, 0);
    this.box(56, 50, 8, 48 * p, { color: C.cyan, fill: C.cyan, lw: 0, r: 4, glow: 1 });
    this.text(s, 84 - (1 - p) * 30, 75, { size: 50, align: 'left', weight: 700, alpha: p, max });
  }

  /** Big cost badge at the top right. */
  badge(s: string, color: string, p: number, x = 1216, y = 78) {
    if (p <= 0) return;
    this.c.save();
    this.c.translate(x, y); this.c.scale(p, p);
    this.text(s, 0, 0, { size: 66, mono: true, weight: 800, color, align: 'right', glow: 18, alpha: Math.min(1, p) });
    this.c.restore();
  }

  /** Cross-fading captions: [from, to, text, real-life?]. */
  captions(u: number, list: [number, number, string, boolean?][]) {
    for (const [a, b, s, real] of list) {
      const v = vis(u, a, b, 0.4);
      if (v <= 0) continue;
      const y = 662 + (1 - lin(u, a, a + 0.4)) * 12;
      this.rich(real ? [['In real life: ', C.lime], [s, C.text]] : [[s, C.text]], 640, y, { size: 42, alpha: v, max: 1190 });
    }
  }
}
