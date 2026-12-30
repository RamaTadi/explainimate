import { C, T, Box, Draw, Arrow, Row, pr, spring, clamp, r2, lerp, type Pt } from './kit';

/** Small line-art pictures of each structure. Drawn around (cx, cy), built by p from 0 to 1. */
interface I { cx: number; cy: number; p: number }

export function Node({ x, y, r = 24, label, p = 1, stroke = C.line, tone = C.blue, glow = 0, size, fill = C.bg, sw = 3 }: { x: number; y: number; r?: number; label?: string; p?: number; stroke?: string; tone?: string; glow?: number; size?: number; fill?: string; sw?: number }) {
  if (p <= 0.01) return null;
  const k = spring(clamp(p));
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) scale(${r2(k)})`}>
      {glow > 0.01 && <circle r={r + 9} fill={stroke} opacity={r2(0.2 * glow)} />}
      <circle r={r} fill={fill} stroke={stroke} strokeWidth={sw} />
      {label && <T x={0} y={0} size={size ?? r} fill={tone}>{label}</T>}
    </g>
  );
}

export function Edge({ a, b, p = 1, stroke = C.mid, sw = 3, o = 1 }: { a: Pt; b: Pt; p?: number; stroke?: string; sw?: number; o?: number }) {
  if (p <= 0.01) return null;
  return <line x1={a[0]} y1={a[1]} x2={r2(lerp(a[0], b[0], p))} y2={r2(lerp(a[1], b[1], p))} stroke={stroke} strokeWidth={sw} strokeLinecap="round" opacity={r2(o)} />;
}

export function MiniArray({ cx, cy, p }: I) {
  return (
    <g>
      <Row x={cx - 104} y={cy - 30} n={4} cw={52} h={60} p={pr(p, 0, 0.6)} />
      {['5', '2', '9', '4'].map((v, i) => <T key={i} x={cx - 78 + i * 52} y={cy} size={32} fill={C.blue} o={pr(p, 0.4 + i * 0.12, 0.2)}>{v}</T>)}
    </g>
  );
}

export function MiniList({ cx, cy, p }: I) {
  return (
    <g>
      {[0, 1].map((i) => <Arrow key={i} a={[cx - 56 + i * 82, cy]} b={[cx - 30 + i * 82 + 2, cy]} p={pr(p, 0.35 + i * 0.25, 0.3)} stroke={C.soft} head={10} sw={3} />)}
      {[0, 1, 2].map((i) => <Node key={i} x={cx - 82 + i * 82} y={cy} r={27} label={String(i + 1)} size={30} p={pr(p, i * 0.25, 0.4)} />)}
    </g>
  );
}

const TREE: Pt[] = [[0, -62], [-56, 0], [56, 0], [-86, 62], [-28, 62], [28, 62], [86, 62]];
export function MiniTree({ cx, cy, p, lit = [] }: I & { lit?: number[] }) {
  const at = (i: number): Pt => { const q = TREE[i] ?? [0, 0]; return [cx + q[0], cy + q[1]]; };
  return (
    <g>
      {[1, 2, 3, 4, 5, 6].map((i) => <Edge key={i} a={at((i - 1) >> 1)} b={at(i)} p={pr(p, 0.15 + i * 0.08, 0.25)} />)}
      {['4', '2', '6', '1', '3', '5', '7'].map((v, i) => {
        const [x, y] = at(i);
        const on = lit.includes(i);
        return <Node key={i} x={x} y={y} r={22} label={v} size={26} p={pr(p, i * 0.1, 0.35)} stroke={on ? C.mint : C.line} glow={on ? 1 : 0} />;
      })}
    </g>
  );
}

export function MiniHash({ cx, cy, p, lit = -1 }: I & { lit?: number }) {
  return (
    <g>
      {[['alice', '1'], ['brad', '2']].map(([k, v], i) => {
        const q = pr(p, i * 0.25, 0.5);
        const y = cy - 58 + i * 58;
        return (
          <g key={i}>
            <Box x={cx - 104} y={y} w={138} h={58} r={6} p={q} stroke={lit === i ? C.mint : C.line} glow={lit === i ? 1 : 0} />
            <Box x={cx + 34} y={y} w={70} h={58} r={6} p={q} stroke={lit === i ? C.mint : C.line} glow={lit === i ? 1 : 0} />
            <T x={cx - 35} y={y + 29} size={30} fill={C.blue} o={pr(p, 0.35 + i * 0.25, 0.25)}>{k}</T>
            <T x={cx + 69} y={y + 29} size={32} fill={C.amber} o={pr(p, 0.5 + i * 0.25, 0.25)}>{v}</T>
          </g>
        );
      })}
    </g>
  );
}

const G: Pt[] = [[-84, -46], [70, -54], [84, 48], [-58, 54]];
const GE: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 1]];
export function MiniGraph({ cx, cy, p, route = 0 }: I & { route?: number }) {
  const at = (i: number): Pt => { const q = G[i] ?? [0, 0]; return [cx + q[0], cy + q[1]]; };
  return (
    <g>
      {GE.map(([a, b], i) => <Edge key={i} a={at(a)} b={at(b)} p={pr(p, 0.2 + i * 0.12, 0.3)} />)}
      {route > 0 && <Edge a={at(0)} b={at(3)} p={clamp(route * 2)} stroke={C.amber} sw={6} />}
      {route > 0.5 && <Edge a={at(3)} b={at(2)} p={clamp(route * 2 - 1)} stroke={C.amber} sw={6} />}
      {['A', 'B', 'C', 'D'].map((v, i) => {
        const [x, y] = at(i);
        const on = route > 0 && (i === 0 || (i === 3 && route > 0.5) || (i === 2 && route >= 1));
        return <Node key={i} x={x} y={y} r={26} label={v} size={28} p={pr(p, i * 0.15, 0.35)} stroke={on ? C.amber : C.line} />;
      })}
    </g>
  );
}

export function MiniSort({ cx, cy, p }: I) {
  const from = [3, 0, 4, 1, 2];
  return (
    <g>
      {[30, 54, 78, 102, 126].map((h, i) => {
        const q = pr(p, 0.35 + i * 0.09, 0.4, spring);
        const x = lerp(from[i] ?? 0, i, q);
        const g = pr(p, 0, 0.3);
        return <rect key={i} x={r2(cx - 103 + x * 42)} y={r2(cy + 64 - h * g)} width={34} height={r2(h * g)} rx={5} fill={C.blue} />;
      })}
    </g>
  );
}

export function MiniSearch({ cx, cy, p }: I) {
  return (
    <g>
      {['1', '3', '4', '6', '7', '9'].map((v, i) => {
        const cut = i < 3 ? pr(p, 0.5, 0.2) : i === 3 || i === 5 ? pr(p, 0.75, 0.2) * 0.6 : 0;
        const hit = i === 4 ? pr(p, 0.8, 0.2) : 0;
        return (
          <g key={i} opacity={r2(pr(p, i * 0.05, 0.2) * (1 - cut * 0.72))}>
            <Box x={cx - 108 + i * 36} y={cy - 28} w={36} h={56} r={4} stroke={hit > 0.5 ? C.mint : C.line} glow={hit} sw={hit > 0.5 ? 4 : 2.5} />
            <T x={cx - 90 + i * 36} y={cy} size={28} fill={C.blue}>{v}</T>
          </g>
        );
      })}
    </g>
  );
}

const B: Pt[] = [[0, -62], [-56, 0], [56, 0], [-56, 62], [56, 62]];
export function MiniBacktrack({ cx, cy, p }: I) {
  const at = (i: number): Pt => { const q = B[i] ?? [0, 0]; return [cx + q[0], cy + q[1]]; };
  return (
    <g>
      {([[0, 1], [0, 2], [1, 3], [2, 4]] as [number, number][]).map(([a, b], i) => <Edge key={i} a={at(a)} b={at(b)} p={pr(p, 0.1 + i * 0.08, 0.25)} />)}
      {['', '1', '2', '2', '1'].map((v, i) => {
        const [x, y] = at(i);
        const on = [0, 0.45, 0.8, 0.55, 0.9][i] ?? 0;
        const dead = (i === 1 || i === 3) && p > 0.75;
        return <Node key={i} x={x} y={y} r={22} label={v} size={26} p={pr(p, i * 0.08, 0.3)} stroke={p > on + 0.1 ? (dead ? C.coral : C.amber) : C.line} />;
      })}
    </g>
  );
}

export function MiniTable({ cx, cy, p }: I) {
  const vals = [1, 1, 1, 1, 1, 2, 3, 4, 1, 3, 6, 10];
  return (
    <g>
      {vals.map((v, i) => {
        const x = cx - 100 + (i % 4) * 50;
        const y = cy - 69 + Math.floor(i / 4) * 46;
        const q = pr(p, 0.25 + i * 0.055, 0.15);
        return (
          <g key={i} opacity={r2(pr(p, 0, 0.2))}>
            <rect x={x} y={y} width={50} height={46} fill={C.blue} fillOpacity={r2(q * 0.16)} stroke={C.line} strokeWidth={2.5} />
            <T x={x + 25} y={y + 23} size={27} fill={C.amber} o={q}>{v}</T>
          </g>
        );
      })}
    </g>
  );
}

export function MiniBits({ cx, cy, p }: I) {
  return (
    <g>
      {['1011', '0110', '0010'].map((row, r) => [...row].map((b, i) => (
        <T key={`${r}${i}`} x={cx - 48 + i * 40} y={cy - 48 + r * 48 + (r === 2 ? 12 : 0)} size={36} fill={r === 2 ? C.mint : b === '1' ? C.amber : C.mid} o={pr(p, r * 0.25 + i * 0.06 + (r === 2 ? 0.15 : 0), 0.15)}>{b}</T>
      )))}
      <T x={cx - 92} y={cy} size={34} fill={C.purple} o={pr(p, 0.3, 0.2)}>&amp;</T>
      <Draw d={`M${cx - 104} ${cy + 28}H${cx + 96}`} p={pr(p, 0.5, 0.25)} sw={2.5} />
    </g>
  );
}
