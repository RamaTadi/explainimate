import { C, T, Box, Draw, Arrow, Row, Beat, At, Captions, Title, pr, pulse, spring, inOut, clamp, lerp, r2, rich } from './kit';
import { MiniArray, MiniGraph, MiniHash, MiniList, MiniTree } from './icons';

const PX = 120, PY = 92, PW = 270, PH = 530;

function PhoneFrame() {
  return (
    <g>
      <Box x={PX} y={PY} w={PW} h={PH} r={40} sw={4} fill={C.panel} />
      <rect x={PX + PW / 2 - 38} y={PY + 16} width={76} height={11} rx={5.5} fill={C.block} />
      <rect x={PX + PW / 2 - 48} y={PY + PH - 20} width={96} height={6} rx={3} fill={C.dim} />
    </g>
  );
}

const APPS = [C.blue, C.amber, C.mint, C.purple, C.coral, C.blue, C.mint, C.purple, C.amber];

/** 0-15 s */
export function Hook({ s }: { s: number }) {
  const cases = [2.6, 5.2, 7.8, 10.4];
  const active = s < 2.6 ? -1 : s < 5.2 ? 0 : s < 7.8 ? 1 : 2;
  const undone = pr(s, 6.2, 0.5, inOut);
  return (
    <g>
      {s < 10.9 && (
        <g opacity={r2(1 - pr(s, 10.3, 0.6))}>
          <PhoneFrame />
          {/* home screen */}
          <At o={1 - pr(s, 2.3, 0.4)}>
            {APPS.map((c, i) => {
              const x = PX + 30 + (i % 3) * 74, y = PY + 62 + Math.floor(i / 3) * 92;
              const press = i === 4 ? pulse(s, 1.3, 0.7) : 0;
              return <rect key={i} x={r2(x + press * 4)} y={r2(y + press * 4)} width={r2(62 - press * 8)} height={r2(62 - press * 8)} rx={16} fill={c} fillOpacity={i === 4 ? 0.55 : 0.2} stroke={c} strokeWidth={3} />;
            })}
            {[0, 1, 2].map((i) => <rect key={i} x={PX + 30} y={PY + 356 + i * 42} width={[200, 160, 184][i]} height={20} rx={10} fill={C.block} />)}
          </At>
          {/* tap */}
          {[0, 0.25].map((d) => {
            const q = pr(s, 1.4 + d, 1.1);
            return q > 0 && q < 1 ? <circle key={d} cx={PX + 135} cy={PY + 185} r={r2(20 + q * 90)} fill="none" stroke={C.coral} strokeWidth={4} opacity={r2(1 - q)} /> : null;
          })}
          {/* contacts */}
          <Beat s={s} from={2.6} to={5.4} fade={0.4}>
            <Box x={PX + 22} y={PY + 56} w={226} h={58} r={29} stroke={C.blue} />
            <T x={PX + 48} y={PY + 85} size={30} a="start">{'alice'.slice(0, Math.floor(clamp((s - 2.9) / 0.9) * 5))}<tspan fill={C.blue}>▏</tspan></T>
            {[0, 1, 2, 3].map((i) => {
              const on = i === 0 ? pr(s, 4, 0.4) : 0;
              return (
                <g key={i} opacity={r2(1 - (i > 0 ? pr(s, 4, 0.4) * 0.65 : 0))}>
                  <Box x={PX + 22} y={PY + 138 + i * 86} w={226} h={70} r={14} stroke={on > 0.5 ? C.mint : C.dim} sw={3} glow={on} />
                  <circle cx={PX + 58} cy={PY + 173 + i * 86} r={19} fill={[C.mint, C.amber, C.purple, C.blue][i]} fillOpacity={0.55} />
                  <rect x={PX + 92} y={PY + 164 + i * 86} width={[120, 96, 132, 108][i]} height={18} rx={9} fill={on > 0.5 ? C.mint : C.block} />
                </g>
              );
            })}
          </Beat>
          {/* editor */}
          <Beat s={s} from={5.2} to={8} fade={0.4}>
            {[196, 220, 150].map((w, i) => <rect key={i} x={PX + 26} y={PY + 74 + i * 46} width={w} height={22} rx={11} fill={C.block} />)}
            <rect x={PX + 26} y={PY + 212} width={r2(210 * (1 - undone))} height={22} rx={11} fill={C.coral} fillOpacity={0.8} />
            <circle cx={PX + 135} cy={PY + 375} r={62} fill={C.blue} fillOpacity={r2(0.12 + 0.2 * pulse(s, 5.9, 0.7))} stroke={C.blue} strokeWidth={4} />
            <path d={`M${PX + 112} ${PY + 352}l-20 17l20 17M${PX + 94} ${PY + 369}h52a24 24 0 0 1 0 44h-26`} fill="none" stroke={C.text} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </Beat>
          {/* map */}
          <Beat s={s} from={7.8} to={11} fade={0.4}>
            <g stroke={C.block} strokeWidth={13} strokeLinecap="round" fill="none">
              <path d={`M${PX + 22} ${PY + 150}H${PX + 248}M${PX + 22} ${PY + 290}H${PX + 248}M${PX + 22} ${PY + 420}H${PX + 248}M${PX + 74} ${PY + 60}V${PY + 480}M${PX + 194} ${PY + 60}V${PY + 480}`} />
            </g>
            <Draw d={`M${PX + 74} ${PY + 450}V${PY + 290}H${PX + 194}V${PY + 110}`} p={pr(s, 8.4, 1.3, inOut)} stroke={C.amber} sw={9} glow={0.8} />
            <circle cx={PX + 74} cy={PY + 450} r={15} fill={C.blue} stroke={C.text} strokeWidth={4} />
            <circle cx={PX + 194} cy={PY + 106} r={r2(15 * pr(s, 9.5, 0.4, spring))} fill={C.mint} stroke={C.text} strokeWidth={4} />
          </Beat>
          {/* headline */}
          <T x={460} y={146} size={56} sans w={750} a="start">Every tap on your phone</T>
          <T x={460} y={214} size={56} sans w={750} a="start"><tspan fill={C.mint}>is a data structure</tspan> at work</T>
          {/* structure for the current case */}
          <Beat s={s} from={2.8} to={5.4} fade={0.4}><At x={790} y={382} k={1.25}><MiniHash cx={0} cy={0} p={pr(s, 2.9, 1.1, (x) => x)} lit={s > 4 ? 0 : -1} /></At></Beat>
          <Beat s={s} from={5.4} to={8} fade={0.4}>
            {[0, 1, 2].map((i) => {
              const out = i === 2 ? undone : 0;
              return (
                <At key={i} x={790 + out * 210} y={436 - i * 60 - out * 26 - (1 - pr(s, 5.4 + i * 0.15, 0.4)) * 60} o={pr(s, 5.4 + i * 0.15, 0.3) * (1 - out * 0.35)}>
                  <Box x={-130} y={-26} w={260} h={52} r={10} stroke={i === 2 ? C.coral : C.line} />
                  <T x={0} y={0} size={30} fill={i === 2 ? C.coral : C.blue}>{['type', 'bold', 'color'][i]}</T>
                </At>
              );
            })}
          </Beat>
          <Beat s={s} from={8} to={11} fade={0.4}><At x={790} y={382} k={1.3}><MiniGraph cx={0} cy={0} p={pr(s, 8, 0.8, (x) => x)} route={pr(s, 8.7, 1.1, inOut)} /></At></Beat>
          {/* use-case tabs */}
          {['Search', 'Undo', 'Find a route'].map((label, i) => {
            const at = cases[i] ?? 0;
            const on = active === i ? pr(s, at, 0.35) : 0;
            return (
              <g key={label}>
                <Box x={460 + i * 250} y={520} w={230} h={72} r={36} stroke={on > 0.4 ? C.amber : C.mid} fill={C.amber} fillOpacity={on * 0.14} />
                <T x={575 + i * 250} y={556} size={33} sans w={600} fill={on > 0.4 ? C.amber : C.soft}>{label}</T>
              </g>
            );
          })}
        </g>
      )}
      <Beat s={s} from={10.6} to={16}>
        <T x={640} y={120} size={60} sans w={750}>DSA, the big picture</T>
        <T x={640} y={192} size={36} sans fill={C.soft} o={pr(s, 11, 0.5)}>data structures and algorithms, one idea at a time</T>
        {[MiniArray, MiniList, MiniTree, MiniHash, MiniGraph].map((M, i) => {
          const at = 11.1 + i * 0.4;
          return (
            <g key={i}>
              <At y={-6 * pulse(s, at + 1.4, 0.7)}><M cx={138 + i * 251} cy={375} p={pr(s, at, 1.2, (x) => x)} /></At>
              <T x={138 + i * 251} y={510} size={34} sans fill={C.soft} o={pr(s, at + 0.4, 0.4)}>{['Array', 'Linked list', 'Tree', 'Hash map', 'Graph'][i]}</T>
            </g>
          );
        })}
      </Beat>
      <Captions s={s} end={15} items={[
        [2.6, 'Search a name, and a [b:hash map] finds it.'],
        [5.2, 'Hit undo, and a [b:stack] gives back your last step.'],
        [7.8, 'Ask for directions, and a [b:graph] is searched.'],
        [10.8, 'Just [b:boxes], [b:arrows] and a few good ideas.'],
      ]} />
    </g>
  );
}

const BITS = [0, 1, 1, 0, 0, 0, 0, 1];
const PLACE = [128, 64, 32, 16, 8, 4, 2, 1];

/** 15-40 s */
export function Ram({ s }: { s: number }) {
  // The long row rushes past from a high address and settles at $0.
  const off = (1 - pr(s, 0.2, 4.3, (x) => 1 - Math.pow(1 - x, 4))) * 5200;
  const first = Math.floor(off / 130);
  const zoom = pr(s, 6, 0.8, inOut);
  const tabs = Math.floor(pr(s, 19.6, 4, inOut) * 40);
  const load = tabs / 40;
  const loadTone = load < 0.5 ? C.mint : load < 0.85 ? C.amber : C.coral;
  return (
    <g>
      <Beat s={s} from={0} to={12.4}>
        <T x={60} y={62} size={42} sans w={700} a="start">RAM: a very long row of boxes</T>
        <clipPath id="bp-ram"><rect x={0} y={90} width={1280} height={240} /></clipPath>
        <g clipPath="url(#bp-ram)">
          {Array.from({ length: 11 }, (_, k) => {
            const i = first + k;
            const x = 60 + i * 130 - off;
            const hot = i === 2 ? zoom : 0;
            return (
              <g key={i}>
                <Box x={x} y={130} w={130} h={110} r={4} stroke={C.line} />
                <Box x={x} y={240} w={130} h={62} r={4} stroke={C.mid} sw={2.5} />
                {i % 3 !== 2 && <><rect x={r2(x + 8)} y={138} width={114} height={94} rx={8} fill={C.block} /><T x={x + 65} y={180} size={34} fill={C.mid}>··</T></>}
                <T x={x + 65} y={271} size={32} fill={C.purple}>${i}</T>
                {hot > 0 && <><rect x={x + 5} y={135} width={120} height={100} rx={6} fill={C.purple} fillOpacity={0.4 * hot} /><T x={x + 65} y={185} size={60} fill={C.amber} o={pr(s, 10.4, 0.4)}>a</T><Box x={x} y={130} w={130} h={172} r={6} stroke={C.purple} sw={4} glow={hot} o={hot} /></>}
              </g>
            );
          })}
        </g>
        <Beat s={s} from={1} to={6.4}>
          <T x={640} y={420} size={42} sans w={600}>{rich('every box holds [a:one byte]')}</T>
          <T x={640} y={490} size={42} sans w={600} o={pr(s, 2.2, 0.5)}>{rich('every box has a number: its [p:address]')}</T>
        </Beat>
        {zoom > 0 && (
          <g>
            <Draw d={`M320 306L160 400M450 306L1120 400`} p={zoom} stroke={C.purple} sw={2.5} o={0.6} />
            <Box x={152} y={400} w={976} h={118} r={14} stroke={C.purple} p={zoom} sw={4} />
            {BITS.map((b, i) => {
              const settle = 7.4 + i * 0.22;
              const flick = s < settle ? Math.floor(s * 9 + i * 1.7) % 2 : b;
              const flip = pulse(s, settle, 0.35);
              return (
                <At key={i} x={222 + i * 120} y={459 - flip * 8} o={pr(s, 6.3 + i * 0.07, 0.3)}>
                  <Box x={-50} y={-46} w={100} h={92} r={8} stroke={flick && s >= settle ? C.amber : C.mid} sw={2.5} />
                  <T x={0} y={0} size={52} fill={flick ? C.amber : C.mid}>{flick}</T>
                  <T x={0} y={86} size={32} fill={b ? C.blue : C.dim} o={pr(s, 9 + i * 0.05, 0.3)}>{PLACE[i]}</T>
                </At>
              );
            })}
            <T x={640} y={606} size={40} o={pr(s, 9.8, 0.4)}><tspan fill={C.blue}>64 + 32 + 1</tspan> = <tspan fill={C.amber}>97</tspan><tspan fill={C.soft}>, the letter </tspan><tspan fill={C.amber}>a</tspan></T>
          </g>
        )}
      </Beat>

      <Beat s={s} from={12.2} to={19.4}>
        <Title s={s} at={12.2}>One whole number = 4 boxes</Title>
        {[0, 1, 2].map((k) => {
          const on = pr(s, 12.9 + k * 1.5, 0.5);
          const x = 60 + k * 380;
          return (
            <g key={k}>
              {[0, 1, 2, 3].map((i) => {
                const f = pr(s, 13 + k * 1.5 + i * 0.12, 0.35, spring);
                return <rect key={i} x={r2(x + 7 + i * 95 + 40 * (1 - f))} y={r2(187 + 60 * (1 - f))} width={r2(82 * f)} height={r2(116 * f)} rx={8} fill={C.purple} fillOpacity={0.32} />;
              })}
              <T x={x + 190} y={245} size={76} fill={C.amber} o={on}>{[1, 3, 5][k]}</T>
              {k < 2 && <Arrow a={[x + 195, 380]} b={[x + 562, 380]} c={[x + 380, 490]} p={pr(s, 14.4 + k * 1.5, 0.7, inOut)} sw={4.5} head={18} />}
              {k < 2 && <T x={x + 380} y={466} size={42} fill={C.purple} w={600} o={pr(s, 14.8 + k * 1.5, 0.4)}>+4</T>}
              <Row x={x} y={180} n={1} cw={380} h={130} r={4} p={pr(s, 12.3, 0.8)} />
              <Row x={x} y={310} n={1} cw={380} h={62} r={4} p={pr(s, 12.4, 0.8)} stroke={C.mid} />
              <T x={x + 190} y={341} size={36} fill={C.blue} o={pr(s, 12.7 + k * 0.1, 0.4)}>${k * 4}</T>
            </g>
          );
        })}
        <T x={250} y={148} size={36} sans fill={C.purple} w={600} o={pr(s, 13.4, 0.4)}>4 bytes</T>
        <T x={640} y={560} size={46} sans w={650} fill={C.purple} o={pr(s, 16.8, 0.5)}>4 × 8 = 32 bits<tspan fill={C.soft} fontWeight={500}>  for each number</tspan></T>
      </Beat>

      <Beat s={s} from={19.2} to={26}>
        <Title s={s} at={19.2}>Why a laptop slows down</Title>
        {Array.from({ length: 40 }, (_, i) => {
          if (i >= tabs) return null;
          const p = pr(s, 19.6 + 4 * (0.5 - Math.sin(Math.asin(1 - 2 * ((i + 1) / 40)) / 3)), 0.3, spring);
          return <path key={i} d={`M${r2(74 + i * 27)} ${r2(212 - 0)}v${r2(-50 * p)}q0 -14 14 -14h${i === tabs - 1 ? 74 : 26}q14 0 14 14v${r2(50 * p)}z`} fill={C.panel} stroke={i === tabs - 1 ? C.blue : C.dim} strokeWidth={2.5} />;
        })}
        <Box x={60} y={212} w={1160} h={64} r={8} fill={C.panel} />
        {[0, 1, 2].map((i) => <circle key={i} cx={92 + i * 30} cy={244} r={8} fill={[C.coral, C.amber, C.mint][i]} />)}
        <rect x={190} y={228} width={820} height={32} rx={16} fill={C.block} />
        <T x={1190} y={244} size={34} a="end" fill={C.blue}>{tabs} tabs</T>
        {Array.from({ length: 96 }, (_, i) => {
          const c = i % 24, rr = Math.floor(i / 24);
          const q = clamp(load * 100 - (c * 4 + rr));
          return <rect key={i} x={62 + c * 48.5} y={350 + rr * 54} width={41} height={46} rx={6} fill={q > 0 ? loadTone : 'none'} fillOpacity={r2(0.62 * q)} stroke={q > 0 ? loadTone : C.dim} strokeWidth={2} />;
        })}
        <T x={62} y={318} size={34} sans fill={C.soft} a="start">RAM in use</T>
        <T x={1220} y={318} size={38} fill={loadTone} w={650} a="end">{Math.round(load * 96)}%</T>
      </Beat>
      <Captions s={s} end={25} items={[
        [0.5, 'A running program keeps its data in [p:RAM].'],
        [6, 'Look inside one box: [a:8 bits], each a 0 or a 1.'],
        [12.4, 'A number fills 4 boxes, so addresses step by [p:4].'],
        [19.4, '40 open tabs? That is this row filling up.'],
      ]} />
    </g>
  );
}
