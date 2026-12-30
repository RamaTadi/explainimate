import { glyph } from './glyphs';
import { C, rnd } from './ease';

/* Hand lettering as plain polylines (100 units = font size), shared by the 3D carvings and the paper notes. */

const TINT: Record<string, string> = { t: '#1f7d76', o: '#b8690c', p: '#7f4577', s: '#5b7a2e', r: '#bb3d20' };
export interface Letter { x: number; dy: number; strokes: number[][]; lens: number[]; tint: string | null; start: number; space: boolean }
export interface Line { items: Letter[]; w: number; total: number }

const cache = new Map<string, Line>();
export function layout(src: string): Line {
  const hit = cache.get(src);
  if (hit) return hit;
  const items: Letter[] = [];
  let x = 0, total = 0, tint: string | null = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (ch === '[' && src[i + 2] === ':' && TINT[src[i + 1] ?? '']) { tint = TINT[src[i + 1]!]!; i += 2; continue; }
    if (ch === ']' && tint) { tint = null; continue; }
    const g = glyph(ch);
    items.push({ x, dy: (rnd(i * 3.7 + src.length) - 0.5) * 3.4, strokes: g.strokes.map((s) => s.pts), lens: g.strokes.map((s) => s.total + 12), tint, start: total, space: !g.strokes.length });
    total += g.total;
    x += g.w + 7;
  }
  const out = { items, w: Math.max(0, x - 7), total };
  cache.set(src, out);
  return out;
}

const n = (v: number) => Math.round(v * 10) / 10;
export interface Ink { d: string; c: string }
/** Path data for the first `p` (0..1) of a lettered line, grouped by colour. */
export function inkPaths(src: string, p: number, size: number, base: string = C.ink): Ink[] {
  const l = layout(src), k = size / 100, upto = l.total * p;
  const by = new Map<string, string>();
  for (const it of l.items) {
    if (it.start > upto) break;
    let at = it.start, d = '';
    it.strokes.forEach((pts, si) => {
      const len = it.lens[si]!;
      const q = Math.min(1, (upto - at) / len);
      at += len;
      if (q <= 0) return;
      const m = Math.max(2, Math.ceil((pts.length / 2) * q));
      for (let i = 0; i < m && i * 2 < pts.length; i++) d += `${i ? 'L' : 'M'}${n((it.x + pts[i * 2]!) * k)} ${n((it.dy + pts[i * 2 + 1]!) * k)}`;
    });
    const c = it.tint ?? base;
    by.set(c, (by.get(c) ?? '') + d);
  }
  return [...by].map(([c, d]) => ({ c, d }));
}
export const inkWidth = (src: string, size: number) => (layout(src).w * size) / 100;

/** Splits into lines no wider than maxW; colour runs are kept whole across the break. */
export function wrap(src: string, size: number, maxW: number): string[] {
  if (inkWidth(src, size) <= maxW) return [src];
  const words: string[] = [];
  let open = '';
  for (const w of src.split(' ')) {
    const m = /^\[([a-z]):/.exec(w);
    if (m) open = m[1]!;
    const closes = w.includes(']');
    words.push(open && !m ? `[${open}:${w}${closes ? '' : ']'}` : open && !closes ? `${w}]` : w);
    if (closes) open = '';
  }
  // pick the break that balances the two lines best
  let best = 1, bestW = Infinity;
  for (let i = 1; i < words.length; i++) {
    const m = Math.max(inkWidth(words.slice(0, i).join(' '), size), inkWidth(words.slice(i).join(' '), size));
    if (m < bestW) { bestW = m; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}
