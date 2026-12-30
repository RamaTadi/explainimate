import { C, T, Box, Arrow, Row, Beat, At, BigO, Code, Captions, Title, pr, pulse, hop, spring, inOut, clamp, lerp, r2, type Pt } from './kit';

const VALS = [5, 2, 9, 4, 7, 1];
const AX = 60, AY = 160, AW = 86, AH = 88;
const RX = 60, RW = 105.4, RY = 420, RH = 82;
const ramX = (i: number) => RX + (3 + i) * RW + RW / 2;

const SKY = ['#3b3560', '#574377', '#7d5490', '#b0668f', '#e08a84', '#ffb870', '#ffd98a'];
function pixel(c: number, r: number): string {
  const d = Math.hypot(c - 9.5, r - 6);
  const hill = 7.4 + Math.sin(c * 0.5 + 3.2) * 1.1;
  if (r > hill + 1.5) return '#1f4a4a';
  if (r > hill) return '#2f7566';
  if (d < 2.6) return '#fff1bd';
  if (d < 3.6) return '#f6a878';
  return SKY[Math.min(6, Math.floor(r * 0.78))] ?? C.blue;
}

/** 40-65 s */
export function Arrays({ s }: { s: number }) {
  const second = s >= 13;
  const i = second ? 5 : 3;
  const b = second ? 13 : 6.4;           // when this read starts
  const landed = pr(s, b + 3.4, 0.4);
  const addr = 40 + i * 4;
  const piece = (k: number) => pr(s, b + 0.7 + k * 0.45, 0.3);
  const time = pr(s, 20.4, 0.9, inOut);
  return (
    <g>
      <Beat s={s} from={0} to={17.8}>
        <Title s={s}>Arrays: items side by side</Title>
        <Row x={AX} y={AY} n={6} cw={AW} h={AH} p={pr(s, 0.3, 0.9, inOut)} />
        {VALS.map((v, k) => {
          const x = AX + AW * (k + 0.5);
          const inn = pr(s, 0.7 + k * 0.12, 0.45, spring);
          const [fx, fy] = hop([x, AY + AH / 2], [ramX(k), RY + RH / 2], pr(s, 3 + k * 0.22, 0.9, inOut), 40);
          const hot = k === i ? pr(s, b, 0.4) : 0;
          return (
            <g key={k}>
              <T x={x} y={AY - 24} size={34} fill={C.blue} w={hot > 0.5 ? 750 : 500} o={pr(s, 0.6 + k * 0.1, 0.4)}>{k}</T>
              {hot > 0 && <Box x={x - AW / 2} y={AY} w={AW} h={AH} r={6} stroke={C.blue} sw={4} glow={hot} o={hot} />}
              <T x={x} y={AY + AH / 2 - (1 - inn) * 60} size={48} fill={C.amber} o={clamp(inn)}>{v}</T>
              {s > 3 + k * 0.22 && <T x={fx} y={fy} size={46} fill={C.amber}>{v}</T>}
            </g>
          );
        })}
        {/* memory strip */}
        {Array.from({ length: 11 }, (_, k) => {
          const p = pr(s, 1.8 + k * 0.05, 0.5);
          const x = RX + k * RW;
          const other = k < 3 || k > 8;
          return (
            <g key={k} opacity={r2(p)}>
              {other && <><rect x={x + 6} y={RY + 6} width={RW - 12} height={RH - 12} rx={7} fill={C.block} /><T x={x + RW / 2} y={RY + RH / 2} size={32} fill={C.mid}>··</T></>}
              <T x={x + RW / 2} y={RY + RH + 27} size={31} fill={C.purple}>${28 + k * 4}</T>
            </g>
          );
        })}
        <Row x={RX} y={RY} n={11} cw={RW} h={RH} p={pr(s, 1.7, 0.9, inOut)} stroke={C.mid} />
        <Row x={RX} y={RY + RH} n={11} cw={RW} h={54} p={pr(s, 1.8, 0.9, inOut)} stroke={C.mid} />
        <Box x={RX + 3 * RW} y={RY} w={6 * RW} h={RH + 54} p={pr(s, 4.6, 0.8, inOut)} sw={4} />
        <T x={RX} y={RY - 26} size={32} sans w={650} a="start" fill={C.soft} o={pr(s, 1.9, 0.4)}>RAM</T>
        {/* the read */}
        <Beat s={s} from={b} to={second ? 18.6 : 13.2} fade={0.4}>
          <T x={60} y={322} size={36} a="start">
            <tspan fill={C.soft}>address = </tspan>
            <tspan fill={C.purple} opacity={r2(piece(0))}>40</tspan>
            <tspan opacity={r2(piece(1))}> + </tspan><tspan fill={C.blue} opacity={r2(piece(1))}>{i}</tspan>
            <tspan opacity={r2(piece(2))}> × 4</tspan>
            <tspan opacity={r2(piece(3))}> = </tspan><tspan fill={C.mint} fontWeight={700} opacity={r2(piece(3))}>{addr}</tspan>
          </T>
          <Arrow a={[ramX(0), RY + RH + 62]} b={[ramX(i), RY + RH + 62]} c={[(ramX(0) + ramX(i)) / 2, RY + RH + 128]} p={pr(s, b + 2.8, 0.7, inOut)} sw={4.5} head={16} glow />
          <T x={(ramX(0) + ramX(i)) / 2} y={RY + RH + 122} size={34} w={600} fill={C.purple} o={pr(s, b + 3, 0.4)}>one jump: +{i * 4}</T>
          <Box x={ramX(i) - RW / 2} y={RY} w={RW} h={RH + 54} r={8} stroke={C.mint} sw={5} glow={landed} o={landed} />
        </Beat>
        <Code s={s} x={650} y={112} w={570} at={4.6} lines={['# every number is 4 bytes', 'def read(start, i):', '    address = start + i * 4', '    return memory[address]']} hl={[[6.4, 1], [7.2, 2], [9.6, 3], [13, 1], [13.8, 2], [16.2, 3]]} />
      </Beat>

      <Beat s={s} from={17.6} to={26}>
        <Title s={s} at={17.6}>A photo is a huge array</Title>
        <g transform="translate(0 28)">
        <Box x={56} y={116} w={608} h={328 + 56} r={12} p={pr(s, 17.7, 0.8, inOut)} />
        {Array.from({ length: 216 }, (_, k) => {
          const c = k % 18, r = Math.floor(k / 18);
          const q = pr(s, 17.9 + (c + r * 1.6) * 0.045, 0.4);
          const sz = 30 * q;
          return q > 0 ? <rect key={k} x={r2(80 + c * 31.2 + 15 - sz / 2)} y={r2(128 + r * 30 + 15 - sz / 2)} width={r2(sz)} height={r2(sz)} rx={3} fill={pixel(c, r)} /> : null;
        })}
        {[[3, 0], [13, 9]].map(([c = 0, r = 0], k) => (
          <Box key={k} x={80 + c * 31.2 - 3} y={128 + r * 30 - 3} w={36} h={36} r={5} stroke={C.text} sw={5} glow={pr(s, 20.3, 0.4) * (0.6 + 0.4 * Math.sin(s * 4))} p={pr(s, 20 + k * 0.2, 0.4)} />
        ))}
        {['pixel 3', 'pixel 1,000,000'].map((label, k) => (
          <g key={k}>
            <T x={720} y={166 + k * 122} size={38} a="start" o={pr(s, 20 + k * 0.2, 0.4)}>{label}</T>
            <rect x={720} y={194 + k * 122} width={480} height={26} rx={13} fill={C.block} opacity={r2(pr(s, 20 + k * 0.2, 0.4))} />
            <rect x={720} y={194 + k * 122} width={r2(110 * time)} height={26} rx={13} fill={C.mint} />
            <T x={850} y={207 + k * 122} size={30} sans a="start" fill={C.mint} o={pr(s, 21.2, 0.4)}>1 step</T>
          </g>
        ))}
        <BigO x={960} y={422} text="O(1)" sub="constant time" tone={C.mint} p={pr(s, 21.8, 0.7, (x) => x)} size={104} />
        </g>
      </Beat>
      <Captions s={s} end={25} items={[
        [0.4, 'An array keeps items in [p:neighbouring boxes].'],
        [6.4, 'Want item [b:3]? Work out its address, then jump.'],
        [13, 'Item [b:5] is no slower. Still [m:one jump].'],
        [17.9, 'Any pixel, near or far, takes the same tiny time.'],
      ]} />
    </g>
  );
}

// ---------------------------------------------------------------- growing arrays
const GX = 60, GW = 72, GH = 84, TOP = 176, LOW = 384;
interface Gen { cap: number; born: number; rise: number; gone: number; items: { v: number; at: number; kind: 'here' | 'copy' | 'push' }[] }
const GENS: Gen[] = [
  { cap: 2, born: -9, rise: -9, gone: 5.2, items: [{ v: 0, at: 0.6, kind: 'here' }, { v: 4, at: 0.8, kind: 'here' }] },
  { cap: 4, born: 3.3, rise: 5.4, gone: 11.1, items: [{ v: 0, at: 4.1, kind: 'copy' }, { v: 4, at: 4.5, kind: 'copy' }, { v: 7, at: 6.1, kind: 'push' }, { v: 9, at: 7.7, kind: 'push' }] },
  { cap: 8, born: 9.5, rise: 11.3, gone: 99, items: [{ v: 0, at: 10, kind: 'copy' }, { v: 4, at: 10.2, kind: 'copy' }, { v: 7, at: 10.4, kind: 'copy' }, { v: 9, at: 10.6, kind: 'copy' }, { v: 2, at: 11.9, kind: 'push' }] },
];
const PUSHES = [{ v: 7, at: 1.9, land: 6.1 }, { v: 9, at: 7, land: 7.7 }, { v: 2, at: 8.7, land: 11.9 }];
const CHIP: Pt = [775, 572];
const COST = Array.from({ length: 32 }, (_, i) => (i > 0 && (i & (i - 1)) === 0 ? i + 1 : 1));

/** 65-90 s */
export function Growing({ s }: { s: number }) {
  const size = s < 6.6 ? 2 : s < 8.2 ? 3 : s < 12.4 ? 4 : 5;
  const cap = s < 5.4 ? 2 : s < 11.3 ? 4 : 8;
  const full = pulse(s, 2.4, 1) + pulse(s, 9, 0.7);
  const shown = clamp((s - 14.3) / 6) * 32;
  const done = Math.floor(shown);
  const writes = COST.slice(0, done).reduce((a, b) => a + b, 0);
  return (
    <g>
      <Beat s={s} from={0} to={13.6}>
        <Title s={s}>When the array is full, double it</Title>
        {GENS.map((g, gi) => {
          if (s < g.born || s > g.gone + 0.8) return null;
          const out = pr(s, g.gone, 0.6);
          const y = lerp(LOW, TOP, pr(s, g.rise, 0.6, inOut)) - out * 30;
          const p = pr(s, g.born < 0 ? 0.2 : g.born, 0.7, inOut);
          const live = s < g.gone;
          return (
            <g key={gi} opacity={r2(1 - out)}>
              {Array.from({ length: g.cap }, (_, k) => <T key={k} x={GX + GW * (k + 0.5)} y={y - 24} size={32} fill={C.blue} o={pr(p, 0.3 + k * 0.05, 0.4)}>{k}</T>)}
              <Row x={GX} y={y} n={g.cap} cw={GW} h={GH} p={p} stroke={live && y < LOW - 40 && full > 0.1 ? C.coral : s < g.rise ? C.purple : C.line} glow={live && y < LOW - 40 ? full : 0} sw={4} />
              {g.items.map((it, k) => {
                const x = GX + GW * (k + 0.5);
                const q = pr(s, it.at, 0.5, inOut);
                if (s < it.at) return null;
                const from: Pt = it.kind === 'copy' ? [x, TOP + GH / 2] : it.kind === 'push' ? [CHIP[0] + 48, CHIP[1]] : [x, y - 40];
                const [vx, vy] = hop(from, [x, y + GH / 2], q, it.kind === 'push' ? 70 : 0);
                return <T key={k} x={vx} y={vy} size={46} fill={C.amber} o={it.kind === 'here' ? q : 1}>{it.v}</T>;
              })}
            </g>
          );
        })}
        <T x={GX} y={508} size={34} sans w={600} a="start" fill={C.purple} o={pr(s, 3.6, 0.4) * (1 - pr(s, 5.2, 0.4)) + pr(s, 9.6, 0.4) * (1 - pr(s, 11.1, 0.4))}>new area, twice as big: copy across</T>
        <T x={GX + 170} y={TOP + GH / 2} size={34} sans w={600} a="start" fill={C.coral} o={pr(s, 2.4, 0.3) * (1 - pr(s, 5, 0.4))}>full!</T>
        {[[6.3, 8.8], [12.2, 13.6]].map(([a = 0, b = 0]) => s > a && s < b && <BigO key={a} x={346} y={410} text="1 step" sub="nothing to copy" tone={C.mint} p={pr(s, a, 0.6, (x) => x) * (1 - pr(s, b - 0.35, 0.35))} size={84} />)}
        <Code s={s} x={690} y={112} w={530} at={0.3} lines={['def push(self, n):', '    if self.size == self.cap:', '        self.resize()  # x2', '    self.arr[self.size] = n', '    self.size += 1']}
          hl={[[1.9, 0], [2.4, 1], [3.3, 2], [6, 3], [6.6, 4], [7, 0], [7.3, 1], [7.7, 3], [8.2, 4], [8.7, 0], [9, 1], [9.5, 2], [11.8, 3], [12.4, 4]]} />
        <T x={800} y={424} size={38} a="start" o={pr(s, 1, 0.5)}><tspan fill={C.soft}>size = </tspan><tspan fontWeight={750}>{size}</tspan><tspan fill={C.soft}>   cap = </tspan><tspan fontWeight={750} fill={C.mint}>{cap}</tspan></T>
        {PUSHES.map((c) => {
          const o = pr(s, c.at, 0.35) * (1 - pr(s, c.land, 0.15));
          return (
            <At key={c.v} x={CHIP[0]} y={CHIP[1] + (1 - pr(s, c.at, 0.45, spring)) * 40} o={o}>
              <Box x={-120} y={-42} w={240} h={84} r={42} stroke={C.amber} fill={C.amber} fillOpacity={0.12} />
              <T x={0} y={0} size={40}><tspan fill={C.fn}>push</tspan>(<tspan fill={C.amber}>{c.v}</tspan>)</T>
            </At>
          );
        })}
      </Beat>

      <Beat s={s} from={13.4} to={26}>
        <T x={60} y={66} size={46} sans w={700} a="start">The cost of every push</T>
        <T x={60} y={134} size={35} sans a="start" fill={C.soft} o={pr(s, 14.2, 0.4)}>{writes} writes ÷ {done} pushes<tspan fill={C.amber} fontWeight={650} opacity={r2(pr(s, 20.5, 0.4))}> ≈ 2 per push</tspan></T>
        <BigO x={980} y={200} text="O(1)" sub="on average (amortized)" tone={C.mint} p={pr(s, 21.2, 0.7, (x) => x)} size={104} />
        {COST.map((c, k) => {
          const q = spring(clamp((shown - k) * 1.1));
          if (shown <= k) return null;
          const h = c === 1 ? 26 : c * 21.5;
          const x = 64 + k * 36.2;
          return (
            <g key={k}>
              <rect x={r2(x)} y={r2(590 - h * q)} width={27} height={r2(h * q)} rx={5} fill={c === 1 ? C.mint : C.coral} fillOpacity={c === 1 ? 1 : 0.42} />
              {c > 1 && <T x={x + 13.5} y={590 - h * q - 24} size={34} fill={C.coral} o={clamp(q)}>{c}</T>}
            </g>
          );
        })}
        <Box x={58} y={592} w={1164 * pr(s, 13.6, 0.8, inOut) + 6} h={1} r={0.5} sw={2.5} />
        <rect x={58} y={543} width={r2(1170 * pr(s, 20.3, 0.9, inOut))} height={5} rx={2.5} fill={C.amber} />
      </Beat>
      <Captions s={s} end={25} items={[
        [0.4, 'A Python list starts small and grows as you add.'],
        [3.2, 'No room left: get [p:twice the space] and copy across.'],
        [6.9, 'Room to spare again, so the next add is [m:quick].'],
        [8.9, 'Full once more: 4 boxes become [p:8].'],
        [13.8, 'A few adds are [c:slow]. Nearly all are [m:instant].'],
        [20.2, 'Your feed grows this way with every scroll.'],
      ]} />
    </g>
  );
}
