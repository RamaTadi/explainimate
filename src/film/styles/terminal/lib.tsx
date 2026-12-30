import { memo, type ReactNode } from 'react';

/** Phosphor palette for this stage only. */
export const C = {
  bg: '#080e0c', pane: '#0d1613', paneHi: '#13201b', line: '#263b33', cell: '#111d19',
  text: '#e4f0ea', dim: '#93aaa0', faint: '#4a6158',
  amber: '#ffbd5c', teal: '#4fe6c4', mint: '#6df0a4', violet: '#c9a4ff', blue: '#7dbcff', coral: '#ff8272',
};
export const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
export const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Linear progress of t through [a, b]. */
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Ease-out progress. */
export const out = (t: number, a: number, d = 0.6) => 1 - Math.pow(1 - lin(t, a, a + d), 3);
/** Ease-in-out progress. */
export const io = (t: number, a: number, d = 0.8) => { const p = lin(t, a, a + d); return p * p * (3 - 2 * p); };
/** Ease-out with a small overshoot, for things that pop in. */
export const pop = (t: number, a: number, d = 0.5) => {
  const p = lin(t, a, a + d) - 1;
  return p <= -1 ? 0 : 1 + 2.4 * p * p * p + 1.4 * p * p;
};
/** Fades in at a and out at b. */
export const win = (t: number, a: number, b: number, d = 0.4) => out(t, a, d) * (1 - lin(t, b, b + d));
/** A flash that peaks at `at` and decays. */
export const flash = (t: number, at: number, d = 0.9) => (t < at ? 0 : 1 - out(t, at, d));
/** Rounded so server and browser print the same number. */
export const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

interface TProps { x: number; y: number; s: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; w?: number; sans?: boolean; glow?: number; children: ReactNode }
/** Text centred vertically on y. `glow` paints a soft phosphor halo behind the glyphs. */
export function T({ x, y, s, c = C.text, a = 'middle', o = 1, w = 500, sans, glow = 0, children }: TProps) {
  if (o <= 0.01) return null;
  return (
    <text x={x} y={y + s * 0.35} fontSize={s} fill={c} textAnchor={a} opacity={r3(o)} fontWeight={w} fontFamily={sans ? SANS : MONO}
      style={glow ? { filter: `drop-shadow(0 0 ${Math.round(s * 0.22 * glow)}px ${c}99)` } : undefined} xmlSpace="preserve">
      {children}
    </text>
  );
}

interface BoxProps { x: number; y: number; w: number; h: number; c?: string; lit?: number; litC?: string; fill?: string; o?: number; r?: number; sw?: number; scale?: number; children?: ReactNode }
/** A memory cell. `lit` 0..1 adds a glow; children are drawn in coordinates centred on the cell. */
export function Box({ x, y, w, h, c = C.line, lit = 0, litC = C.amber, fill = C.cell, o = 1, r = 8, sw = 2, scale = 1, children }: BoxProps) {
  if (o <= 0.01 || scale <= 0.01) return null;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${scale})`} opacity={o}>
      {lit > 0.02 && <rect x={-w / 2 - 7} y={-h / 2 - 7} width={w + 14} height={h + 14} rx={r + 7} fill={litC} opacity={0.12 * lit} />}
      {lit > 0.02 && <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={r + 3} fill={litC} opacity={0.2 * lit} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={fill} stroke={c} strokeWidth={sw} />
      {lit > 0.02 && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={litC} fillOpacity={0.2 * lit} stroke={litC} strokeWidth={sw + 0.6} strokeOpacity={lit} />}
      {children}
    </g>
  );
}

type P = [number, number];
const bez = (a: number, b: number, c: number, d: number, p: number) => { const q = 1 - p; return q * q * q * a + 3 * q * q * p * b + 3 * q * p * p * c + p * p * p * d; };
/** A curved arrow that draws itself (p 0..1), with an optional light pulse running along it (pulse 0..1). */
export function Wire({ a, b, c, d, p, col = C.teal, sw = 3.5, head = 13, pulse, o = 1 }: { a: P; b: P; c: P; d: P; p: number; col?: string; sw?: number; head?: number; pulse?: number; o?: number }) {
  if (p <= 0.01 || o <= 0.01) return null;
  const at = (q: number): P => [bez(a[0], b[0], c[0], d[0], q), bez(a[1], b[1], c[1], d[1], q)];
  const pts: P[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(at((i / n) * p));
  const tip = at(p);
  const prev = at(Math.max(0, p - 0.05));
  const ang = (Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) * 180) / Math.PI;
  const path = 'M' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L');
  const dot = pulse === undefined ? null : at(pulse);
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} stroke={col} strokeWidth={sw * 3.2} opacity={0.13} />
      <path d={path} stroke={col} strokeWidth={sw} />
      {head > 0 && <path d={`M${-head} ${-head * 0.62}L0 0L${-head} ${head * 0.62}`} stroke={col} strokeWidth={sw} transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang})`} />}
      {dot && p >= 1 && <><circle cx={dot[0]} cy={dot[1]} r={11} fill={col} opacity={0.25} /><circle cx={dot[0]} cy={dot[1]} r={5} fill="#fff" /></>}
    </g>
  );
}

/** Rounded result label such as O(1). */
export function Badge({ x, y, w, label, sub, col, k }: { x: number; y: number; w: number; label: string; sub?: string; col: string; k: number }) {
  if (k <= 0.01) return null;
  return (
    <Box x={x} y={y} w={w} h={72} c={col} lit={0.55} litC={col} r={14} scale={k}>
      <T x={sub ? -w / 2 + 20 : 0} y={0} s={38} c={col} w={700} a={sub ? 'start' : 'middle'} glow={1}>{label}</T>
      {sub && <T x={w / 2 - 20} y={1} s={25} a="end" sans>{sub}</T>}
    </Box>
  );
}

const RE = /(#.*$)|(f?"[^"]*"?)|\b(def|class|for|while|if|in|return|not|from|import)\b|\b(None|True|False)\b|\b(\d+)\b|\b(self)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
const TOK = [C.faint, '#6f9484', '#b7dd8f', C.violet, C.coral, C.amber, C.blue, C.teal, C.text, C.text, '#a9bfb5'];
export const tokenize = (line: string) => [...line.matchAll(RE)].map((m) => {
  let g = 1;
  while (g < 10 && m[g] === undefined) g++;
  return { s: m[0], c: TOK[g] ?? C.text };
});
/** The first n characters of a syntax-coloured line. */
export const CodeLine = memo(function CodeLine({ text, n, x, y, s }: { text: string; n: number; x: number; y: number; s: number }) {
  let left = n;
  return (
    <text x={x} y={y + s * 0.35} fontSize={s} fontFamily={MONO} fontWeight={500} xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
      {tokenize(text).map((k, i) => {
        if (left <= 0) return null;
        const part = k.s.slice(0, left);
        left -= k.s.length;
        return <tspan key={i} fill={k.c}>{part}</tspan>;
      })}
    </text>
  );
});
