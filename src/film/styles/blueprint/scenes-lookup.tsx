import type { ReactElement } from 'react';
import { C, T, Box, Draw, Arrow, Row, Beat, At, BigO, Code, Captions, Title, pr, pulse, hop, spring, inOut, clamp, lerp, r2, type Pt } from './kit';
import { Edge, MiniBacktrack, MiniBits, MiniSearch, MiniSort, MiniTable, Node } from './icons';

// Real arithmetic: the letters' character codes are added, then "% 8" keeps the remainder.
const KEYS = [
  { k: 'alice', v: 1, at: 0.6, d: 1.15, tone: C.mint },
  { k: 'brad', v: 2, at: 5, d: 0.75, tone: C.mint },
  { k: 'chloe', v: 3, at: 7.7, d: 0.72, tone: C.mint },
].map((e) => {
  const codes = [...e.k].map((c) => c.charCodeAt(0));
  const sum = codes.reduce((a, b) => a + b, 0);
  return { ...e, codes, sum, slot: sum % 8 };
});
const BX = 60, BW = 145, BY = 420, BH = 142;
const slotC = (i: number) => BX + BW * (i + 0.5);
const DOTX = 500, DOTY = 134, TARGET: Pt = [DOTX + 24 * 21 + 12, DOTY + 24 * 9 + 12];

/** 135-155 s */
export function Hash({ s }: { s: number }) {
  let active = 0;
  KEYS.forEach((e, i) => { if (s >= e.at - 0.1) active = i; });
  const scan = clamp((s - 14.2) / 5.8);
  const scanned = Math.floor(scan * 1482);
  const hit = pr(s, 15.6, 0.7, inOut);
  return (
    <g>
      <Beat s={s} from={0} to={10.8}>
        <Title s={s}>Hash map: jump to the answer</Title>
        <Row x={BX} y={BY} n={8} cw={BW} h={BH} p={pr(s, 0.2, 1, inOut)} />
        {Array.from({ length: 8 }, (_, i) => <T key={i} x={slotC(i)} y={BY - 26} size={36} fill={C.blue} o={pr(s, 0.4 + i * 0.05, 0.4)}>{i}</T>)}
        <Box x={430} y={142} w={250} h={146} r={20} p={pr(s, 0.3, 0.8, inOut)} fill={C.panel} stroke={C.purple} sw={4} glow={0.4 + 0.6 * KEYS.reduce((m, e) => Math.max(m, pulse(s, e.at + 1.3 * e.d, 1.6 * e.d)), 0)} />
        <T x={555} y={178} size={32} sans fill={C.purple} w={600} o={pr(s, 0.6, 0.4)}>hash function</T>
        <Code s={s} x={720} y={118} w={500} at={0.4} size={28} lines={['def bucket(key):', '    nums = map(ord, key)', '    return sum(nums) % 8']}
          hl={KEYS.flatMap((e): [number, number][] => [[e.at, 0], [e.at + 0.6 * e.d, 1], [e.at + 1.7 * e.d, 2]])} />
        {KEYS.map((e, i) => {
          const u = (s - e.at) / e.d;
          if (u < 0) return null;
          const go = pr(u, 1.1, 0.7, inOut);
          const fall = pr(u, 2.5, 0.8, inOut);
          const live = i === active;
          const [ox, oy] = hop([555, 290], [slotC(e.slot), BY + BH / 2], fall, 0);
          const land = pr(u, 3.35, 0.4), gone = pr(u, 3.1, 0.25);
          const cw = 60;
          return (
            <g key={e.k}>
              {live && [...e.k].map((ch, j) => {
                const x = 60 + j * cw + cw / 2;
                const q = pr(u, 0.05 + j * 0.06, 0.3, spring);
                return (
                  <At key={j} x={lerp(x, 500, go)} y={214} k={1 - go * 0.7} o={clamp(q) * (1 - pr(u, 1.4, 0.35))}>
                    <Box x={-cw / 2 + 1} y={-48} w={cw - 2} h={64} r={7} />
                    <T x={0} y={-16} size={40} fill={C.blue}>{ch}</T>
                    <T x={0} y={42} size={28} fill={C.amber} o={pr(u, 0.6 + j * 0.06, 0.25)}>{e.codes[j]}</T>
                  </At>
                );
              })}
              {live && <T x={555} y={238} size={42} o={pr(u, 1.6, 0.25) * (1 - pr(s, (KEYS[i + 1]?.at ?? 99) - 0.3, 0.3))}><tspan fill={C.amber}>{e.sum}</tspan> % 8</T>}
              {live && fall > 0 && <Arrow a={[555, 292]} b={[slotC(e.slot), BY - 52]} c={[lerp(555, slotC(e.slot), 0.5), 356]} p={fall} sw={4.5} head={16} o={1 - pr(u, 3.7, 0.4)} glow />}
              {fall > 0 && gone < 1 && <At x={ox} y={oy} o={(1 - gone) * clamp(fall * 6)}><circle r={30} fill={C.bg} stroke={C.mint} strokeWidth={4} /><T x={0} y={0} size={36} fill={C.mint} w={700}>{e.slot}</T></At>}
              {land > 0 && (
                <g opacity={r2(land)}>
                  <Box x={BX + BW * e.slot} y={BY} w={BW} h={BH} r={8} stroke={e.tone} sw={4} glow={pulse(u, 3, 1.4) + 0.3} />
                  <T x={slotC(e.slot)} y={BY + 44} size={35} fill={C.blue}>{e.k}</T>
                  <T x={slotC(e.slot)} y={BY + 100} size={44} fill={C.amber}>{e.v}</T>
                </g>
              )}
            </g>
          );
        })}
      </Beat>

      <Beat s={s} from={10.6} to={21}>
        <Title s={s} at={10.6}>Logging in among millions</Title>
        <Box x={60} y={128} w={380} h={382} r={20} p={pr(s, 10.7, 0.8, inOut)} fill={C.panel} />
        <T x={250} y={176} size={38} sans w={650}>Log in</T>
        {[0, 1].map((i) => <Box key={i} x={90} y={214 + i * 90} w={320} h={70} r={12} stroke={C.mid} p={pr(s, 11 + i * 0.15, 0.5)} />)}
        <T x={114} y={249} size={36} a="start">{'alice'.slice(0, Math.floor(clamp((s - 11.5) / 0.7) * 5))}</T>
        <T x={114} y={339} size={36} a="start">{'••••••'.slice(0, Math.floor(clamp((s - 12.4) / 0.7) * 6))}</T>
        <g>
          <rect x={90} y={402} width={320} height={76} rx={14} fill={s > 16.3 ? C.mint : C.blue} opacity={r2(0.95 - 0.35 * pulse(s, 13.6, 0.5))} />
          <T x={250} y={440} size={36} sans w={700} fill="#17171a">{s > 16.3 ? 'Welcome back' : 'Sign in'}</T>
        </g>
        <defs><pattern id="bp-dots" x={DOTX} y={DOTY} width={24} height={24} patternUnits="userSpaceOnUse"><rect x={5} y={5} width={14} height={14} rx={3} fill={C.block} stroke={C.dim} strokeWidth={1.5} /></pattern></defs>
        <rect x={DOTX} y={DOTY} width={r2(720 * pr(s, 10.9, 1.3, inOut))} height={312} fill="url(#bp-dots)" />
        {/* one-by-one search crawls along the top */}
        {scan > 0 && <rect x={DOTX + 4} y={DOTY + 4} width={r2(24 * Math.max(1, Math.floor(scan * 13)) - 8)} height={16} rx={4} fill={C.coral} />}
        <Arrow a={[414, 249]} b={[TARGET[0] - 14, TARGET[1] - 16]} c={[760, 90]} p={hit} stroke={C.mint} sw={6} head={20} glow />
        {hit >= 1 && (
          <g>
            <rect x={TARGET[0] - 12} y={TARGET[1] - 12} width={24} height={24} rx={5} fill={C.mint} />
            {[0, 0.5].map((d) => { const q = ((s - 16.3 + d) * 0.7) % 1; return <circle key={d} cx={TARGET[0]} cy={TARGET[1]} r={r2(14 + q * 48)} fill="none" stroke={C.mint} strokeWidth={4} opacity={r2(1 - q)} />; })}
          </g>
        )}
        <T x={500} y={488} size={35} sans a="start" fill={C.coral} o={pr(s, 14.3, 0.4)}>one by one: {scanned.toLocaleString('en-US')} checked…</T>
        <T x={500} y={542} size={35} sans a="start" fill={C.mint} w={650} o={pr(s, 16.2, 0.4)}>hash map: 1 look, found</T>
        <T x={60} y={588} size={36} a="start" o={pr(s, 13.9, 0.5)}>users[<tspan fill={C.amber}>&quot;alice&quot;</tspan>]<tspan fill={C.mint} opacity={r2(pr(s, 16.3, 0.4))}> → 1</tspan></T>
        <BigO x={1105} y={530} text="O(1)" tone={C.mint} p={pr(s, 16.8, 0.6, (x) => x)} size={92} />
      </Beat>
      <Captions s={s} end={20} items={[
        [0.4, 'Turn the key into a number. That number is the [b:box].'],
        [5, 'The same key always lands in the [m:same box].'],
        [10.8, 'Millions of accounts, and yours is found in [m:one step].'],
      ]} />
    </g>
  );
}

// ---------------------------------------------------------------- trees and graphs
const TN: { n: string; x: number; y: number }[] = [
  { n: 'Home', x: 385, y: 160 }, { n: 'Photos', x: 215, y: 310 }, { n: 'Music', x: 555, y: 310 },
  { n: 'Trip', x: 125, y: 460 }, { n: 'Pets', x: 300, y: 460 }, { n: 'Rock', x: 470, y: 460 }, { n: 'Jazz', x: 645, y: 460 },
];
const DFS = [0, 1, 3, 4, 2, 5, 6];
const GN: Pt[] = [[110, 350], [265, 200], [285, 490], [440, 345], [470, 160], [500, 540], [635, 275], [670, 460], [810, 350]];
const GE: [number, number][] = [[0, 1], [0, 2], [1, 4], [1, 3], [2, 3], [2, 5], [3, 6], [4, 6], [5, 7], [6, 8], [7, 8]];
const LEVEL = [0, 1, 1, 2, 2, 2, 3, 3, 4];
const LTONE = [C.blue, C.mint, C.purple, C.amber, C.coral];
const ROUTE = [0, 1, 3, 6, 8];

/** 155-170 s */
export function TreesGraphs({ s }: { s: number }) {
  const bfs = s >= 4.9;
  const start = bfs ? 5.2 : 2, dt = bfs ? 0.3 : 0.36;
  const wave = (l: number) => pr(s, 9.3 + l * 0.6, 0.45, spring);
  const route = pr(s, 12.5, 1.3, inOut) * 4;
  return (
    <g>
      <Beat s={s} from={0} to={8.2}>
        <Title s={s}>Your files are a tree</Title>
        {TN.slice(1).map((n, j) => {
          const i = j + 1, par = TN[(i - 1) >> 1];
          if (!par) return null;
          const lit = pr(s, start + (bfs ? i : DFS.indexOf(i)) * dt, 0.3);
          return (
            <g key={i}>
              <Edge a={[par.x, par.y + 34]} b={[n.x, n.y - 34]} p={pr(s, 0.4 + i * 0.1, 0.4)} sw={3.5} />
              <Edge a={[par.x, par.y + 34]} b={[n.x, n.y - 34]} p={lit} stroke={bfs ? C.blue : C.mint} sw={5.5} />
            </g>
          );
        })}
        {TN.map((n, i) => {
          const k = bfs ? i : DFS.indexOf(i);
          const lit = pr(s, start + k * dt, 0.3);
          const tone = bfs ? C.blue : C.mint;
          return (
            <At key={i} x={n.x} y={n.y} k={spring(pr(s, 0.2 + i * 0.1, 0.45, (x) => x))}>
              <Box x={-76} y={-34} w={152} h={68} r={14} fill={C.bg} stroke={lit > 0.3 ? tone : C.line} glow={lit} sw={4} />
              <T x={0} y={0} size={34} fill={lit > 0.3 ? tone : C.text}>{n.n}</T>
              <At x={-70} y={-34} k={spring(lit)} o={lit * 2}><circle r={21} fill={tone} /><T x={0} y={0} size={29} w={750} fill="#17171a">{k + 1}</T></At>
            </At>
          );
        })}
        <T x={385} y={570} size={37} sans w={600} fill={C.mint} o={pr(s, 2, 0.4) * (1 - pr(s, 4.6, 0.3))}>depth-first: go deep, then turn back</T>
        <T x={385} y={570} size={37} sans w={600} fill={C.blue} o={pr(s, 5, 0.4)}>breadth-first: level by level</T>
        <Beat s={s} from={0.8} to={5.2} fade={0.35}><Code s={s} x={760} y={205} w={464} at={0.8} cps={80} size={27} minLines={5} lines={['def dfs(node):', '    visit(node)', '    for kid in node.kids:', '        dfs(kid)']} hl={[[2, 1], [2.36, 3], [2.72, 1], [3.1, 3], [3.5, 1], [3.9, 3], [4.2, 1]]} /></Beat>
        <Beat s={s} from={4.9} to={9} fade={0.35}><Code s={s} x={740} y={205} w={484} at={3.4} size={23.5} cps={200} minLines={5} lines={['def bfs(start):', '    line = deque([start])', '    while line:', '        node = line.popleft()', '        line.extend(node.kids)']} hl={[[5.2, 1], [5.6, 3], [5.95, 4], [6.3, 3], [6.65, 4], [7, 3]]} /></Beat>
      </Beat>

      <Beat s={s} from={8} to={16}>
        <Title s={s} at={8}>A map is a graph</Title>
        {GE.map(([a, b], i) => {
          const pa = GN[a] ?? [0, 0], pb = GN[b] ?? [0, 0];
          const l = LEVEL[b] ?? 0;
          return (
            <g key={i}>
              <Edge a={pa} b={pb} p={pr(s, 8.2 + i * 0.05, 0.4)} sw={5} stroke={C.dim} />
              <Edge a={pa} b={pb} p={pr(s, 9 + l * 0.6, 0.55, inOut)} sw={5} stroke={LTONE[l]} o={0.55} />
            </g>
          );
        })}
        {ROUTE.slice(1).map((b, i) => {
          const pa = GN[ROUTE[i] ?? 0] ?? [0, 0];
          return <g key={b}><Edge a={pa} b={GN[b] ?? [0, 0]} p={clamp(route - i)} stroke={C.amber} sw={22} o={0.22} /><Edge a={pa} b={GN[b] ?? [0, 0]} p={clamp(route - i)} stroke={C.amber} sw={11} /></g>;
        })}
        {GN.map(([x, y], i) => {
          const l = LEVEL[i] ?? 0, q = wave(l);
          const end = i === 0 || i === 8;
          return (
            <g key={i}>
              {q > 0 && q < 1.2 && <circle cx={x} cy={y} r={r2(34 + 40 * pr(s, 9.3 + l * 0.6, 0.9))} fill="none" stroke={LTONE[l]} strokeWidth={4} opacity={r2(1 - pr(s, 9.3 + l * 0.6, 0.9))} />}
              <Node x={x} y={y} r={end ? 44 : 33} p={pr(s, 8.1 + i * 0.05, 0.45)} stroke={q > 0.2 ? LTONE[l] : C.line} label={i === 0 ? 'you' : i === 8 ? 'café' : q > 0.2 ? String(l) : ''} tone={q > 0.2 ? LTONE[l] : C.text} size={end ? 28 : 34} sw={4.5} />
            </g>
          );
        })}
        <T x={900} y={170} size={36} sans a="start" w={650} o={pr(s, 8.9, 0.4)}>Streets away</T>
        {['you', '1', '2', '3', '4: found it'].map((l, i) => (
          <At key={i} x={900 + (1 - pr(s, 9.3 + i * 0.6, 0.4)) * 30} y={236 + i * 66} o={pr(s, 9.3 + i * 0.6, 0.4)}>
            <circle cx={20} cy={0} r={16} fill={LTONE[i]} fillOpacity={0.3} stroke={LTONE[i]} strokeWidth={4} />
            <T x={56} y={0} size={36} sans a="start" fill={LTONE[i]}>{l}</T>
          </At>
        ))}
        <T x={900} y={576} size={36} sans w={650} a="start" fill={C.amber} o={pr(s, 13.6, 0.4)}>shortest route</T>
      </Beat>
      <Captions s={s} end={15} items={[
        [0.4, 'Folders inside folders: a [b:tree] that branches.'],
        [4.9, 'Same tree, two ways to [b:walk] it.'],
        [8.1, 'Spread out one street at a time, and the way appears.'],
        [12.4, 'The first way to arrive has the [a:fewest streets].'],
      ]} />
    </g>
  );
}

// ---------------------------------------------------------------- what comes next
const OX = 110, OY = 590, CW = 610, CH = 440;
const CURVES: { n: string; tone: string; f: (x: number) => number; ly?: number; end: number; steps: (n: number) => number }[] = [
  { n: 'O(n²)', tone: C.coral, f: (x) => 3.1 * x * x, end: 0.55, steps: (n) => n * n },
  { n: 'O(n)', tone: C.amber, f: (x) => 0.7 * x, end: 1, steps: (n) => n },
  { n: 'O(log n)', tone: C.blue, f: (x) => 0.05 * Math.log2(1 + 20 * x), end: 1, steps: (n) => Math.max(1, Math.round(Math.log2(n))) },
  { n: 'O(1)', tone: C.mint, f: () => 0.07, end: 1, steps: () => 1 },
];
const NEXT: [string, (p: { cx: number; cy: number; p: number }) => ReactElement][] = [
  ['Sorting', MiniSort], ['Binary search', MiniSearch], ['Backtracking', MiniBacktrack], ['Dynamic prog.', MiniTable], ['Bit tricks', MiniBits],
];

/** 170-180 s */
export function Next({ s }: { s: number }) {
  const sweep = pr(s, 0.7, 2.9, inOut);
  const n = Math.max(1, Math.round(1000 * sweep));
  return (
    <g>
      <Beat s={s} from={0} to={5.6}>
        <Title s={s}>Big-O: how the work grows</Title>
        <Draw d={`M${OX} ${OY - CH - 20}V${OY}H${OX + CW + 20}`} p={pr(s, 0.1, 0.8, inOut)} sw={3.5} />
        <T x={OX + CW + 18} y={OY + 26} size={30} sans a="end" fill={C.soft} o={pr(s, 0.4, 0.4)}>more data →</T>
        {CURVES.map((c) => {
          const end = Math.min(c.end, sweep);
          if (end <= 0.004) return null;
          const at = (x: number): Pt => [OX + x * CW, OY - Math.min(1.02, c.f(x)) * CH];
          const pts = Array.from({ length: 41 }, (_, i) => at((i / 40) * end));
          const [tx, ty] = at(end);
          return (
            <g key={c.n}>
              <Draw d={`M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L')}`} stroke={c.tone} sw={6} glow={0.9} />
              <circle cx={r2(tx)} cy={r2(ty)} r={10} fill={c.tone} />
            </g>
          );
        })}
        <T x={850} y={136} size={42} a="start" o={pr(s, 0.6, 0.4)}><tspan fill={C.soft}>n = </tspan><tspan fontWeight={700}>{n.toLocaleString('en-US')}</tspan></T>
        {CURVES.map((c, i) => {
          const y = 192 + i * 104;
          return (
            <At key={c.n} x={820 + (1 - pr(s, 0.7 + i * 0.12, 0.5)) * 40} y={y} o={pr(s, 0.7 + i * 0.12, 0.4)}>
              <Box x={0} y={0} w={400} h={90} r={12} stroke={c.tone} fill={c.tone} fillOpacity={0.08} />
              <T x={24} y={45} size={34} a="start" fill={c.tone} w={650}>{c.n}</T>
              <T x={378} y={45} size={37} a="end">{c.steps(n).toLocaleString('en-US')}</T>
            </At>
          );
        })}
        <T x={1220} y={622} size={28} sans a="end" fill={C.soft} o={pr(s, 1, 0.4)}>steps of work</T>
      </Beat>
      <Beat s={s} from={5.4} to={99}>
        <T x={640} y={120} size={60} sans w={750}>What comes next</T>
        <T x={640} y={192} size={36} sans fill={C.soft} o={pr(s, 5.8, 0.4)}>every idea, slowly, one picture at a time</T>
        {NEXT.map(([label, M], i) => {
          const at = 5.8 + i * 0.35;
          return (
            <g key={label}>
              <M cx={138 + i * 251} cy={375} p={pr(s, at, 1.8, (x) => x)} />
              <T x={138 + i * 251} y={510} size={34} sans fill={C.soft} o={pr(s, at + 0.3, 0.4)}>{label}</T>
            </g>
          );
        })}
        <Draw d="M440 592H840" p={pr(s, 8.2, 1.5, inOut)} stroke={C.mint} sw={5} glow={0.8} />
      </Beat>
      <Captions s={s} end={99} items={[
        [0.4, 'With 1,000 items, the gap is [c:enormous].'],
        [5.5, 'You already know the [m:building blocks].'],
      ]} />
    </g>
  );
}
