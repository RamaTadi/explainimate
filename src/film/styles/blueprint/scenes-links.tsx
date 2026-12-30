import { C, T, Box, Arrow, Beat, At, BigO, Code, Captions, Title, pr, pulse, spring, inOut, clamp, lerp, r2, type Pt } from './kit';

// Memory grid: 4 rows of 10 boxes, 4 bytes each. A node uses two boxes: its value and the next address.
const MX = 60, MW = 116, MH = 80, MY = 142, MG = 122;
const cell = (k: number): Pt => [MX + (k % 10) * MW, MY + Math.floor(k / 10) * MG];
const LIST = [{ v: 'A', k: 1 }, { v: 'B', k: 23 }, { v: 'C', k: 6 }, { v: 'D', k: 37 }];
const NW = 176, NH = 88, NY = 170, STEP = 238;
const slotX = (i: number) => 60 + i * STEP;

function ListBox({ x, y, w, h, v, next, hot = 0, tone = C.line, o = 1, nextO = 1 }: { x: number; y: number; w: number; h: number; v: string; next?: string; hot?: number; tone?: string; o?: number; nextO?: number }) {
  return (
    <g opacity={r2(o)}>
      <Box x={x} y={y} w={w} h={h} r={11} fill={C.bg} stroke={tone} glow={hot} sw={4} />
      <line x1={r2(x + w / 2)} x2={r2(x + w / 2)} y1={r2(y)} y2={r2(y + h)} stroke={tone} strokeWidth={2.5} strokeOpacity={0.7} />
      <T x={x + w / 4} y={y + h / 2} size={46} fill={C.amber}>{v}</T>
      {next && <T x={x + w * 0.75} y={y + h / 2} size={next === 'null' ? 28 : 32} fill={next === 'null' ? C.soft : C.purple} o={nextO}>{next}</T>}
    </g>
  );
}

const SONGS = [['Sunrise', C.amber], ['Rain', C.blue], ['Neon', C.purple], ['Ocean', C.mint]] as const;

/** 90-115 s */
export function Linked({ s }: { s: number }) {
  const line = pr(s, 6.3, 1.2, inOut);
  const pos = (i: number): Pt => {
    const [cx, cy] = cell(LIST[i]?.k ?? 0);
    return [lerp(cx, slotX(i + 1), line), lerp(cy, NY, line)];
  };
  const w = lerp(MW * 2, NW, line), h = lerp(MH, NH, line);
  const step = s < 16.9 ? -1 : Math.min(4, Math.floor((s - 16.9) / 0.75));
  const swap = pr(s, 22.4, 1, inOut);
  const songX = (i: number) => 60 + 303 * (i === 1 ? 1 + swap : i === 2 ? 2 - swap : i);
  const order = s > 22.95 ? [0, 2, 1, 3] : [0, 1, 2, 3];
  return (
    <g>
      <Beat s={s} from={0} to={20.9}>
        <Beat s={s} from={0} to={7} fade={0.5}><Title s={s}>Linked list: items live anywhere</Title></Beat>
        <Beat s={s} from={6.7} to={22} fade={0.5}><Title s={s} at={6.7}>Follow the pointers</Title></Beat>
        {line < 1 && Array.from({ length: 40 }, (_, k) => {
          const [x, y] = cell(k);
          const p = pr(s, 0.1 + ((k * 7) % 13) * 0.05, 0.5) * (1 - line);
          return (
            <g key={k} opacity={r2(p)}>
              <rect x={x + 3} y={y} width={MW - 6} height={MH} rx={6} fill={k % 3 ? '#26262a' : 'none'} stroke={C.dim} strokeWidth={2} />
            </g>
          );
        })}
        {LIST.map((n, i) => {
          const at = 1.2 + i * 0.95;
          const p = pr(s, at, 0.5);
          if (s < at) return null;
          const [x, y] = pos(i);
          const nx = LIST[i + 1];
          const hot = step === i + 1 || (step === 4 && i === 3);
          return (
            <g key={n.v}>
              <ListBox x={x} y={y + (1 - p) * 20} w={w} h={h} v={n.v} next={nx ? `$${nx.k * 4}` : 'null'} o={p} hot={hot ? 1 : pulse(s, at, 0.9)} tone={hot ? C.coral : C.line} nextO={nx ? 1 - line : 1} />
              <T x={x + 108} y={y - 20} size={30} fill={C.purple} o={p * (1 - line)}>${n.k * 4}</T>
            </g>
          );
        })}
        {/* pointers */}
        {LIST.slice(0, 3).map((_, i) => {
          const [x1, y1] = pos(i), [x2, y2] = pos(i + 1);
          const a: Pt = [x1 + w * 0.75, y1 + h / 2 + (1 - line) * (y2 > y1 ? 1 : -1) * (h / 2 + 4)];
          const b: Pt = [lerp(x2 + w * 0.25, x2 - 5, line), y2 + h / 2 - (1 - line) * (y2 > y1 ? 1 : -1) * (h / 2 + 8)];
          const c: Pt = [lerp(a[0], (a[0] + b[0]) / 2, 0.25 + 0.75 * line), lerp((a[1] + b[1]) / 2, a[1], line)];
          const lit = step > i + 1;
          return <Arrow key={i} a={a} b={b} c={c} p={pr(s, 1.9 + i * 0.95, 0.7, inOut)} stroke={lit ? C.coral : line > 0.9 ? C.line : C.purple} sw={4.5} head={16} dot={line > 0.5} glow={line < 0.5} />;
        })}
        {/* new front node */}
        {s > 12.4 && (
          <g>
            <ListBox x={slotX(0)} y={NY + (1 - pr(s, 12.5, 0.6, spring)) * 130} w={NW} h={NH} v="Z" o={pr(s, 12.5, 0.4)} tone={step === 0 ? C.coral : s < 16.6 ? C.mint : C.line} hot={step === 0 ? 1 : s < 16.6 ? 1 : 0} />
            <Arrow a={[slotX(0) + NW * 0.75, NY + NH / 2]} b={[slotX(1) - 5, NY + NH / 2]} p={pr(s, 13.5, 0.6, inOut)} stroke={step > 0 ? C.coral : s < 16.6 ? C.mint : C.line} sw={4.5} head={16} dot />
          </g>
        )}
        {/* head label */}
        {line > 0.6 && (() => {
          const x = lerp(slotX(1), slotX(0), pr(s, 14.6, 0.6, inOut)) + 44;
          return <g opacity={r2(pr(s, 7.4, 0.4) * (1 - pr(s, 16.5, 0.3)))}><Arrow a={[x, 312]} b={[x, 268]} stroke={C.blue} head={14} sw={4} /><T x={x + 20} y={302} size={34} fill={C.blue} a="start">head</T></g>;
        })()}
        {step >= 0 && (() => {
          const f = clamp((s - 16.9) / 0.75, 0, 4);
          const base = Math.floor(f);
          const x = slotX(Math.min(4, base - 1 + (base > 0 ? pr(f - base, 0, 0.45, inOut) : 1))) + 44;
          return <g><Arrow a={[x, 312]} b={[x, 268]} stroke={C.coral} head={14} sw={4} /><T x={x + 20} y={302} size={34} fill={C.coral} a="start">{step + 1}</T></g>;
        })()}
        <Beat s={s} from={7.2} to={12.6} fade={0.4}><Code s={s} x={60} y={352} w={600} at={7.4} lines={['class ListNode:', '    def __init__(self, val):', '        self.val = val', '        self.next = None']} size={30} hl={[[9, 2], [10.4, 3]]} /></Beat>
        <Beat s={s} from={12.4} to={17} fade={0.4}><Code s={s} x={60} y={352} w={600} at={12.4} lines={['# add at the front', 'new = ListNode("Z")', 'new.next = head', 'head = new']} size={30} hl={[[12.9, 1], [13.6, 2], [14.6, 3]]} /></Beat>
        <Beat s={s} from={16.8} to={22} fade={0.4}><Code s={s} x={60} y={352} w={600} at={16.8} lines={['# walk to the end', 'cur = head', 'while cur.next:', '    cur = cur.next']} size={30} hl={[[17, 1], [17.6, 2], [17.9, 3], [20.2, 2]]} /></Beat>
        <Beat s={s} from={7.6} to={12.6} fade={0.4}>
          <T x={945} y={420} size={44} sans w={650} fill={C.amber}>a value</T>
          <T x={945} y={476} size={34} sans fill={C.soft}>and</T>
          <T x={945} y={532} size={44} sans w={650} fill={C.purple}>the way to the next one</T>
        </Beat>
        {s > 13.4 && s < 17 && <BigO x={945} y={440} text="O(1)" sub="add at the front" tone={C.mint} p={pr(s, 13.6, 0.6, (x) => x) * (1 - pr(s, 16.6, 0.3))} size={100} />}
        {s > 17.2 && <BigO x={945} y={440} text="O(n)" sub="walk to the end" tone={C.coral} p={pr(s, 17.6, 0.6, (x) => x)} size={100} />}
      </Beat>

      <Beat s={s} from={20.7} to={26}>
        <Title s={s} at={20.7}>Your playlist is a chain</Title>
        {[0, 1, 2].map((k) => {
          const a = order[k] ?? 0, b = order[k + 1] ?? 0;
          const fade = Math.abs(s - 22.95);
          const y = 520;
          const x1 = songX(a) + 125, x2 = songX(b) + 125;
          return <Arrow key={k} a={[x1 + 24, y]} b={[x2 - 24, y]} c={[(x1 + x2) / 2, y + 74]} stroke={C.purple} sw={5} head={17} dot p={pr(s, 21.4 + k * 0.2, 0.5, inOut)} o={clamp(fade * 3)} />;
        })}
        {[0, 3, 2, 1].map((i) => {
          const [name, tone] = SONGS[i] ?? SONGS[0];
          const lift = i === 1 ? pr(s, 22, 0.35) * (1 - pr(s, 23.4, 0.35)) : 0;
          return (
            <At key={i} x={songX(i)} y={170 - lift * 44 + (1 - pr(s, 20.9 + i * 0.12, 0.5, spring)) * 50} o={pr(s, 20.9 + i * 0.12, 0.4)}>
              <Box x={0} y={0} w={250} h={326} r={18} fill={C.panel} stroke={lift > 0.1 ? C.amber : C.line} glow={lift} />
              <rect x={22} y={22} width={206} height={206} rx={12} fill={tone} fillOpacity={0.24} />
              {[0, 1, 2, 3, 4].map((b) => { const bh = 46 + 38 * Math.sin(s * (3 + b * 0.4) + b * 1.3 + i); return <rect key={b} x={56 + b * 30} y={r2(125 - bh / 2)} width={18} height={r2(bh)} rx={9} fill={tone} />; })}
              <T x={125} y={276} size={36} sans w={600}>{name}</T>
            </At>
          );
        })}
      </Beat>
      <Captions s={s} end={25} items={[
        [0.4, 'Each item stores the [p:address] of the next one.'],
        [6.6, 'Lined up, it is a [p:chain] you follow link by link.'],
        [12.4, 'New first item? Just set [m:one arrow].'],
        [16.7, 'But reaching the end means [c:walking every link].'],
        [20.9, 'Drag a song, and only a few arrows change.'],
      ]} />
    </g>
  );
}

// ---------------------------------------------------------------- stack and queue
const ACTS = [{ n: 'type', at: 1.4, out: 99 }, { n: 'bold', at: 2.6, out: 7.2 }, { n: 'color', at: 3.8, out: 5.7 }];
const JOINS = [9.7, 10.2, 10.7, 13.2, 15.4];
const LEAVES = [12.2, 14.4, 16.5];
const TICKET = [C.amber, C.blue, C.purple, C.mint, C.coral];

function Plate({ x, y, w = 250, h = 74, tone, label, o = 1, glow = 0 }: { x: number; y: number; w?: number; h?: number; tone: string; label: string; o?: number; glow?: number }) {
  return (
    <At x={x} y={y} o={o}>
      <Box x={-w / 2} y={-h / 2} w={w} h={h} r={12} stroke={tone} fill={tone} fillOpacity={0.14} glow={glow} />
      <T x={0} y={0} size={36} fill={tone} w={600}>{label}</T>
    </At>
  );
}

/** 115-135 s */
export function StackQueue({ s }: { s: number }) {
  const bold = s > 2.9 && s < 7.4, colour = s > 4.1 && s < 5.9;
  const typed = 'Hello'.slice(0, Math.floor(clamp((s - 0.9) / 0.6) * 5));
  const key = Math.max(pulse(s, 5.35, 0.5), pulse(s, 6.85, 0.5));
  return (
    <g>
      <Beat s={s} from={0} to={9.2}>
        <Title s={s}>Stack: last in, first out</Title>
        <Box x={60} y={128} w={360} h={214} r={16} p={pr(s, 0.2, 0.8, inOut)} fill={C.panel} />
        {[0, 1, 2].map((i) => <circle key={i} cx={90 + i * 26} cy={156} r={7} fill={C.dim} />)}
        <T x={240} y={250} size={84} sans w={bold ? 800 : 400} fill={colour ? C.mint : C.text}>{typed}<tspan fill={C.blue} fontWeight={300}>{s < 2.4 ? '|' : ''}</tspan></T>
        {['Ctrl', 'Z'].map((k, i) => (
          <At key={k} x={i ? 316 : 175} y={488 + key * 7} o={pr(s, 4.6, 0.4)}>
            <Box x={i ? -48 : -72} y={-46} w={i ? 96 : 144} h={92} r={16} stroke={key > 0.2 ? C.amber : C.line} fill={C.block} glow={key} />
            <T x={0} y={0} size={42} sans w={600} fill={key > 0.2 ? C.amber : C.text}>{k}</T>
          </At>
        ))}
        <T x={240} y={570} size={33} sans fill={C.soft} o={pr(s, 4.8, 0.4)}>undo</T>
        <path d="M478 270V586a16 16 0 0 0 16 16H766a16 16 0 0 0 16 -16V270" fill="none" stroke={C.line} strokeWidth={4} strokeLinecap="round" opacity={r2(pr(s, 0.5, 0.6))} />
        {ACTS.map((a, i) => {
          const inn = pr(s, a.at, 0.65, spring), out = pr(s, a.out, 0.9, inOut);
          if (s < a.at) return null;
          const y = lerp(555 - i * 84 - (1 - inn) * 260, 150, out);
          return <Plate key={a.n} x={630} y={y} tone={[C.blue, C.amber, C.mint][i] ?? C.blue} label={a.n} o={clamp((s - a.at) * 4) * (1 - pr(s, a.out + 0.6, 0.4))} glow={out > 0 ? 1 : pulse(s, a.at + 0.3, 0.6)} />;
        })}
        {(() => {
          const top = 1 + pr(s, 2.6, 0.5) + pr(s, 3.8, 0.5) - pr(s, 5.7, 0.6) - pr(s, 7.2, 0.6);
          const y = 555 - (top - 1) * 84;
          return <g opacity={r2(pr(s, 1.8, 0.4))}><T x={424} y={y} size={34} a="end" fill={C.blue}>top</T><Arrow a={[432, y]} b={[470, y]} stroke={C.blue} sw={4} head={14} /></g>;
        })()}
        <Code s={s} x={836} y={128} w={384} at={0.3} size={27} cps={90} lines={['undo = []', 'undo.append("type")', 'undo.append("bold")', 'undo.append("color")', 'undo.pop()', 'undo.pop()']} hl={[[0.9, 0], [1.4, 1], [2.6, 2], [3.8, 3], [5.6, 4], [7.1, 5]]} />
      </Beat>

      <Beat s={s} from={9} to={17.6}>
        <Title s={s} at={9}>Queue: first in, first out</Title>
        <path d="M60 178H1010M60 366H1010" stroke={C.mid} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 16" strokeDashoffset={r2(-s * 14)} opacity={0.9} />
        <Box x={1040} y={150} w={180} h={244} r={16} p={pr(s, 9.1, 0.8, inOut)} fill={C.panel} stroke={C.mint} glow={LEAVES.reduce((m, l) => Math.max(m, pulse(s, l + 0.3, 0.8)), 0)} />
        <T x={1130} y={248} size={38} sans w={650} fill={C.mint}>served</T>
        <T x={1130} y={304} size={48} fill={C.mint} w={700}>{LEAVES.filter((l) => s > l + 0.5).length}</T>
        {JOINS.map((j, i) => {
          if (s < j) return null;
          const ahead = i - LEAVES.reduce((a, l) => a + (LEAVES.indexOf(l) < i ? pr(s, l + 0.15, 0.6, inOut) : 0), 0);
          const own = LEAVES[i] ?? 99;
          const inn = pr(s, j, 0.8, inOut), out = pr(s, own, 0.7, inOut);
          const x = lerp(lerp(-120, 905 - ahead * 205, inn), 1130, out);
          const tone = TICKET[i] ?? C.blue;
          return (
            <At key={i} x={x} y={272} k={1 - out * 0.5} o={1 - pr(s, own + 0.35, 0.35)}>
              <Box x={-84} y={-72} w={168} h={144} r={16} stroke={tone} fill={tone} fillOpacity={0.14} glow={pulse(s, own, 0.6)} />
              <T x={0} y={-26} size={30} sans fill={C.soft}>order</T>
              <T x={0} y={24} size={54} fill={tone} w={700}>{i + 1}</T>
            </At>
          );
        })}
        <T x={905} y={408} size={34} fill={C.blue} o={pr(s, 11.2, 0.4)}>front</T>
        <T x={905 - 205 * (JOINS.reduce((n, j) => n + pr(s, j, 0.8, inOut), 0) - LEAVES.reduce((n, l) => n + pr(s, l + 0.15, 0.6, inOut), 0) - 1)} y={408} size={34} fill={C.blue} o={pr(s, 11.2, 0.4)}>back</T>
        <Code s={s} x={250} y={452} w={780} at={10.2} size={32} cps={70} lines={['line.append(order)  # join the back', 'line.popleft()      # serve the front']} hl={[[11.6, -1], [12.1, 1], [13.1, 0], [14.3, 1], [15.3, 0], [16.4, 1]]} />
      </Beat>

      <Beat s={s} from={17.4} to={21}>
        <T x={340} y={126} size={46} sans w={700}>Stack</T>
        <T x={940} y={126} size={46} sans w={700}>Queue</T>
        <line x1={640} x2={640} y1={90} y2={r2(90 + 520 * pr(s, 17.5, 0.7))} stroke={C.dim} strokeWidth={2.5} />
        {[0, 1, 2].map((i) => <Plate key={i} x={340} y={440 - i * 88 - (i === 2 ? 26 * Math.sin(clamp(s - 18, 0, 9) * 4) ** 2 : 0)} tone={i === 2 ? C.mint : C.mid} label={i === 2 ? 'next out' : ['first', 'second'][i] ?? ''} o={pr(s, 17.6 + i * 0.12, 0.35)} />)}
        {[0, 1, 2].map((i) => {
          const x = 1110 - i * 170 + (i === 0 ? 22 * Math.sin(clamp(s - 18, 0, 9) * 4) ** 2 : 0);
          return <Plate key={i} x={x} y={352} w={146} h={146} tone={i === 0 ? C.mint : C.mid} label={i === 0 ? 'next' : `${i + 1}`} o={pr(s, 17.6 + i * 0.12, 0.35)} />;
        })}
        <T x={340} y={556} size={35} sans fill={C.soft}>undo, back button</T>
        <T x={940} y={556} size={35} sans fill={C.soft}>printers, delivery orders</T>
      </Beat>
      <Captions s={s} end={20} items={[
        [0.4, 'Each thing you do goes [b:on top of the pile].'],
        [5, 'Undo takes the [m:newest] one back off.'],
        [9.2, 'A queue is a line at a shop: [m:first come, first served].'],
        [17.6, 'Two tiny rules, used by almost every app.'],
      ]} />
    </g>
  );
}
