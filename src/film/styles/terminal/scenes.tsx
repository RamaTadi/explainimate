import { memo } from 'react';
import { Badge, Box, C, T, Wire, clamp, flash, io, lin, mix, out, pop, win } from './lib';

/** Every scene draws in a 752 x 400 space and is a pure function of film time. */
type S = { t: number };
const W = 752;
const CW = 84;
const X0 = 40;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const loop = (t: number, period: number, off = 0) => (((t + off) % period) + period) % period / period;

/* ---------- RAM ---------- */
const BYTES: Record<number, { v: number; at: number }> = { 0: { v: 97, at: 22 }, 4: { v: 0, at: 31.9 }, 5: { v: 0, at: 32.3 }, 6: { v: 3, at: 32.7 }, 7: { v: 232, at: 33.1 } };
const bits = (v: number) => v.toString(2).padStart(8, '0').split('');
export function Ram({ t }: S) {
  const pan = -CW * 8 * (1 - io(t, 16.8, 3.4));
  const bitsK = win(t, 24.5, 29.8);
  const wordK = win(t, 33.4, 36.7);
  const tabsK = out(t, 37, 0.5);
  const y = 58, h = 86;
  return (
    <g>
      <g clipPath="url(#trm-clip)">
        <g transform={`translate(${pan} 0)`}>
          {range(17).map((i) => {
            const b = BYTES[i];
            const x = X0 + i * CW;
            const born = 14.7 + Math.abs(15 - i) * 0.09;
            const wave = clamp(1 - Math.abs(lin(t, 18.6, 21.4) * 11 - 1 - i) / 1.4) * (t < 21.5 ? 1 : 0);
            const lit = Math.max(wave * 0.8, b ? flash(t, b.at, 1.4) : 0, i === 0 ? bitsK * 0.6 : 0, b && i > 0 ? wordK * 0.6 : 0);
            return (
              <g key={i} opacity={out(t, born, 0.4)}>
                <Box x={x + 3} y={y} w={CW - 6} h={h} lit={lit} litC={i === 0 || !b ? C.amber : C.violet} c={b && t > b.at ? '#58766a' : C.line}>
                  {b && t > b.at ? <T x={0} y={mix(-30, 0, pop(t, b.at))} s={b.v > 99 ? 32 : 36} c={C.amber} w={700} o={out(t, b.at, 0.3)}>{b.v}</T> : <T x={0} y={0} s={24} c={C.faint}>·</T>}
                </Box>
                <T x={x + CW / 2} y={y + h + 25} s={25} c={wave > 0.2 ? '#fff' : C.violet}>{'$' + i}</T>
              </g>
            );
          })}
        </g>
      </g>
      <T x={X0 + 4} y={26} s={26} c={C.dim} a="start" sans o={win(t, 15, 30.6)}>one box = 1 byte</T>
      {t > 33 && <g opacity={out(t, 33.4)}>
        <path d={`M${X0 + 4 * CW + 6} 48v-12h${4 * CW - 12}v12`} fill="none" stroke={C.violet} strokeWidth={3} />
        <T x={X0 + 6 * CW} y={18} s={28} c={C.violet} w={600}>4 bytes</T>
      </g>}

      {/* empty space hint before the first value */}
      <g opacity={win(t, 15.4, 21.6)}>
        <T x={W / 2} y={262} s={50} c={C.violet} w={700} glow={1}>{'$' + String(Math.floor(lin(t, 15.4, 21) ** 2 * 8_000_000_000).toLocaleString('en-US'))}</T>
        <T x={W / 2} y={320} s={28} c={C.dim} sans>billions of boxes in a typical laptop</T>
      </g>

      {/* one byte, opened up */}
      <g opacity={win(t, 22.2, 24.1)}>
        <T x={W / 2} y={272} s={52} c={C.amber} w={700} glow={1}>{'"a"  →  97'}</T>
        <T x={W / 2} y={330} s={28} c={C.dim} sans>every letter has an agreed number</T>
      </g>
      {bitsK > 0 && <g opacity={bitsK}>
        <path d={`M${X0 + 6} ${y + h + 44}H${X0 + CW - 6}L640 244H40Z`} fill="url(#trm-beam)" />
        {bits(97).map((b, i) => {
          const at = 24.8 + i * 0.24;
          const on = b === '1' && t > at + 0.15;
          return <Box key={i} x={40 + i * 76} y={248} w={68} h={76} scale={pop(t, at)} lit={on ? 0.35 + flash(t, at, 1) * 0.65 : 0} c={on ? C.amber : '#58766a'}>
            <T x={0} y={0} s={42} c={on ? C.amber : C.dim} w={700}>{t > at + 0.15 ? b : '?'}</T>
          </Box>;
        })}
        <T x={40} y={360} s={31} c={C.violet} w={600} a="start" o={out(t, 26.9)}>1 byte = 8 bits</T>
        <T x={644} y={360} s={31} c={C.amber} w={600} a="end" o={out(t, 27.5)}>64+32+1 = 97</T>
      </g>}

      {/* four bytes = 32 bits */}
      <g opacity={win(t, 30.9, 33.1, 0.3)}>
        <T x={W / 2} y={290} s={62} c={C.amber} w={700} glow={1}>n = 1000</T>
      </g>
      {wordK > 0 && <g opacity={wordK}>
        {[0, 0, 3, 232].map((v, g) => <g key={g} opacity={out(t, 33.5 + g * 0.2)}>
          <path d={`M${X0 + (4 + g) * CW + 8} ${y + h + 44}h${CW - 16}L${40 + g * 172 + 160} 234h-160Z`} fill="url(#trm-beam2)" />
          <rect x={36 + g * 172} y={232} width={164} height={54} rx={8} fill="none" stroke={C.violet} strokeWidth={3} />
          {bits(v).map((b, i) => <rect key={i} x={42 + g * 172 + i * 19.2} y={239} width={16.5} height={40} rx={3} fill={b === '1' ? C.amber : '#1d2d27'} opacity={out(t, 33.7 + g * 0.2 + i * 0.05)} />)}
          <T x={118 + g * 172} y={314} s={26} c={C.dim}>8 bits</T>
        </g>)}
        <T x={W / 2} y={366} s={44} c={C.violet} w={700} glow={1} o={out(t, 34.8)}>4 × 8 = 32 bits</T>
      </g>}

      {/* browser tabs filling memory */}
      {tabsK > 0 && <g opacity={tabsK}>
        {range(40).map((i) => {
          const at = 37.1 + i * 0.05;
          return <g key={i} transform={`translate(${40 + (i % 20) * 33.8} ${206 + Math.floor(i / 20) * 40})`} opacity={out(t, at, 0.25)}>
            <path d="M0 30V9Q0 2 7 2H22Q28 2 29 8V30Z" fill={i % 7 === 2 ? C.teal : '#24413a'} /><circle cx={9} cy={13} r={3.5} fill={C.text} opacity={0.65} />
          </g>;
        })}
        {(() => { const f = 0.08 + 0.86 * io(t, 37.1, 2.1); return <>
          <rect x={40} y={302} width={672} height={34} rx={10} fill={C.cell} stroke={C.line} strokeWidth={2} />
          <rect x={44} y={306} width={664 * f} height={26} rx={7} fill={f > 0.8 ? C.coral : f > 0.5 ? C.amber : C.teal} />
          <T x={40} y={366} s={30} a="start" sans>RAM in use</T><T x={712} y={366} s={34} a="end" c={f > 0.8 ? C.coral : C.amber} w={700}>{Math.round(f * 100)}%</T>
        </>; })()}
      </g>}
    </g>
  );
}

/* ---------- Arrays ---------- */
const NUMS = [5, 2, 9, 4, 7, 1];
const PIX = { c: 28, r: 8, s: 24 };
const SKY = ['#1b2550', '#33306a', '#5d3a7a', '#94487b', '#cc6370', '#f08a62', '#24505a', '#173a46'];
const Photo = memo(function Photo() {
  return <g>{range(PIX.c * PIX.r).map((i) => {
    const c = i % PIX.c, r = Math.floor(i / PIX.c);
    const d = Math.hypot(c - 19.5, r - 4.6);
    const sun = d < 2.5 && r < 6;
    const hill = r >= 6 - (Math.sin(c * 0.45) > 0.55 && c < 14 ? 1 : 0) && r < 6;
    const sea = r >= 6 && Math.abs(c - 19.5) < 3 - (r - 6) && (c + r) % 2 === 0;
    return <rect key={i} x={c * PIX.s} y={r * PIX.s} width={PIX.s - 1.5} height={PIX.s - 1.5} rx={3} fill={sun ? '#ffd98a' : sea ? '#f3a56c' : hill ? '#3a2b55' : SKY[r]} opacity={d < 4 && !sun && r < 6 ? 1 : 0.88} />;
  })}</g>;
});
export function Arr({ t }: S) {
  const y = 62, h = 84;
  const second = t >= 58.6;
  const i = second ? 5 : 3;
  const f0 = second ? 58.7 : 51.4;
  const jumpAt = second ? 59.2 : 54.5;
  const formK = t < 51.3 ? 0 : 1 - lin(t, 60.9, 61.3);
  const piece = (k: number) => (second ? out(t, f0 + (k > 1 ? 0.1 : 0), 0.3) : out(t, f0 + k * 0.42, 0.4));
  const photo = out(t, 61.2, 0.7);
  const parts: [string, string, string][] = [['$100', C.violet, 'start'], ['+', C.dim, ''], [String(i), C.blue, 'i'], ['×', C.dim, ''], ['4', C.teal, 'size'], ['=', C.dim, ''], ['$' + (100 + i * 4), C.mint, 'address']];
  const px = [92, 172, 226, 280, 334, 392, 484];
  return (
    <g>
      {range(8).map((n) => {
        const k = n - 1;
        const v = NUMS[k];
        const at = 43.7 + k * 0.3;
        const x = X0 + n * CW;
        const inArr = v !== undefined;
        const hit = inArr && ((k === 3 && t > 55.2 && t < 58.6) || (k === 5 && t > 59.8)) ? 0.65 : 0;
        const hitFlash = k === 3 ? flash(t, 55.2) : k === 5 ? flash(t, 59.8) : 0;
        return (
          <g key={n} opacity={out(t, 39.6 + n * 0.05, 0.3)}>
            {inArr && <T x={x + CW / 2} y={34} s={29} c={hit ? '#fff' : C.blue} w={600} o={out(t, at + 0.2)}>{k}</T>}
            <Box x={x + 1} y={y} w={CW - 2} h={h} r={6} c={inArr && t > at ? '#8fb0a3' : C.line} lit={Math.max(inArr ? flash(t, at, 0.9) * 0.8 : 0, hit, hitFlash)} litC={hit || hitFlash ? C.mint : C.amber}>
              {inArr ? <T x={0} y={mix(-60, 0, pop(t, at, 0.55))} s={44} c={hit ? C.mint : C.amber} w={700} o={out(t, at, 0.3)}>{v}</T> : <g><rect x={-34} y={-34} width={68} height={68} rx={6} fill="#1b2924" /><T x={0} y={0} s={26} c={C.faint}>··</T></g>}
            </Box>
            <T x={x + CW / 2} y={y + h + 25} s={24} c={C.violet}>{'$' + (96 + n * 4)}</T>
          </g>
        );
      })}
      {/* before the values land */}
      <T x={W / 2} y={286} s={42} c={C.teal} w={600} o={win(t, 40, 46.2)} glow={1}>6 numbers, no gaps</T>
      {/* +4 hops */}
      {t < 51.8 && <g opacity={win(t, 46.6, 51)}>
        {range(5).map((k) => {
          const a = X0 + (k + 1.5) * CW + 8, b = a + CW - 16, p = io(t, 46.8 + k * 0.4, 0.5);
          return <g key={k}><Wire a={[a, 194]} b={[a + 6, 238]} c={[b - 6, 238]} d={[b, 196]} p={p} col={C.violet} head={10} /><T x={(a + b) / 2} y={254} s={28} c={C.violet} w={600} o={p}>+4</T></g>;
        })}
        <T x={W / 2} y={334} s={40} c={C.violet} w={600} o={out(t, 48.6)} glow={1}>each item is 4 bytes wide</T>
      </g>}
      {/* formula and jump */}
      {formK > 0 && <g opacity={formK}>
        <Wire a={[X0 + 1.5 * CW, 194]} b={[X0 + 1.7 * CW, 258]} c={[X0 + (i + 1.3) * CW, 258]} d={[X0 + (i + 1.5) * CW, 198]} p={io(t, jumpAt, 0.7)} col={C.mint} pulse={loop(t, 1.3)} />
        <rect x={30} y={266} width={692} height={114} rx={14} fill={C.paneHi} stroke={C.line} strokeWidth={2} opacity={second ? 1 : out(t, 51.3)} />
        {parts.map(([s, c, l], k) => <g key={k}>
          <T x={px[k] ?? 0} y={308} s={40} c={c} w={700} o={piece(k)} glow={k === 6 ? 1 : 0}>{s}</T>
          {l && <T x={px[k] ?? 0} y={353} s={25} c={C.dim} sans o={piece(k)}>{l}</T>}
        </g>)}
        <g transform={`translate(636 320) scale(${pop(t, 55.6)})`}><T x={0} y={0} s={52} c={C.mint} w={800} glow={1.2}>O(1)</T></g>
      </g>}
      {/* a photo is an array */}
      {photo > 0 && <g opacity={photo}>
        <clipPath id="trm-photo"><rect x={0} y={0} width={672 * io(t, 61.2, 1.1)} height={192} /></clipPath>
        <g transform="translate(40 200)"><g clipPath="url(#trm-photo)"><Photo /></g>
          <Box x={3 * PIX.s - 1} y={-1} w={24} h={24} r={4} fill="none" c="#fff" sw={3} lit={0.4 + flash(t, 62.3)} litC={C.mint} o={out(t, 62.3)} />
          <Box x={24 * PIX.s - 1} y={5 * PIX.s - 1} w={24} h={24} r={4} fill="none" c="#fff" sw={3} lit={0.4 + flash(t, 63)} litC={C.mint} o={out(t, 63)} />
          <Box x={22} y={34} w={164} h={44} r={9} fill="#08120ee8" c={C.mint} o={out(t, 62.4)}><T x={0} y={0} s={28}>pixel 3</T></Box>
          <Box x={358} y={66} w={262} h={44} r={9} fill="#08120ee8" c={C.mint} o={out(t, 63.1)}><T x={0} y={0} s={28}>pixel 1,000,000</T></Box>
        </g>
      </g>}
    </g>
  );
}

/* ---------- Growing arrays ---------- */
const BLOCKS = [
  { cap: 2, born: 66.4, swap: 0, die: 76.2, vals: [[3, 71.2], [7, 72.2]] },
  { cap: 4, born: 74.2, swap: 76.2, die: 81, vals: [[3, 74.9, 1], [7, 75.4, 1], [1, 76.9], [8, 77.7]] },
  { cap: 8, born: 79.1, swap: 81, die: 999, vals: [[3, 79.6, 1], [7, 79.9, 1], [1, 80.2, 1], [8, 80.5, 1], [5, 81.5], [6, 82.1]] },
];
const PUSH_AT = [71.2, 72.2, 76.9, 77.7, 81.5, 82.1];
const COST = range(32).map((i) => ([2, 4, 8, 16].includes(i) ? i + 1 : 1));
export function Grow({ t }: S) {
  const base = 386, u = 8.4;
  const full = Math.max(win(t, 73.2, 74.6, 0.2), win(t, 78.4, 79.2, 0.2));
  const shake = full > 0.05 ? Math.sin(t * 42) * 3 * Math.max(flash(t, 73.2, 0.6), t > 78 ? flash(t, 78.4, 0.6) : 0) : 0;
  return (
    <g>
      {BLOCKS.map((b, bi) => {
        const y = b.swap ? mix(136, 34, io(t, b.swap, 0.55)) : 34;
        const o = out(t, b.born, 0.4) * (1 - lin(t, b.die, b.die + 0.4));
        if (o <= 0) return null;
        const isFull = full > 0 && ((bi === 0 && t < 76) || (bi === 1 && t > 78));
        return <g key={bi} opacity={o} transform={`translate(${isFull ? shake : 0} 0)`}>
          {range(b.cap).map((i) => {
            const v = b.vals[i];
            const at = v?.[1] ?? 999;
            const copied = v?.[2] === 1;
            const p = io(t, at, 0.5);
            const col = isFull ? C.coral : t > at ? '#8fb0a3' : C.line;
            return <g key={i}>
              <Box x={X0 + i * CW + 1} y={y} w={CW - 2} h={70} r={6} c={col} scale={pop(t, b.born + i * 0.05, 0.35)} lit={Math.max(flash(t, at + 0.1, 0.8), isFull ? full * 0.6 : 0)} litC={isFull ? C.coral : copied ? C.violet : C.mint} />
              {v && t > at && <T x={X0 + (i + 0.5) * CW} y={copied ? mix(69, y + 35, p) : mix(y - 14, y + 35, pop(t, at, 0.45))} s={42} c={C.amber} w={700} o={copied ? 1 : out(t, at, 0.2)}>{v[0]}</T>}
            </g>;
          })}
          {b.swap > 0 && t < b.swap && <T x={X0 + b.cap * CW + 18} y={171} s={29} c={C.violet} a="start" w={600}>{b.cap < 8 ? 'new, 2× bigger' : ''}</T>}
        </g>;
      })}
      {t < 81 && <T x={X0 + (t > 76.2 ? 4 : 2) * CW + 22} y={69} s={36} c={C.coral} a="start" w={700} o={full} glow={1}>full!</T>}
      <T x={X0 + 2 * CW + 22} y={69} s={29} c={C.dim} a="start" sans o={win(t, 67, 72.8)}>room for 2 items</T>
      {t < 67 && range(8).map((i) => <g key={i} opacity={win(t, 64.5 + i * 0.05, 66.2, 0.3)}>
        <rect x={X0 + i * CW + 3} y={36} width={CW - 6} height={66} rx={8} fill="none" stroke={C.faint} strokeWidth={2.5} strokeDasharray="8 9" strokeDashoffset={-t * 14} />
        <T x={X0 + (i + 0.5) * CW} y={69} s={34} c={C.faint}>?</T></g>)}
      <T x={W / 2} y={170} s={42} c={C.teal} w={600} glow={1} o={win(t, 64.6, 66.4, 0.3)}>how much space to ask for?</T>
      {/* cost of every add */}
      <T x={X0} y={240} s={27} c={C.dim} a="start" sans o={win(t, 67.4, 83.4)}>work done per add</T>
      <path d={`M${X0} ${base}h${672 * out(t, 65, 1)}`} stroke={C.dim} strokeWidth={2.5} />
      {t < 71.2 && range(32).map((i) => <circle key={i} cx={X0 + i * 21 + 10} cy={base - 12} r={3} fill={C.faint} opacity={0.35 + 0.65 * clamp(1 - Math.abs(loop(t, 2.2) * 36 - 2 - i) / 3)} />)}
      {COST.map((c, i) => {
        const at = PUSH_AT[i] ?? 83.2 + (i - 6) * 0.1;
        const hh = c * u * pop(t, at, 0.4);
        if (hh <= 0) return null;
        const slow = c > 1;
        return <g key={i}><rect x={X0 + i * 21 + 2} y={base - 2 - hh} width={17} height={hh} rx={3} fill={slow ? C.coral : C.mint} opacity={slow ? 0.8 : 1} />
          {slow && <T x={X0 + i * 21 + 10} y={base - hh - 19} s={25} c={C.coral} w={700} o={out(t, at)}>{c}</T>}</g>;
      })}
      {t > 86 && <g>
        <path d={`M${X0} ${base - 1.94 * u - 2}h${672 * io(t, 86.1, 0.9)}`} stroke={C.amber} strokeWidth={3.5} />
        <T x={712} y={base - 1.94 * u - 22} s={26} c={C.amber} a="end" w={600} o={out(t, 86.8)}>average ≈ 1.9</T>
      </g>}
      {t > 84.6 && <g>
        <T x={X0} y={150} s={32} c={C.text} a="start" w={600} o={out(t, 84.8)}>62 writes ÷ 32 adds</T>
        <Badge x={432} y={130} w={280} label="O(1)" sub="on average" col={C.mint} k={pop(t, 86.4)} />
      </g>}
    </g>
  );
}

/* ---------- Linked list ---------- */
const NODES = [
  { v: 'dawn', a: '$20', n: '$160', x: 24, y: 46, at: 109.8 },
  { v: 'sun', a: '$160', n: '$96', x: 290, y: 46, at: 98 },
  { v: 'moon', a: '$96', n: '$212', x: 530, y: 148, at: 96.8 },
  { v: 'rain', a: '$212', n: '$48', x: 96, y: 196, at: 95.6 },
  { v: 'star', a: '$48', n: 'None', x: 470, y: 312, at: 94.4 },
];
const NW = 196, NH = 66;
const WALK = [0, 101.4, 102.8, 104.4, 106];
export function Linked({ t }: S) {
  const wire = (i: number, p: number, hop: number) => {
    const pulse = hop > 0 && hop < 1 ? hop : undefined;
    const col = hop > 0 ? C.amber : C.teal;
    if (i === 0) return <Wire key={i} a={[200, 79]} b={[230, 79]} c={[250, 79]} d={[284, 79]} p={p} col={C.mint} pulse={loop(t, 1.2)} />;
    if (i === 1) return <Wire key={i} a={[466, 79]} b={[570, 70]} c={[628, 84]} d={[628, 142]} p={p} col={col} pulse={pulse} />;
    if (i === 2) return <Wire key={i} a={[706, 200]} b={[690, 270]} c={[420, 226]} d={[298, 228]} p={p} col={col} pulse={pulse} />;
    return <Wire key={i} a={[272, 248]} b={[280, 330]} c={[380, 345]} d={[464, 345]} p={p} col={col} pulse={pulse} />;
  };
  const cur = t < 101.4 || t > 107.6 ? -1 : t < 102.8 ? 1 : t < 104.4 ? 2 : t < 106 ? 3 : 4;
  return (
    <g>
      <g opacity={0.9}>
        {range(50).map((i) => {
          const c = i % 10, r = Math.floor(i / 10);
          const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.4);
          return <rect key={i} x={8 + c * 74} y={6 + r * 79} width={68} height={72} rx={6} fill={i % 7 === 3 || i % 11 === 5 ? '#14231d' : 'none'} stroke="#1a2a24" strokeWidth={2} opacity={out(t, 89.5 + (c + r) * 0.03, 0.4) * (0.6 + 0.4 * tw)} />;
        })}
      </g>
      <g opacity={win(t, 89.6, 93.9)}>
        <T x={W / 2} y={170} s={44} c={C.teal} w={700} glow={1}>no neighbours needed</T>
        <T x={W / 2} y={230} s={30} c={C.dim} sans>any free box will do</T>
      </g>
      {[1, 2, 3].map((i) => wire(i, io(t, (NODES[i]?.at ?? 0) + 0.4, 0.7), lin(t, WALK[i + 1] ?? 0, (WALK[i + 1] ?? 0) + 0.6)))}
      {wire(0, io(t, 110.4, 0.6), 0)}
      {NODES.map((n, i) => {
        const k = pop(t, n.at);
        if (k <= 0) return null;
        const on = i === cur ? 1 : 0;
        const visited = i > 0 && t > (WALK[i] ?? 999) && t < 109;
        const col = i === 0 ? C.mint : on ? C.amber : visited ? '#c79a55' : '#8fb0a3';
        return <g key={i}>
          <T x={n.x + 4} y={n.y - 17} s={25} c={C.violet} a="start" w={600} o={out(t, n.at)}>{n.a}</T>
          <Box x={n.x} y={n.y} w={NW} h={NH} scale={k} c={col} lit={Math.max(on * 0.8, flash(t, n.at, 1.2))} litC={i === 0 ? C.mint : C.amber} fill="#12211c" r={10} sw={2.5}>
            <path d={`M4 ${-NH / 2}V${NH / 2}`} stroke={col} strokeWidth={2} />
            <T x={-NW / 4 + 2} y={0} s={31} c={C.amber} w={700}>{n.v}</T>
            <T x={NW / 4 + 2} y={0} s={27} c={n.n === 'None' ? C.dim : C.violet}>{n.n}</T>
          </Box>
          {on > 0 && <T x={n.x + NW - 2} y={n.y - 17} s={25} c={C.amber} a="end" w={700}>song</T>}
        </g>;
      })}
      <T x={24} y={296} s={24} c={C.dim} a="start" sans o={win(t, 98.6, 101.2)}>name + next address</T>
      <Badge x={24} y={318} w={250} label="O(n)" sub="to reach" col={C.coral} k={pop(t, 107.4)} />
      <g transform={`translate(0 ${mix(12, 0, out(t, 111))})`}><Badge x={306} y={118} w={214} label="O(1)" sub="to add" col={C.mint} k={pop(t, 111)} /></g>
    </g>
  );
}

/* ---------- Stack and queue ---------- */
const PLATES = [{ v: 'type', at: 118.7 }, { v: 'bold', at: 119.7 }, { v: 'paste', at: 120.7 }];
const ORDERS = [{ v: 'tea', at: 126.2, go: 129.2 }, { v: 'rice', at: 126.5, go: 132.8 }, { v: 'soup', at: 127.6, go: 999 }, { v: 'cake', at: 131.4, go: 999 }];
export function StackQueue({ t }: S) {
  const popP = io(t, 122.2, 0.9);
  const press = win(t, 121.9, 122.4, 0.15);
  const qk = out(t, 124, 0.6);
  const shift = io(t, 129.5, 0.6) + io(t, 133.1, 0.6);
  const dimS = 1 - 0.55 * io(t, 124.2, 0.8);
  return (
    <g>
      {/* stack */}
      <g opacity={dimS} transform={`translate(${mix(210, 0, io(t, 123.6, 0.9))} 0)`}>
        <T x={150} y={26} s={32} c={C.teal} w={700} o={out(t, 114.6)}>stack</T>
        <path d="M30 110V372Q30 384 42 384H258Q270 384 270 372V110" fill="none" stroke={C.teal} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${io(t, 114.6, 1.4)} 2`} opacity={out(t, 114.4)} />
        {t < 118.8 && range(3).map((i) => <rect key={i} x={48} y={308 - i * 76} width={204} height={64} rx={12} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="8 9" strokeDashoffset={-t * 14} opacity={win(t, 115.6 + i * 0.4, 118.4)} />)}
        {PLATES.map((p, i) => {
          if (t < p.at) return null;
          const isPop = i === 2;
          const y = mix(56, 308 - i * 76, pop(t, p.at, 0.6)) - (isPop ? popP * 60 : 0);
          const x = 48 + (isPop ? popP * 260 : 0);
          return <Box key={i} x={x} y={y} w={204} h={64} r={12} c={isPop && popP > 0 ? C.coral : C.amber} fill="#241d10" lit={Math.max(flash(t, p.at, 1), isPop ? press : 0)} litC={isPop && t > 122 ? C.coral : C.amber} o={out(t, p.at, 0.2) * (isPop ? 1 - lin(t, 123.1, 123.6) : 1)}>
            <T x={0} y={0} s={34} c={isPop && popP > 0 ? C.coral : C.amber} w={700}>{p.v}</T>
          </Box>;
        })}
        {t > 119.2 && t < 124 && (() => { const top = t < 119.9 ? 0 : t < 120.9 ? 1 : t < 122.3 ? 2 : 1; const o = win(t, 119.2, 123.4); return <g opacity={o}><T x={-14} y={340 - top * 76} s={29} c={C.dim} a="end" sans>top →</T></g>; })()}
        {/* Ctrl+Z keys */}
        {t > 118 && <g opacity={win(t, 118.4, 123.4)} transform={`translate(0 ${press * 6})`}>
          {[['Ctrl', 330, 100], ['Z', 442, 66]].map(([l, x, w]) => <g key={l}>
            <rect x={Number(x)} y={258 + 8 * (1 - press)} width={Number(w)} height={64} rx={12} fill="#1b2a25" />
            <Box x={Number(x)} y={254} w={Number(w)} h={62} r={12} c="#8fb0a3" lit={press} litC={C.coral}><T x={0} y={0} s={32} w={700}>{l}</T></Box>
          </g>)}
          <T x={418} y={350} s={28} c={C.dim} sans>undo</T>
        </g>}
      </g>
      {/* queue */}
      {qk > 0 && <g opacity={qk}>
        <T x={530} y={26} s={32} c={C.blue} w={700}>queue</T>
        <path d="M326 172H736M326 274H736" stroke={C.blue} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${io(t, 124, 1)} 2`} />
        {range(5).map((i) => { const x = 730 - loop(t, 6, i * 1.2) * 400; return <path key={i} d={`M${x + 9} 292l-9 9l9 9`} fill="none" stroke={C.blue} strokeWidth={3} opacity={0.5 * clamp((x - 330) / 50) * clamp((740 - x) / 50)} />; })}
        <T x={330} y={340} s={27} c={C.dim} a="start" sans o={out(t, 126.3)}>← served first</T>
        <T x={736} y={340} s={27} c={C.dim} a="end" sans o={out(t, 127.6)}>joins last</T>
        {ORDERS.map((o, i) => {
          if (t < o.at) return null;
          const x = mix(780, 334 + i * 134, out(t, o.at, 0.7)) - shift * 134;
          const g = io(t, o.go, 0.8);
          const front = (i === 0 && t < 129.2) || (i === 1 && t > 130 && t < 132.8) || (i === 2 && t > 133.7);
          return <Box key={i} x={Math.max(x, o.go < 900 && g > 0 ? 334 : -999) - 0} y={190 - g * 118} w={126} h={66} r={33} c={g > 0 ? C.mint : C.blue} fill="#101f2c" lit={Math.max(front ? 0.35 : 0, flash(t, o.at, 1), g > 0 ? 1 : 0)} litC={g > 0 ? C.mint : C.blue} o={out(t, o.at, 0.3) * (1 - lin(t, o.go + 0.9, o.go + 1.4))}>
            <T x={0} y={0} s={32} c={g > 0 ? C.mint : C.blue} w={700}>{o.v}</T>
          </Box>;
        })}
      </g>}
    </g>
  );
}

/* ---------- Hash map ---------- */
const RUNS = [
  { key: 'alice', total: 510, slot: 6, v: 1, t0: 139.9, sum: 140.6, mod: 141.4, go: 141.8, end: 142.7 },
  { key: 'brad', total: 409, slot: 1, v: 2, t0: 142.8, sum: 143.2, mod: 143.7, go: 144, end: 144.75 },
  { key: 'dan', total: 307, slot: 3, v: 3, t0: 144.8, sum: 145.2, mod: 145.6, go: 145.9, end: 147.2 },
  { key: 'alice', total: 510, slot: 6, v: 1, t0: 148, sum: 148.5, mod: 149, go: 149.3, end: 151 },
];
export function Hash({ t }: S) {
  const run = RUNS.find((r) => t >= r.t0 && t < r.end);
  const shown = run ?? (t >= 151 ? RUNS[3] : undefined);
  const find = t > 148;
  const rowY = (i: number) => 8 + i * 48.5;
  const users = Math.round(3 * Math.pow(1_000_000 / 3, io(t, 151.2, 2.6)));
  const busy = run && t < run.go;
  const enter = run ? io(t, run.t0, 0.5) : 0;
  return (
    <g>
      {range(8).map((i) => {
        const w = RUNS.slice(0, 3).find((r) => r.slot === i);
        const at = w ? w.go + 0.45 : 999;
        const read = find && i === 6 ? out(t, 149.75, 0.3) : 0;
        const k = pop(t, 134.6 + i * 0.05, 0.4);
        return <g key={i} opacity={clamp(k)}>
          <T x={478} y={rowY(i) + 21} s={28} c={C.blue} w={600}>{i}</T>
          <Box x={502} y={rowY(i)} w={238} h={42} r={8} scale={k} c={t > at ? '#8fb0a3' : C.line} lit={Math.max(flash(t, at, 1.1), read * 0.8)} litC={read ? C.mint : C.amber}>
            {w && t > at ? <><T x={-104} y={0} s={28} c={C.text} a="start" o={out(t, at)}>{w.key}</T><T x={98} y={0} s={30} c={C.amber} w={700} a="end" o={out(t, at)}>{w.v}</T></> : <T x={0} y={0} s={24} c={C.faint}>·</T>}
          </Box>
        </g>;
      })}
      {/* machine */}
      <g opacity={out(t, 134.6)}>
        <Box x={196} y={104} w={196} h={184} r={20} c={C.teal} fill="#0f241f" sw={3} lit={busy ? 0.5 : 0.08} litC={C.teal} />
        <T x={294} y={136} s={31} c={C.teal} w={700}>hash</T>
        {range(8).map((i) => <path key={i} d={`M${218 + i * 22} 104v-12M${218 + i * 22} 288v12`} stroke={C.teal} strokeWidth={4} strokeLinecap="round" opacity={0.35 + 0.65 * clamp(1 - Math.abs(loop(t, busy ? 0.6 : 2.4) * 9 - i) / 1.6)} />)}
        <path d="M216 160H372" stroke={C.line} strokeWidth={2} />
        {shown ? <>
          <T x={294} y={198} s={46} c={t > shown.sum ? C.amber : C.faint} w={700}>{t > shown.sum ? Math.round(shown.total * out(t, shown.sum, 0.4)) : '...'}</T>
          <T x={294} y={254} s={32} c={C.mint} w={700} o={out(t, shown.mod, 0.3)}>{`% 8 = ${shown.slot}`}</T>
        </> : <T x={294} y={214} s={34} c={C.faint}>ready</T>}
      </g>
      {/* idle hint */}
      <T x={10} y={44} s={29} c={C.dim} a="start" sans o={win(t, 134.7, 139.7)}>key in, number out</T>
      {/* key chip */}
      {run && <g>
        <Box x={mix(-20, 14, enter)} y={164} w={150} h={64} r={32} c={C.amber} fill="#241d10" o={enter * (1 - lin(t, run.end - 0.3, run.end))} lit={flash(t, run.t0, 0.9)}><T x={0} y={0} s={33} c={C.amber} w={700}>{run.key}</T></Box>
        <Wire a={[166, 196]} b={[172, 196]} c={[178, 196]} d={[190, 196]} p={enter} col={C.amber} head={9} />
        <Wire a={[396, 196]} b={[440, 196]} c={[420, rowY(run.slot) + 21]} d={[462, rowY(run.slot) + 21]} p={io(t, run.go, 0.45)} col={C.mint} pulse={loop(t, 0.8)} o={1 - lin(t, run.end - 0.25, run.end)} />
      </g>}
      {find && t < 151.1 && <T x={90} y={134} s={27} c={C.dim} sans o={win(t, 148, 150.7)}>log in</T>}
      <T x={20} y={346} s={29} c={C.dim} a="start" o={win(t, 140.7, 142.5)}>97+108+105+99+101</T>
      {/* scale it up */}
      {t > 151 && <g>
        <g opacity={out(t, 151.2)}><T x={20} y={42} s={43} c={C.amber} w={700} a="start" glow={1}>{users.toLocaleString('en-US')}<tspan fill={C.dim} fontSize={30}> users</tspan></T></g>
        <Wire a={[396, 196]} b={[440, 196]} c={[420, rowY(6) + 21]} d={[462, rowY(6) + 21]} p={1} col={C.mint} pulse={loop(t, 0.7)} o={out(t, 151)} />
        <Badge x={20} y={322} w={330} label="O(1)" sub="still one jump" col={C.mint} k={pop(t, 152.4)} />
      </g>}
    </g>
  );
}

/* ---------- Tree and graph ---------- */
const TREE: [number, number][] = [[376, 40], [206, 156], [546, 156], [116, 284], [296, 284], [456, 284], [636, 284]];
const GRAPH: [number, number][] = [[84, 196], [250, 72], [262, 316], [448, 40], [420, 186], [500, 346], [662, 214]];
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
const EXTRA: [number, number][] = [[1, 2], [3, 4], [3, 6], [4, 6], [5, 6]];
const FILES = ['files', 'music', 'photos', 'rock', 'jazz', 'pets', 'trips'];
const DFS = [0, 1, 3, 4, 2, 5, 6];
/** The time each node is first reached by the breadth-first run, matching the console. */
const REACH = [162.8, 163.4, 163.55, 164.5, 164.65, 165.3, 165.45];
const RING = [C.amber, C.teal, C.teal, C.blue, C.blue, C.blue, C.blue];
export function Graph({ t }: S) {
  const m = io(t, 160.6, 1.3);
  const at = (i: number): [number, number] => { const a = TREE[i] ?? [0, 0], b = GRAPH[i] ?? [0, 0]; return [mix(a[0], b[0], m), mix(a[1], b[1], m)]; };
  const dfsAt = (i: number) => 157.4 + DFS.indexOf(i) * 0.42;
  const isG = t > 160.9;
  const path = t > 167.3;
  const seg = (a: number, b: number, k: string, p: number, col: string, w: number, o = 1) => { const A = at(a), B = at(b); return p <= 0 ? null : <path key={k} d={`M${A[0]} ${A[1]}L${mix(A[0], B[0], p)} ${mix(A[1], B[1], p)}`} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={o} />; };
  return (
    <g>
      <T x={24} y={30} s={32} c={C.teal} w={700} a="start" o={win(t, 154.8, 160.5)}>tree</T>
      <T x={24} y={30} s={32} c={C.blue} w={700} a="start" o={out(t, 161.2)}>graph</T>
      {/* spreading rings from the start */}
      {t > 162.6 && t < 168 && [0, 1, 2].map((k) => { const p = lin(t, 162.8 + k * 1.05, 165.2 + k * 1.05); const A = at(0); return p > 0 && p < 1 ? <circle key={k} cx={A[0]} cy={A[1]} r={40 + p * 560} fill="none" stroke={C.teal} strokeWidth={3} opacity={0.3 * (1 - p)} /> : null; })}
      {EDGES.map(([a, b], i) => seg(a, b, 'e' + i, out(t, 154.7 + i * 0.2, 0.5), '#58766a', 4))}
      {EXTRA.map(([a, b], i) => seg(a, b, 'x' + i, out(t, 161 + i * 0.12, 0.6), '#58766a', 4))}
      {!isG && EDGES.map(([a, b], i) => seg(a, b, 'd' + i, out(t, dfsAt(b) - 0.3, 0.3), C.amber, 5, 1 - lin(t, 160.4, 160.9)))}
      {isG && EDGES.map(([a, b], i) => seg(a, b, 'b' + i, out(t, (REACH[b] ?? 999) - 0.35, 0.35), b < 3 ? C.teal : C.blue, 5, path ? 1 - 0.7 * lin(t, 167.3, 167.7) : 1))}
      {path && <g>{seg(0, 2, 'p1', lin(t, 167.4, 167.9), C.mint, 18, 0.25)}{seg(2, 6, 'p2', lin(t, 167.9, 168.4), C.mint, 18, 0.25)}{seg(0, 2, 'q1', lin(t, 167.4, 167.9), C.mint, 7)}{seg(2, 6, 'q2', lin(t, 167.9, 168.4), C.mint, 7)}
        {(() => { const p = loop(t, 1.2) * 2; const A = p < 1 ? at(0) : at(2), B = p < 1 ? at(2) : at(6); return t > 168.4 ? <circle cx={mix(A[0], B[0], p % 1)} cy={mix(A[1], B[1], p % 1)} r={8} fill="#fff" /> : null; })()}</g>}
      {range(7).map((i) => {
        const [x, y] = at(i);
        const reach = isG ? REACH[i] ?? 999 : dfsAt(i);
        const onP = path && (i === 0 || i === 2 || i === 6);
        const seen = t > reach && (isG || t < 160.7);
        const col = onP ? C.mint : isG ? RING[i] ?? C.teal : C.amber;
        const w = mix(128, 62, m), h = mix(56, 62, m);
        return <Box key={i} x={x - w / 2} y={y - h / 2} w={w} h={h} r={mix(12, 31, m)} scale={pop(t, 154.6 + i * 0.12)} c={seen ? col : '#8fb0a3'} sw={3} fill={C.pane} lit={seen ? 0.45 + 0.55 * flash(t, reach, 0.8) : 0} litC={col}>
          <T x={0} y={0} s={30} c={seen ? col : C.text} w={700} o={1 - lin(t, 160.6, 161)}>{FILES[i]}</T>
          <T x={0} y={0} s={34} c={seen ? col : C.text} w={700} o={lin(t, 161.2, 161.7)}>{'ABCDEFG'[i]}</T>
        </Box>;
      })}
      {!isG && t > 157.4 && <T x={W / 2} y={362} s={30} c={C.amber} w={600} o={win(t, 157.4, 160.5)}>down first, then back up</T>}
      <T x={84} y={250} s={27} c={C.dim} sans o={out(t, 161.8)}>you</T>
      <T x={662} y={270} s={29} c={C.mint} w={700} sans o={out(t, 168.2)}>arrived</T>
    </g>
  );
}

export const SCENES: Record<string, (p: S) => React.ReactNode> = { ram: Ram, array: Arr, grow: Grow, linked: Linked, stack: StackQueue, hash: Hash, graph: Graph };
