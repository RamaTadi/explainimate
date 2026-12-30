import { glyph, measure, spline, type Stroke } from './glyphs';

export const C = {
  paper: '#fbf4e4', ink: '#2c2b36', soft: '#8b8475', line: '#cfc4ab',
  blue: '#2b6bd8', amber: '#d97a06', purple: '#7a49cf', green: '#15915a', coral: '#dc4636',
  hiYellow: '#ffe25a', hiGreen: '#b4f0c4', hiPink: '#ffc4d2', hiBlue: '#bfe0ff', hiPurple: '#dcc8ff', hiOrange: '#ffd49a',
  white: '#fffdf6',
} as const;

export const W = 1280;
export const H = 720;

export type Pt = [number, number];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** 0..1 progress of u through [a, b]. */
export const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const pop = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2));
/** Fades in over [a, a+f] and out over [b-f, b]. */
export const win = (u: number, a: number, b: number, f = 0.5) => Math.min(seg(u, a, a + f), 1 - seg(u, b - f, b));

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const rnd = hash;

interface Opt { c?: string; w?: number; p?: number; seed?: number; amp?: number; a?: number }
interface ShapeOpt extends Opt { fill?: string; hatch?: string; hp?: number; r?: number }
interface TextOpt { c?: string; p?: number; align?: 'l' | 'c' | 'r'; w?: number; pen?: boolean; a?: number; mono?: boolean }

interface Placed { ch: string; x: number; c: string | null; start: number; dy: number }
interface Layout { items: Placed[]; w: number; total: number; marks: { x0: number; x1: number; c: string }[] }

const KEY: Record<string, string> = { b: C.blue, o: C.amber, p: C.purple, g: C.green, r: C.coral, s: C.soft };
const MARK: Record<string, string> = { Y: C.hiYellow, G: C.hiGreen, R: C.hiPink, B: C.hiBlue, P: C.hiPurple };
const layouts = new Map<string, Layout>();

/** Inline colour: "[g:O(1)]" writes O(1) in green, "[Y:word]" swipes a yellow highlighter behind it. */
function layout(src: string, mono = false): Layout {
  const id = (mono ? 'm' : 'p') + src;
  const hit = layouts.get(id);
  if (hit) return hit;
  const items: Placed[] = [];
  const marks: Layout['marks'] = [];
  let x = 0, total = 0, colour: string | null = null, mark: { x0: number; c: string } | null = null;
  for (let i = 0; i < src.length; i++) {
    let ch = src[i]!;
    const key = src[i + 1] ?? '';
    if (ch === '[' && src[i + 2] === ':' && (KEY[key] || MARK[key])) {
      if (KEY[key]) colour = KEY[key]!; else mark = { x0: x, c: MARK[key]! };
      i += 2; continue;
    }
    if (ch === ']' && (colour || mark)) {
      if (mark) marks.push({ x0: mark.x0, x1: x - 6, c: mark.c });
      colour = null; mark = null; continue;
    }
    if (ch === '\u2019') ch = "'";
    const g = glyph(ch);
    items.push({ ch, x: mono ? x + (50 - g.w) / 2 : x, c: colour, start: total, dy: (hash(i * 3.7 + src.length) - 0.5) * 3.4 });
    total += g.total;
    x += mono ? 56 : g.w + 7;
  }
  const out = { items, w: Math.max(0, x - 7), total, marks };
  if (layouts.size > 600) layouts.clear();
  layouts.set(id, out);
  return out;
}
export const textW = (s: string, size: number, mono = false) => (layout(s, mono).w * size) / 100;

/** Rounded-rectangle outline as a dense polyline, starting on the top edge. */
function rectPts(x: number, y: number, w: number, h: number, r: number): number[] {
  const o: number[] = [];
  const k = Math.min(r, w / 2, h / 2);
  const edge = (x1: number, y1: number, x2: number, y2: number) => { const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 16)); for (let i = 0; i < n; i++) o.push(lerp(x1, x2, i / n), lerp(y1, y2, i / n)); };
  const arc = (cx: number, cy: number, a: number) => { for (let i = 0; i < 4; i++) { const q = a + (i / 4) * (Math.PI / 2); o.push(cx + Math.cos(q) * k, cy + Math.sin(q) * k); } };
  edge(x + k, y, x + w - k, y); arc(x + w - k, y + k, -Math.PI / 2);
  edge(x + w, y + k, x + w, y + h - k); arc(x + w - k, y + h - k, 0);
  edge(x + w - k, y + h, x + k, y + h); arc(x + k, y + h - k, Math.PI / 2);
  edge(x, y + h - k, x, y + k); arc(x + k, y + k, Math.PI);
  o.push(x + k, y, x + k + Math.min(12, w * 0.1), y - 1.5);
  return o;
}
function ellipsePts(cx: number, cy: number, rx: number, ry: number): number[] {
  const o: number[] = [];
  const n = Math.max(18, Math.ceil((rx + ry) / 3));
  for (let i = 0; i <= n + 2; i++) { const q = -2.1 + (i / n) * Math.PI * 2, k = 1 + 0.02 * (i / n); o.push(cx + Math.cos(q) * rx * k, cy + Math.sin(q) * ry * k); }
  return o;
}
function dense(p: Pt[]): number[] {
  const o: number[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i]!, b = p[i + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
    for (let k = 0; k < n; k++) o.push(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n));
  }
  const e = p[p.length - 1]!;
  o.push(e[0], e[1]);
  return o;
}

/** The marker: every shape is a slightly wobbly line that can be partly drawn (p = 0..1). Same input, same picture. */
export class Pen {
  tips: { x: number; y: number; c: string; a: number }[] = [];
  /** `boil` picks one of a few wobble variants, which makes finished lines shimmer like hand-drawn film. */
  constructor(public ctx: CanvasRenderingContext2D, public boil: number, public calm: boolean) {}

  group(a: number, fn: () => void, x = 0, y = 0, s = 1, rot = 0) {
    if (a <= 0.004 || s <= 0.004) return;
    const g = this.ctx;
    g.save(); g.globalAlpha *= a;
    if (x || y) g.translate(x, y);
    if (rot) g.rotate(rot);
    if (s !== 1) g.scale(s, s);
    fn(); g.restore();
  }

  private rough(src: number[], seed: number, amp: number): Stroke {
    const m = measure(src);
    const f1 = hash(seed + 1) * 6.28, f2 = hash(seed + 2) * 6.28, f3 = hash(seed + 3) * 6.28, f4 = hash(seed + 4) * 6.28;
    const o = new Array<number>(src.length);
    for (let i = 0; i < src.length; i += 2) {
      const l = m.len[i / 2]!;
      o[i] = src[i]! + amp * (Math.sin(l * 0.021 + f1) + 0.45 * Math.sin(l * 0.09 + f2));
      o[i + 1] = src[i + 1]! + amp * (Math.sin(l * 0.024 + f3) + 0.45 * Math.sin(l * 0.083 + f4));
    }
    return measure(o);
  }

  /** Adds the first `len` units of a stroke to the current path and returns where the pen stopped. */
  private trace(s: Stroke, len: number, ox = 0, oy = 0, k = 1): Pt {
    const g = this.ctx, { pts } = s;
    g.moveTo(ox + pts[0]! * k, oy + pts[1]! * k);
    for (let i = 2; i < pts.length; i += 2) {
      const l1 = s.len[i / 2]!;
      if (l1 <= len) { g.lineTo(ox + pts[i]! * k, oy + pts[i + 1]! * k); continue; }
      const l0 = s.len[i / 2 - 1]!, q = (len - l0) / (l1 - l0 || 1);
      const x = ox + lerp(pts[i - 2]!, pts[i]!, q) * k, y = oy + lerp(pts[i - 1]!, pts[i + 1]!, q) * k;
      g.lineTo(x, y);
      return [x, y];
    }
    return [ox + pts[pts.length - 2]! * k, oy + pts[pts.length - 1]! * k];
  }

  private ink(src: number[], o: Opt, seed: number, double = true): Pt | null {
    const p = o.p ?? 1;
    if (p <= 0) return null;
    const g = this.ctx, amp = o.amp ?? 1.3;
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = o.c ?? C.ink; g.lineWidth = o.w ?? 4;
    if (o.a !== undefined) g.globalAlpha *= o.a;
    const s = this.rough(src, seed + this.boil * 0.37, amp);
    g.beginPath(); const tip = this.trace(s, s.total * p); g.stroke();
    if (double) {
      const s2 = this.rough(src, seed + 50 + this.boil * 0.37, amp * 1.7);
      g.globalAlpha *= 0.35; g.lineWidth = (o.w ?? 4) * 0.55;
      g.beginPath(); this.trace(s2, s2.total * clamp(p * 1.15 - 0.15)); g.stroke();
    }
    g.restore();
    return tip;
  }

  line(x1: number, y1: number, x2: number, y2: number, o: Opt = {}) { return this.ink(dense([[x1, y1], [x2, y2]]), o, o.seed ?? 3); }
  poly(p: Pt[], o: Opt = {}) { return this.ink(dense(p), o, o.seed ?? p.length * 7); }
  curve(p: Pt[], o: Opt = {}) { return this.ink(spline(p, 14), o, o.seed ?? p.length * 5); }

  private shape(src: number[], o: ShapeOpt, seed: number, box: [number, number, number, number]) {
    const g = this.ctx, p = o.p ?? 1;
    if (o.fill && p > 0) {
      g.save(); g.globalAlpha *= clamp(p * 2 - 0.8); g.fillStyle = o.fill;
      g.beginPath(); this.trace(this.rough(src, seed + 9, 1.5), 1e9, 2, 2); g.fill(); g.restore();
    }
    const hp = o.hp ?? clamp(p * 2 - 1);
    if (o.hatch && hp > 0) {
      g.save();
      g.beginPath(); this.trace(this.rough(src, seed, 1), 1e9); g.clip();
      g.globalAlpha *= 0.3; g.fillStyle = o.hatch;
      const [x, y, w, h] = box;
      g.fillRect(x - 4, y - 4, (w + 8) * clamp(hp * 1.1), h + 8);
      g.globalAlpha *= 2.6;
      const zig: Pt[] = [];
      const step = 13;
      for (let d = -h; d < w + step; d += step) zig.push(d % (2 * step) ? [x + d, y + h] : [x + d + h, y], d % (2 * step) ? [x + d + h, y] : [x + d, y + h]);
      this.ink(zig.flat(), { c: o.hatch, w: 7, p: hp, amp: 1.2 }, seed, false);
      g.restore();
    }
    if (o.w !== 0) return this.ink(src, o, seed);
    return null;
  }
  rect(x: number, y: number, w: number, h: number, o: ShapeOpt = {}) {
    const seed = o.seed ?? Math.round(w / 9) * 1.3 + Math.round(h / 9) * 2.7;
    return this.shape(rectPts(x, y, w, h, o.r ?? 9), o, seed, [x, y, w, h]);
  }
  circle(cx: number, cy: number, r: number, o: ShapeOpt = {}, ry = r) {
    return this.shape(ellipsePts(cx, cy, r, ry), o, o.seed ?? Math.round(r) * 1.7, [cx - r, cy - ry, 2 * r, 2 * ry]);
  }

  arrow(p: Pt[], o: Opt & { head?: number } = {}) {
    const q = o.p ?? 1;
    if (q <= 0) return;
    const pts = p.length > 2 ? spline(p, 16) : dense(p);
    const tip = this.ink(pts, { ...o, p: clamp(q / 0.85) }, o.seed ?? 11);
    if (!tip) return;
    const n = pts.length, back = Math.min(n - 2, 8);
    const ang = Math.atan2(pts[n - 1]! - pts[n - 1 - back]!, pts[n - 2]! - pts[n - 2 - back]!);
    const h = o.head ?? 20, hp = seg(q, 0.82, 1);
    const ex = pts[n - 2]!, ey = pts[n - 1]!;
    if (hp > 0) for (const s of [-1, 1]) this.line(ex, ey, ex - Math.cos(ang + s * 0.5) * h * hp, ey - Math.sin(ang + s * 0.5) * h * hp, { ...o, p: 1, amp: 0.6 });
  }

  /** Translucent highlighter swipe. */
  swipe(x: number, y: number, w: number, h: number, c: string, p = 1) {
    if (p <= 0) return;
    const g = this.ctx;
    g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'butt'; g.strokeStyle = c; g.lineWidth = h * 0.62; g.globalAlpha *= 0.85;
    for (const [i, dy] of [[0, h * 0.31], [1, h * 0.66]] as const) {
      const q = seg(p, i * 0.4, 0.6 + i * 0.4);
      if (q <= 0) continue;
      g.beginPath(); g.moveTo(x - 6 + i * 5, y + dy + 2); g.quadraticCurveTo(x + (w * q) / 2, y + dy - 3, x + (w + 8 - i * 9) * q, y + dy - 1); g.stroke();
    }
    g.restore();
  }

  text(str: string, x: number, y: number, size: number, o: TextOpt = {}) {
    const p = o.p ?? 1;
    if (p <= 0) return;
    const l = layout(str, o.mono), k = size / 100, g = this.ctx;
    const x0 = x - (o.align === 'c' ? (l.w * k) / 2 : o.align === 'r' ? l.w * k : 0);
    const upto = l.total * p;
    g.save();
    if (o.a !== undefined) g.globalAlpha *= o.a;
    let reach = p >= 1 ? 1e9 : 0;
    if (!reach) for (const it of l.items) { if (it.start > upto) break; reach = it.x; }
    for (const m of l.marks) this.swipe(x0 + m.x0 * k - 5, y - size * 0.74, (m.x1 - m.x0) * k + 10, size * 0.95, m.c, seg(reach, m.x0 + 20, m.x1 + 30));
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = o.w ?? Math.max(3.1, size * 0.092);
    let tip: Pt = [x0, y], cur: string | null = null;
    for (const it of l.items) {
      if (it.start > upto) break;
      const c = it.c ?? o.c ?? C.ink;
      if (c !== cur) { if (cur) g.stroke(); g.beginPath(); g.strokeStyle = c; cur = c; }
      let left = upto - it.start;
      for (const s of glyph(it.ch).strokes) {
        if (left <= 0) break;
        tip = this.trace(s, left, x0 + it.x * k, y + it.dy * k, k);
        left -= s.total + 12;
      }
    }
    if (cur) g.stroke();
    if (o.pen && p < 1) {
      const m = g.getTransform(), i = this.base;
      const q = i.inverse().multiply(m).transformPoint({ x: tip[0], y: tip[1] });
      this.tips.push({ x: q.x, y: q.y, c: cur ?? C.ink, a: Math.min(1, p * 14, (1 - p) * 14) });
    }
    g.restore();
  }
  base: DOMMatrix = new DOMMatrix();

  /** Sticky note with a lifted-corner shadow; the callback draws in its local space (0,0 = top-left). */
  sticky(x: number, y: number, w: number, h: number, c: string, p: number, rot: number, fn?: () => void) {
    if (p <= 0) return;
    const s = lerp(1.35, 1, easeOut(p));
    this.group(clamp(p * 2.5), () => {
      const g = this.ctx;
      g.translate(-w / 2, -h / 2);
      g.fillStyle = 'rgba(80,60,30,0.10)';
      for (const d of [4, 8, 12]) { g.beginPath(); g.moveTo(d, d); g.lineTo(w + d * 0.4, d); g.lineTo(w + d * 0.8, h + d); g.quadraticCurveTo(w / 2, h + d * 0.3, d * 0.2, h + d); g.fill(); }
      const gr = g.createLinearGradient(0, 0, w * 0.3, h); gr.addColorStop(0, c); gr.addColorStop(1, c);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 1); g.quadraticCurveTo(w - 3, h * 0.6, w + 2, h); g.quadraticCurveTo(w / 2, h - 5, 0, h - 1); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(0, 0, w, 18);
      fn?.();
    }, x + w / 2, y + h / 2, s, rot);
  }

  /** The markers that are writing right now, drawn on top of everything. */
  drawTips() {
    const g = this.ctx;
    for (const t of this.tips) {
      g.save(); g.translate(t.x, t.y); g.globalAlpha = t.a; g.rotate(0.62);
      g.fillStyle = 'rgba(70,50,20,0.13)'; g.beginPath(); g.ellipse(40, -78, 14, 92, 0.32, 0, 7); g.fill();
      g.fillStyle = t.c; g.beginPath(); g.moveTo(-3, 1); g.lineTo(3, -1); g.lineTo(9, -22); g.lineTo(-9, -22); g.fill();
      g.fillStyle = '#3a3945'; g.beginPath(); g.moveTo(-10, -22); g.lineTo(10, -22); g.lineTo(14, -44); g.lineTo(-14, -44); g.fill();
      g.fillStyle = '#fffaf0'; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.roundRect(-15, -170, 30, 127, 6); g.fill(); g.stroke();
      g.fillStyle = t.c; g.fillRect(-13.5, -152, 27, 34);
      g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(3, -168, 10, 122);
      g.restore();
    }
    this.tips = [];
  }
}
