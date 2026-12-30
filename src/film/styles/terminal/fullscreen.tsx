import { Box, C, CodeLine, MONO, T, Wire, clamp, flash, io, lin, mix, out, pop, r3, win } from './lib';

/** The opening (0-15 s) and closing (170-180 s) moments use the whole 1280 x 720 screen. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const GLYPH: Record<string, string[]> = {
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
};
const DOTS = ['D', 'S', 'A'].flatMap((g, gi) => (GLYPH[g] ?? []).flatMap((row, r) => [...row].flatMap((b, c) => (b === '1' ? [{ c: gi * 7 + c, r, g: gi }] : []))));
const GC = [C.amber, C.teal, C.violet];

function Logo({ t }: { t: number }) {
  const o = 1 - lin(t, 2.9, 3.4);
  if (o <= 0) return null;
  return <g>
    {DOTS.map((d, i) => {
      const go = io(t, 2.4 + (i % 9) * 0.05, 0.8);
      const wave = clamp(1 - Math.abs(((t * 11 + 4) % 34) - 4 - d.c - d.r * 0.6) / 3);
      const x = 298 + d.c * 36, y = 92 + d.r * 36;
      return <rect key={i} x={r3(mix(x, x + (x - 640) * 0.35, go))} y={r3(mix(y, y - 90 + (d.r - 3) * 20, go))} width={31} height={31} rx={6} fill={GC[d.g]} opacity={r3((1 - go) * (0.72 + 0.28 * wave))} stroke="#fff" strokeOpacity={r3(wave * 0.8)} strokeWidth={2.5} />;
    })}
    <T x={640} y={410} s={48} c={C.text} w={600} o={o}>the big picture</T>
    <g opacity={o}><T x={430} y={500} s={32} c={C.mint} a="start" w={700}>$</T><CodeLine text={'python why_dsa.py'} n={Math.floor(lin(t, 0.3, 1.9) * 17)} x={462} y={500} s={32} />
      <rect x={464 + Math.floor(lin(t, 0.3, 1.9) * 17) * 19.3} y={482} width={17} height={36} fill={C.amber} className="trm-blink" /></g>
  </g>;
}

const CARDS = [
  { at: 3.2, name: 'Search', code: 'dict lookup', c: C.amber },
  { at: 4.6, name: 'Undo', code: 'stack.pop()', c: C.coral },
  { at: 6, name: 'Playlist', code: 'song.next', c: C.violet },
  { at: 7.4, name: 'Maps', code: 'bfs(city)', c: C.teal },
];
function CardArt({ i, t }: { i: number; t: number }) {
  if (i === 0) {
    const q = 'ali'.slice(0, Math.floor(lin(t, 0.4, 1.3) * 3.01));
    const f = out(t, 1.4, 0.4);
    return <g>
      <rect x={24} y={22} width={236} height={52} rx={26} fill="#0a1310" stroke={C.dim} strokeWidth={2} />
      <circle cx={52} cy={46} r={9} fill="none" stroke={C.dim} strokeWidth={3} /><path d="M59 53l7 7" stroke={C.dim} strokeWidth={3} strokeLinecap="round" />
      <T x={80} y={48} s={30} a="start" c={C.amber}>{q}</T>
      {['alice', 'brad', 'dan'].map((n, k) => <g key={n} opacity={k === 0 ? 1 : 1 - 0.7 * f}><rect x={24} y={90 + k * 56} width={236} height={48} rx={10} fill={k === 0 ? C.amber : C.cell} fillOpacity={k === 0 ? 0.1 + 0.25 * f : 1} stroke={k === 0 ? C.amber : C.line} strokeOpacity={k === 0 ? 0.3 + 0.7 * f : 1} strokeWidth={2.5} /><circle cx={52} cy={114 + k * 56} r={13} fill={[C.amber, C.blue, C.teal][k]} opacity={0.8} /><T x={80} y={115 + k * 56} s={28} a="start">{n}</T></g>)}
    </g>;
  }
  if (i === 1) {
    const c = (t % 5) < 0 ? 0 : t < 0.6 ? 0 : (t - 0.6) % 4.6;
    return <g>
      {['draw', 'color', 'oops'].map((n, k) => {
        const inn = out(c, k * 0.55, 0.4);
        const gone = k === 2 ? io(c, 2.4, 0.6) : k === 1 ? io(c, 3.2, 0.6) : 0;
        return <Box key={n} x={40 + gone * 120} y={150 - k * 54} w={204} h={46} r={10} c={k === 2 ? C.coral : '#8fb0a3'} fill={k === 2 ? '#2b1714' : C.cell} o={inn * (1 - gone)} lit={k === 2 ? flash(c, 2.3, 0.6) : 0} litC={C.coral}><T x={0} y={0} s={28} c={k === 2 ? C.coral : C.text}>{n}</T></Box>;
      })}
      <path d="M28 204H256" stroke={C.dim} strokeWidth={3} strokeLinecap="round" />
      <T x={142} y={232} s={29} c={C.coral} w={700} o={0.5 + 0.5 * win(c, 2.2, 3.7, 0.2)}>Ctrl + Z</T>
    </g>;
  }
  if (i === 2) {
    const s = clamp((t - 0.9) / 1.3, 0, 99) % 3;
    const cur = Math.floor(s);
    return <g>
      {[0, 1, 2].map((k) => <g key={k}>
        <Box x={38} y={18 + k * 78} w={208} h={52} r={12} c={cur === k ? C.violet : C.line} lit={cur === k ? 0.6 : 0} litC={C.violet}><T x={-78} y={0} s={24} c={cur === k ? C.violet : C.dim}>{cur === k ? '▶' : '♪'}</T><T x={14} y={0} s={28} c={cur === k ? '#fff' : C.dim}>{['sun', 'moon', 'rain'][k]}</T></Box>
        {k < 2 && <Wire a={[142, 72 + k * 78]} b={[142, 78 + k * 78]} c={[142, 84 + k * 78]} d={[142, 93 + k * 78]} p={out(t, 0.3 + k * 0.3)} col={C.violet} head={9} />}
      </g>)}
    </g>;
  }
  const P: [number, number][] = [[42, 214], [42, 118], [130, 170], [130, 60], [214, 126], [240, 34], [236, 214]];
  const E = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [4, 6], [2, 6], [1, 2]];
  const R = [0, 2, 4, 5];
  const pr = clamp((t - 0.7) / 1.6) * 3;
  return <g>
    {E.map(([a, b], k) => <path key={k} d={`M${P[a ?? 0]?.join(' ')}L${P[b ?? 0]?.join(' ')}`} stroke={C.line} strokeWidth={6} strokeLinecap="round" />)}
    {[0, 1, 2].map((k) => { const a = P[R[k] ?? 0] ?? [0, 0], b = P[R[k + 1] ?? 0] ?? [0, 0], p = clamp(pr - k); return p > 0 ? <path key={k} d={`M${a[0]} ${a[1]}L${mix(a[0], b[0], p)} ${mix(a[1], b[1], p)}`} stroke={C.teal} strokeWidth={8} strokeLinecap="round" /> : null; })}
    {P.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={k === 0 || k === 5 ? 14 : 9} fill={k === 0 ? C.amber : k === 5 ? C.teal : '#3b554b'} stroke={C.pane} strokeWidth={3} />)}
    {pr >= 3 && <circle cx={240} cy={34} r={16 + ((t * 0.8) % 1) * 22} fill="none" stroke={C.teal} strokeWidth={3} opacity={1 - ((t * 0.8) % 1)} />}
  </g>;
}

export function Opening({ t }: { t: number }) {
  if (t > 15) return null;
  const leave = io(t, 13.7, 0.9);
  return <g opacity={1 - lin(t, 14, 14.6)} transform={`translate(${640 * leave * 0.16} ${360 * leave * 0.1}) scale(${1 - 0.12 * leave})`}>
    <Logo t={t} />
    {t > 3 && <g>
      <T x={640} y={82} s={50} w={700} sans o={win(t, 3.1, 10.8)}>Every tap is a data-structure problem.</T>
      <T x={640} y={82} s={50} w={700} sans c={C.amber} o={out(t, 11.2)}>Just boxes, arrows and a few good ideas.</T>
      {CARDS.map((c, i) => {
        const k = pop(t, c.at, 0.7);
        const x = 40 + i * 304;
        const active = t >= c.at && t < c.at + 1.4;
        return <g key={i}>
          <rect x={x} y={150} width={288} height={440} rx={20} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="6 10" strokeDashoffset={-t * 16} opacity={out(t, 3.1) * (1 - k)} />
          <Box x={x} y={150} w={288} h={440} r={20} scale={mix(0.85, 1, k)} o={out(t, c.at, 0.4)} c={c.c} fill={C.pane} lit={active ? 0.45 : 0.1} litC={c.c} sw={2.5}>
            <g transform="translate(-144 -220)">
              <T x={144} y={46} s={40} w={700} sans>{c.name}</T>
              <g transform="translate(0 84)"><CardArt i={i} t={Math.max(0, t - c.at)} /></g>
              <rect x={18} y={362} width={252} height={58} rx={12} fill="#08110e" />
              <T x={144} y={392} s={32} c={c.c} w={600} o={out(t, c.at + 0.9)} glow={1}>{c.code}</T>
            </g>
          </Box>
        </g>;
      })}
      <T x={640} y={650} s={33} c={C.dim} sans o={win(t, 9.8, 13.2)}>Behind every card: a small program. Let us open them.</T>
    </g>}
  </g>;
}

const CURVES = [
  { l: 'O(1)', c: C.mint, f: () => 0.05, at: 170.7 },
  { l: 'O(n)', c: C.amber, f: (x: number) => 0.05 + x * 0.52, at: 171.7 },
  { l: 'O(n²)', c: C.coral, f: (x: number) => 0.05 + x * x * 2.1, at: 172.8 },
];
const NEXT = ['sorting.py', 'binary_search.py', 'heaps.py', 'backtracking.py', 'dynamic_prog.py', 'bit_tricks.py'];
export function Closing({ t }: { t: number }) {
  if (t < 169.5) return null;
  const k = out(t, 169.55, 0.45);
  const gx = 86, gy = 566, gw = 520, gh = 400;
  const plot = (f: (x: number) => number, p: number) => { const pts: string[] = []; for (let i = 0; i <= 60; i++) { const x = (i / 60) * p; const y = f(x); if (y > 1) { const x0 = Math.max(0, x - p / 60), y0 = f(x0); pts.push(`${gx + mix(x0, x, (1 - y0) / (y - y0)) * gw} ${gy - gh}`); break; } pts.push(`${gx + x * gw} ${gy - y * gh}`); } return 'M' + pts.join('L'); };
  return <g opacity={k} transform={`translate(0 ${(1 - k) * 24})`}>
    <T x={60} y={82} s={48} w={700} sans a="start">How fast does the work grow?</T>
    <g stroke={C.dim} strokeWidth={3} strokeLinecap="round" fill="none"><path d={`M${gx} ${gy - gh - 14}V${gy}H${gx + gw + 24}`} pathLength={1} strokeDasharray={`${io(t, 169.6, 1)} 2`} /></g>
    {range(4).map((i) => <path key={i} d={`M${gx} ${gy - (i + 1) * 95}h${gw}`} stroke={C.line} strokeWidth={1.5} strokeDasharray="4 8" />)}
    {CURVES.map((c, i) => { const p = io(t, c.at, 1.4); if (p <= 0) return null; const d = plot(c.f, p); const xEnd = i === 2 ? 0.672 : 1; const e = Math.min(1, c.f(xEnd));
      return <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={c.c} strokeWidth={18} opacity={0.14} /><path d={d} stroke={c.c} strokeWidth={6} />
        <T x={i === 2 ? gx + 330 : gx + gw + 16} y={gy - e * gh + (i === 2 ? 4 : i === 0 ? -8 : 0)} a={i === 2 ? 'end' : 'start'} s={40} c={c.c} w={700} glow={1} o={out(t, c.at + 1)}>{c.l}</T></g>; })}
    {t > 174 && CURVES.map((c, i) => { const x = ((t - 174) * 0.3) % 1; const y = c.f(x); return y > 1 ? null : <circle key={i} cx={gx + x * gw} cy={gy - y * gh} r={8} fill="#fff" opacity={0.9} />; })}
    <T x={gx + gw / 2} y={604} s={30} c={C.dim} sans>more items →</T>
    {/* next files */}
    <Box x={770} y={150} w={470} h={446} r={18} fill={C.pane} c={C.line} o={out(t, 171)} />
    <g opacity={out(t, 171)}><T x={798} y={190} s={32} c={C.mint} w={700} a="start">$</T><CodeLine text="ls full_film/" n={Math.floor(lin(t, 171.4, 172.6) * 13)} x={830} y={190} s={32} /></g>
    {NEXT.map((n, i) => { const at = 172.9 + i * 0.42; const hot = t > 176 && Math.floor((t - 176) / 0.55) % 6 === i; return <g key={n} opacity={out(t, at, 0.4)} transform={`translate(${(1 - out(t, at, 0.4)) * 24} 0)`}>
      {hot && <rect x={786} y={222 + i * 60} width={438} height={52} rx={10} fill={C.teal} opacity={0.14} />}
      <path d={`M804 ${236 + i * 60}h14l7 7v19h-21z`} fill="none" stroke={C.teal} strokeWidth={2.5} /><T x={842} y={249 + i * 60} s={32} c={hot ? '#fff' : C.text} a="start">{n}</T></g>; })}
    <g opacity={out(t, 176)}><text x={60} y={676} fontSize={36} fontFamily={MONO} fontWeight={700} fill={C.mint}>$</text><CodeLine text="play next, one picture at a time" n={Math.floor(lin(t, 176.1, 178.2) * 32)} x={96} y={664} s={36} />
      <rect x={98 + Math.floor(lin(t, 176.1, 178.2) * 32) * 21.68} y={644} width={19} height={40} fill={C.amber} className="trm-blink" /></g>
  </g>;
}
