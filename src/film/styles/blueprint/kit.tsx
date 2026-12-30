import type { ReactNode } from 'react';

/** Logical canvas. Everything is drawn in 1280 x 720 units and scaled to the stage box. */
export const W = 1280;
export const H = 720;

export const C = {
  bg: '#1b1b1d',
  panel: '#1f1f22',
  block: '#333338',
  line: '#f2f2f4',
  mid: '#8c8c94',
  dim: '#55555d',
  text: '#f4f4f6',
  soft: '#b9b9c1',
  blue: '#7db8ff',
  amber: '#ffc759',
  purple: '#c79bff',
  mint: '#52e5a3',
  coral: '#ff7b72',
  teal: '#4fd1b5',
  comment: '#6fa95f',
  fn: '#e3e0a4',
  num: '#b8d7a3',
} as const;

export const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
export const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// ---------- time and easing ----------
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const r2 = (v: number) => Math.round(v * 100) / 100;
export const linear = (x: number) => x;
export const outCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Settles with a small overshoot, like a soft spring. */
export const spring = (x: number) => {
  const c = 1.55;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
/** Eased 0..1 progress of a move that starts at `at` and lasts `dur` seconds. */
export const pr = (s: number, at: number, dur = 0.6, ease: (x: number) => number = outCubic) => ease(clamp((s - at) / dur));
/** A soft 0..1..0 pulse centred on the window [at, at + dur]. */
export const pulse = (s: number, at: number, dur: number) => {
  const x = clamp((s - at) / dur);
  return Math.sin(x * Math.PI);
};

// ---------- containers ----------
/** Shows children only between `from` and `to`, cross-fading at both ends. */
export function Beat({ s, from, to, fade = 0.6, children }: { s: number; from: number; to: number; fade?: number; children: ReactNode }) {
  if (s < from || s > to) return null;
  const i = pr(s, from, fade, inOut);
  const o = 1 - pr(s, to - fade, fade, inOut);
  return (
    <g opacity={r2(i * o)} transform={`translate(0 ${r2((1 - i) * 18 - (1 - o) * 18)})`}>{children}</g>
  );
}

export function At({ x = 0, y = 0, k = 1, o = 1, children }: { x?: number; y?: number; k?: number; o?: number; children: ReactNode }) {
  if (o <= 0.004) return null;
  return <g opacity={r2(o)} transform={`translate(${r2(x)} ${r2(y)}) scale(${Math.round(Math.max(0, k) * 1000) / 1000})`}>{children}</g>;
}

// ---------- text ----------
interface TProps { x: number; y: number; size?: number; fill?: string; w?: number; a?: 'start' | 'middle' | 'end'; sans?: boolean; o?: number; children: ReactNode }
/** Text whose y is its vertical centre. */
export function T({ x, y, size = 32, fill = C.text, w = 500, a = 'middle', sans, o = 1, children }: TProps) {
  if (o <= 0.004) return null;
  return (
    <text x={r2(x)} y={r2(y + size * 0.35)} fontSize={size} fill={fill} fontWeight={w} textAnchor={a} opacity={r2(o)}
      fontFamily={sans ? SANS : MONO} letterSpacing={sans && size > 36 ? '-0.015em' : undefined} xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
      {children}
    </text>
  );
}

const TONES: Record<string, string> = { b: C.blue, a: C.amber, p: C.purple, m: C.mint, c: C.coral };
/** "[m:word]" colours a word mint; b, a, p, c work the same way. */
export function rich(text: string): ReactNode[] {
  return text.split(/(\[[bapmc]:[^\]]+\])/).map((part, i) => {
    const m = /^\[([bapmc]):([^\]]+)\]$/.exec(part);
    return m ? <tspan key={i} fill={TONES[m[1] ?? 'b']} fontWeight={650}>{m[2]}</tspan> : <tspan key={i}>{part}</tspan>;
  });
}

/** Subtitle line at the foot of the stage. */
export function Captions({ s, items, end }: { s: number; items: [number, string][]; end: number }) {
  return (
    <>
      {items.map(([at, text], i) => {
        const to = items[i + 1]?.[0] ?? end + 1;
        if (s < at || s >= to) return null;
        const o = pr(s, at, 0.45) * (1 - pr(s, to - 0.3, 0.3));
        return <T key={at} x={W / 2} y={676 + (1 - pr(s, at, 0.45)) * 10} size={35} sans fill="#e6e6ea" w={500} o={o}>{rich(text)}</T>;
      })}
    </>
  );
}

export function Title({ s, children, at = 0 }: { s: number; children: ReactNode; at?: number }) {
  const p = pr(s, at, 0.7);
  return <T x={60 - (1 - p) * 24} y={62} size={42} sans w={700} a="start" o={p}>{children}</T>;
}

// ---------- shapes ----------
export const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${r2(x + r)} ${r2(y)}H${r2(x + w - r)}a${r} ${r} 0 0 1 ${r} ${r}V${r2(y + h - r)}a${r} ${r} 0 0 1 ${-r} ${r}H${r2(x + r)}a${r} ${r} 0 0 1 ${-r} ${-r}V${r2(y + r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** Any path, drawn on by p. */
export function Draw({ d, p = 1, stroke = C.line, sw = 3, fill = 'none', fillOpacity, glow = 0, o = 1, cap = 'round' }: {
  d: string; p?: number; stroke?: string; sw?: number; fill?: string; fillOpacity?: number; glow?: number; o?: number; cap?: 'round' | 'butt';
}) {
  if (p <= 0.002 || o <= 0.004) return null;
  const dash = p < 0.998 ? { pathLength: 1, strokeDasharray: '1 1.1', strokeDashoffset: Math.round((1 - p) * 1000) / 1000 } : {};
  return (
    <g opacity={r2(o)} fill="none" strokeLinecap={cap} strokeLinejoin="round">
      {fill !== 'none' && <path d={d} fill={fill} fillOpacity={(fillOpacity ?? 1) * p} />}
      {glow > 0.01 && <path d={d} stroke={stroke} strokeWidth={sw + 16} opacity={r2(0.1 * glow)} {...dash} />}
      {glow > 0.01 && <path d={d} stroke={stroke} strokeWidth={sw + 7} opacity={r2(0.2 * glow)} {...dash} />}
      <path d={d} stroke={stroke} strokeWidth={sw} {...dash} />
    </g>
  );
}

export function Box({ x, y, w, h, r = 10, ...rest }: { x: number; y: number; w: number; h: number; r?: number; p?: number; stroke?: string; sw?: number; fill?: string; fillOpacity?: number; glow?: number; o?: number }) {
  return <Draw d={rrect(x, y, w, h, r)} {...rest} />;
}

/** A joined row of cells: one outer frame, thin dividers that grow down. */
export function Row({ x, y, n, cw, h, p = 1, stroke = C.line, sw = 3, o = 1, glow = 0, r = 10 }: { x: number; y: number; n: number; cw: number; h: number; p?: number; stroke?: string; sw?: number; o?: number; glow?: number; r?: number }) {
  if (p <= 0 || o <= 0.004) return null;
  return (
    <g opacity={r2(o)}>
      {Array.from({ length: n - 1 }, (_, i) => {
        const q = clamp(p * 2 - 0.6 - i * 0.05);
        return q > 0 ? <line key={i} x1={r2(x + cw * (i + 1))} x2={r2(x + cw * (i + 1))} y1={r2(y)} y2={r2(y + h * q)} stroke={stroke} strokeOpacity={0.4} strokeWidth={2} /> : null;
      })}
      <Box x={x} y={y} w={n * cw} h={h} p={p} stroke={stroke} sw={sw} glow={glow} r={r} />
    </g>
  );
}

export type Pt = [number, number];
/** Curve from a to b through control c, drawn up to p, with an open chevron at the moving tip. */
export function Arrow({ a, b, c, p = 1, stroke = C.purple, sw = 3.5, head = 13, dot, o = 1, dash, glow }: {
  a: Pt; b: Pt; c?: Pt; p?: number; stroke?: string; sw?: number; head?: number; dot?: boolean; o?: number; dash?: string; glow?: boolean;
}) {
  if (p <= 0.01 || o <= 0.004) return null;
  const m: Pt = c ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const q1: Pt = [lerp(a[0], m[0], p), lerp(a[1], m[1], p)];
  const q2: Pt = [lerp(m[0], b[0], p), lerp(m[1], b[1], p)];
  const tip: Pt = [lerp(q1[0], q2[0], p), lerp(q1[1], q2[1], p)];
  const ang = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]);
  const hd = head * Math.min(1, p * 4);
  const arm = (k: number) => `${r2(tip[0] - hd * Math.cos(ang + k))} ${r2(tip[1] - hd * Math.sin(ang + k))}`;
  const d = `M${r2(a[0])} ${r2(a[1])}Q${r2(q1[0])} ${r2(q1[1])} ${r2(tip[0])} ${r2(tip[1])}`;
  return (
    <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={r2(o)}>
      {glow && <path d={d} strokeWidth={sw + 9} opacity={0.18} />}
      <path d={d} strokeDasharray={dash} />
      {head > 0 && <path d={`M${arm(0.55)}L${r2(tip[0])} ${r2(tip[1])}L${arm(-0.55)}`} />}
      {dot && <circle cx={r2(a[0])} cy={r2(a[1])} r={6} fill={stroke} stroke="none" />}
    </g>
  );
}

/** Point on a parabolic hop from a to b, lifted by `lift`. */
export const hop = (a: Pt, b: Pt, p: number, lift = 60): Pt => [lerp(a[0], b[0], p), lerp(a[1], b[1], p) - Math.sin(p * Math.PI) * lift];

/** Large Big-O verdict that pops in. */
export function BigO({ x, y, text, sub, tone, p, size = 84 }: { x: number; y: number; text: string; sub?: string; tone: string; p: number; size?: number }) {
  return (
    <At x={x} y={y} k={0.7 + 0.3 * spring(clamp(p))} o={clamp(p * 2)}>
      <T x={0} y={0} size={size} sans w={750} fill={tone}>{text}</T>
      {sub && <T x={0} y={size * 0.82} size={34} sans fill={tone}>{sub}</T>}
    </At>
  );
}

// ---------- code ----------
const TOKEN = /(#.*$)|("[^"]*")|\b(def|if|for|in|while|return|class|not|None|True|False)\b|\b(\d+)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_0-9"#]+)/g;
function tokens(line: string): { v: string; c: string }[] {
  const out: { v: string; c: string }[] = [];
  let prev = '';
  for (const m of line.matchAll(TOKEN)) {
    const v = m[0];
    const c = m[1] ? C.comment : m[2] ? C.amber : m[3] ? C.purple : m[4] ? C.num : prev === 'class' ? C.teal : m[5] ? C.fn : C.text;
    out.push({ v, c });
    if (v.trim()) prev = v;
  }
  return out;
}

/** Python panel. Types itself from `at`, then moves the current-line bar along `hl` ([time, line]; -1 hides it). */
export function Code({ s, x, y, w, lines, at = 0, size = 26, hl = [], cps = 55, frame = true, minLines }: {
  s: number; x: number; y: number; w: number; lines: string[]; at?: number; size?: number; hl?: [number, number][]; cps?: number; frame?: boolean; minLines?: number;
}) {
  const lh = size * 1.62;
  const pad = 26;
  const h = Math.max(lines.length, minLines ?? 0) * lh + pad * 1.5;
  let budget = Math.max(0, (s - at - 0.25) * cps);
  const total = lines.reduce((n, l) => n + l.length, 0);
  const typing = budget > 0 && budget < total;
  let hi = -1;
  hl.forEach(([time], i) => { if (time <= s) hi = i; });
  const cur = hl[hi];
  const before = hl[hi - 1];
  const q = cur ? pr(s, cur[0], 0.35, inOut) : 0;
  const on = !cur || cur[1] < 0 ? (before && before[1] >= 0 ? 1 - q : 0) : before && before[1] >= 0 ? 1 : q;
  const target = cur && cur[1] >= 0 ? cur[1] : before?.[1] ?? 0;
  const pos = before && before[1] >= 0 && cur && cur[1] >= 0 ? lerp(before[1], cur[1], q) : target;
  const top = y + pad * 0.75;
  return (
    <g>
      {frame && <Box x={x} y={y} w={w} h={h} r={14} p={pr(s, at, 0.8, inOut)} fill={C.panel} />}
      {on > 0.01 && (
        <g opacity={r2(on)}>
          <rect x={x + 9} y={r2(top + pos * lh)} width={w - 18} height={r2(lh)} rx={7} fill={C.blue} opacity={0.15} />
          <rect x={x + 9} y={r2(top + pos * lh + 5)} width={5} height={r2(lh - 10)} rx={2.5} fill={C.blue} />
        </g>
      )}
      {lines.map((line, i) => {
        if (budget <= 0) return null;
        const n = Math.min(line.length, Math.floor(budget));
        const last = budget < line.length;
        budget -= line.length;
        let left = n;
        return (
          <T key={i} x={x + pad} y={top + (i + 0.5) * lh} size={size} a="start">
            {tokens(line).map((tk, j) => {
              if (left <= 0) return null;
              const v = tk.v.slice(0, left);
              left -= tk.v.length;
              return <tspan key={j} fill={tk.c}>{v}</tspan>;
            })}
            {typing && last && <tspan fill={C.blue}>▏</tspan>}
          </T>
        );
      })}
    </g>
  );
}
