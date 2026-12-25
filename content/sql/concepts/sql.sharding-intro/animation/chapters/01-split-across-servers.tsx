'use client';
import { Box, Flow, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app (router) ink · primary accent · replicas muted · shard 1 info · shard 2 success
 *   anything in flight (writes, queries, copies) warning · coordination cost danger
 * Colour says WHO; brightness (active / dim / glow) says WHAT TO LOOK AT now.
 */

type Row = { id: string; cust: number };
const ROWS: Row[] = [
  { id: '101', cust: 1 },
  { id: '102', cust: 3 },
  { id: '103', cust: 1 },
  { id: '104', cust: 2 },
];
const onShard1 = (r: Row) => r.cust === 1 || r.cust === 2;

const BAND = { x: 210, y: 125, w: 760, h: 95 };
const BAND_OUT: Point = [590, BAND.y + BAND.h + 2];
const RESULT: Point = [845, 152];
const LT = 240;
const LH = 450;
const ROW_Y = 350;
const ROW_DY = 48;
const ROW_W = 200;
const METER_Y = 642;
const BOTTOM = 728;
const BUS_Y = 562;

type LaneDef = { key: string; x: number; w: number; title: string; sub: string; tone: Tone };
const ONE: LaneDef = { key: 'one', x: 410, w: 360, title: 'one server', sub: 'all reads, writes, rows', tone: 'ink' };
const REPL: LaneDef[] = [
  { key: 'pri', x: 210, w: 240, title: 'primary', sub: 'takes every write', tone: 'accent' },
  { key: 'rep1', x: 470, w: 240, title: 'replica', sub: 'full copy', tone: 'muted' },
  { key: 'rep2', x: 730, w: 240, title: 'replica', sub: 'full copy', tone: 'muted' },
];
const SH1: LaneDef = { key: 'sh1', x: 210, w: 360, title: 'shard 1', sub: 'customers 1 and 2', tone: 'info' };
const SH2: LaneDef = { key: 'sh2', x: 610, w: 360, title: 'shard 2', sub: 'customers 3 and 4', tone: 'success' };
const cx = (l: LaneDef) => l.x + l.w / 2;

const QUERY: Record<number, { text: string; mono: boolean }> = {
  3: { text: 'SELECT * FROM orders WHERE customer_id = 3;', mono: true },
  4: { text: 'SELECT * FROM orders WHERE amount > 10;', mono: true },
  5: { text: 'one transaction: customer 1 pays customer 3', mono: false },
};

/** From the app band down into a lane, routed along the band's bottom edge. */
const down = (x: number): Point[] => [BAND_OUT, [x, BAND_OUT[1]], [x, ROW_Y - 30]];
/** From a lane back up to the result slot in the app band. */
const up = (x: number): Point[] => [
  [x, ROW_Y - 30],
  [x, BAND_OUT[1] + 6],
  [RESULT[0], BAND_OUT[1] + 6],
  [RESULT[0], BAND_OUT[1] - 10],
];

type Chip = { key: string; label: string; x: number; y: number; tone: Tone; glow?: boolean; dim?: boolean; delay: number };

function chips(s: number): Chip[] {
  const label = (r: Row) => `${r.id} · cust ${r.cust}`;
  if (s === 0) return ROWS.map((r, i) => ({ key: r.id, label: label(r), x: cx(ONE), y: ROW_Y + i * ROW_DY, tone: 'ink', delay: i * 0.08 }));
  if (s === 1)
    return REPL.flatMap((l, li) =>
      ROWS.map((r, i) => ({
        key: li === 0 ? r.id : `${l.key}-${r.id}`,
        label: label(r),
        x: cx(l),
        y: ROW_Y + i * ROW_DY,
        tone: 'ink' as Tone,
        // copies appear only once the copy packet has arrived
        delay: li === 0 ? i * 0.08 : 1.9 + (li - 1) * 0.45 + i * 0.08,
      })),
    );
  if (s >= 6) return [];
  const s1 = ROWS.filter(onShard1);
  const s2 = ROWS.filter((r) => !onShard1(r));
  const hit: Record<number, string[]> = { 3: ['102'], 4: ['101', '104', '102'], 5: ['101', '102'] };
  const h = hit[s] ?? [];
  const place = (rows: Row[], l: LaneDef, base: number): Chip[] =>
    rows.map((r, i) => ({
      key: r.id,
      label: label(r),
      x: cx(l),
      y: ROW_Y + i * ROW_DY,
      tone: l.tone,
      glow: h.includes(r.id),
      dim: s >= 3 && !h.includes(r.id),
      delay: s === 2 ? base + i * 0.18 : 1.4,
    }));
  return [...place(s1, SH1, 0), ...place(s2, SH2, 0.3)];
}

function Lane({ l, show, active, dim, focusDelay, delay }: { l: LaneDef; show: boolean; active?: boolean; dim?: boolean; focusDelay?: number; delay?: number }) {
  return <Swimlane x={l.x} y={LT} w={l.w} h={LH} title={l.title} sub={l.sub} tone={l.tone} active={active} dim={dim} focusDelay={focusDelay} show={show} delay={delay} />;
}

const COMPARE: { x: number; title: string; sub: string; tone: Tone; holds: string; reads: number; writes: number; scales: string }[] = [
  { x: 40, title: 'partitioning', sub: 'one server', tone: 'ink', holds: 'each piece: some rows', reads: 1, writes: 1, scales: 'big-table queries, clean-up' },
  { x: 353, title: 'replication', sub: 'many servers', tone: 'accent', holds: 'each: all rows', reads: 3, writes: 1, scales: 'reads, surviving a crash' },
  { x: 666, title: 'sharding', sub: 'many servers', tone: 'info', holds: 'each: some rows', reads: 2, writes: 2, scales: 'writes and storage' },
];

function Compare() {
  const W = 294;
  return (
    <>
      {COMPARE.map((l, i) => {
        const c = l.x + W / 2;
        const d = i * 0.25;
        const mt: Tone = l.tone === 'ink' ? 'muted' : l.tone;
        return (
          <g key={l.title}>
            <Swimlane x={l.x} y={130} w={W} h={480} title={l.title} sub={l.sub} tone={l.tone} active={i === 2} delay={d} />
            {i === 0 && (
              <Box x={c} y={290} w={240} h={96} tone="ink" fill="surface" delay={d + 0.2}>
                <Box x={-58} y={0} w={100} h={56} label="piece 1" labelSize="sm" tone="ink" fill="soft" delay={d + 0.4} />
                <Box x={58} y={0} w={100} h={56} label="piece 2" labelSize="sm" tone="ink" fill="soft" delay={d + 0.55} />
              </Box>
            )}
            {i === 1 && [-82, 0, 82].map((dx, k) => <NetNode key={dx} kind="db" x={c + dx} y={290} size={64} tone={k === 0 ? 'accent' : 'muted'} delay={d + 0.2 + k * 0.15} />)}
            {i === 2 && [-55, 55].map((dx, k) => <NetNode key={dx} kind="db" x={c + dx} y={290} size={64} tone={k === 0 ? 'info' : 'success'} delay={d + 0.2 + k * 0.15} />)}
            <Label x={c} y={378} size="sm" tone="muted" delay={d + 0.3}>
              {l.holds}
            </Label>
            <Meter x={l.x + 18} y={440} w={W - 36} value={l.reads / 3} tone={mt} label="reads" valueLabel={`${l.reads}×`} delay={1 + i * 0.35} duration={0.5 + l.reads * 0.5} />
            <Meter x={l.x + 18} y={502} w={W - 36} value={l.writes / 3} tone={mt} label="writes" valueLabel={`${l.writes}×`} delay={1.2 + i * 0.35} duration={0.5 + l.writes * 0.5} />
            <Label x={c} y={566} size="sm" tone={l.tone} wrap={W - 30} weight={600} delay={d + 1.4}>
              {`scales: ${l.scales}`}
            </Label>
          </g>
        );
      })}
      <Label x={500} y={632} size="xs" tone="faint" delay={1.8}>
        × = capacity compared with one server (illustrative: 3 copies vs 2 shards)
      </Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const q = QUERY[s];
  const sharded = s >= 2 && s <= 5;
  const rows = chips(s);

  return (
    <>
      <SceneTitle sub="split on one server, copy everywhere, or split across servers">Sharding</SceneTitle>

      {/* the app: the only actor that knows the routing rule */}
      <Swimlane x={BAND.x} y={BAND.y} w={BAND.w} h={BAND.h} title={s >= 2 ? 'app · routes by customer_id' : 'app'} tone="ink" active={s >= 3} show={s <= 5} />
      {q && (
        <Label key={`q${s}`} x={BAND.x + 18} y={BAND.y + 68} anchor="start" size="sm" mono={q.mono} tone="ink" delay={0.1}>
          {q.text}
        </Label>
      )}

      {/* lanes: one server → primary + replicas → two shards → comparison */}
      <Lane l={ONE} show={s === 0} />
      {REPL.map((l, i) => (
        <Lane key={l.key} l={l} show={s === 1} active={i === 0} delay={i * 0.2} />
      ))}
      <Lane l={SH1} show={sharded} active={s === 4 || s === 5} dim={s === 3} focusDelay={1.3} />
      <Lane l={SH2} show={sharded} active={s >= 3} focusDelay={1.3} delay={0.15} />

      {/* rows: one keyed set, so every row visibly moves to the server that owns it */}
      {rows.map((r) => (
        <Box key={r.key} x={r.x} y={r.y} w={ROW_W} h={40} label={r.label} labelSize="sm" mono tone={r.tone} fill="soft" glow={r.glow} glowTone={r.tone} opacity={r.dim ? 0.3 : 1} delay={r.delay} />
      ))}

      {/* step 0: every write lands on the one server until it is near full */}
      {s === 0 && [0, 1, 2, 3, 4].map((i) => <Travel key={`w0-${i}`} path={[BAND_OUT, [cx(ONE), ROW_Y - 30]]} delay={0.3 + i * 0.4} duration={0.9} label="write" absorb />)}
      <Meter x={ONE.x + 18} y={METER_Y} w={ONE.w - 36} value={s === 0 ? 0.96 : 0} tone="danger" label="load" valueLabel="near full" duration={2.4} delay={0.4} show={s === 0} />

      {/* step 1: writes still go to one primary; full copies stream to every replica */}
      {s === 1 && [0, 1].map((i) => <Travel key={`w1-${i}`} path={down(cx(REPL[0]!))} delay={0.3 + i * 0.45} duration={1} label="write" absorb />)}
      {s === 1 &&
        REPL.slice(1).map((l, i) => (
          <Travel key={`cp-${l.key}`} path={[[cx(REPL[0]!), BUS_Y], [cx(l), BUS_Y]]} delay={1.1 + i * 0.45} duration={0.8 + i * 0.5} label="all rows" absorb />
        ))}
      {REPL.map((l, i) => (
        <Meter key={`m-${l.key}`} x={l.x + 18} y={METER_Y} w={l.w - 36} value={s === 1 ? 1 : 0} tone={l.tone} label="rows" valueLabel="4 of 4" delay={i === 0 ? 0.3 : 1.9 + (i - 1) * 0.45} duration={0.8} show={s === 1} />
      ))}

      {/* step 2: each shard takes only its own share of the writes, in parallel */}
      {s === 2 && <Travel key="w2a" path={down(cx(SH1))} delay={1.8} duration={1.1} label="customer 2" absorb />}
      {s === 2 && <Travel key="w2b" path={down(cx(SH2))} delay={1.8} duration={1.1} label="customer 4" absorb />}
      <Meter x={SH1.x + 18} y={METER_Y} w={SH1.w - 36} value={s === 2 ? 0.75 : 0} tone="info" label="rows held" valueLabel="3 of 4" delay={1} show={s === 2} />
      <Meter x={SH2.x + 18} y={METER_Y} w={SH2.w - 36} value={s === 2 ? 0.25 : 0} tone="success" label="rows held" valueLabel="1 of 4" delay={1.2} show={s === 2} />

      {/* step 3: shard key in the query → one shard; step 4: no key → fan out to all, merge; step 5: one transaction, two shards */}
      {(s === 4 || s === 5) && <Travel key={`q1-${s}`} path={down(cx(SH1))} delay={0.4} duration={1} label={s === 5 ? 'customer 1' : 'amount > 10'} absorb />}
      {s >= 3 && s <= 5 && <Travel key={`q2-${s}`} path={down(cx(SH2))} delay={0.4} duration={1} label={s === 3 ? 'customer_id = 3' : s === 4 ? 'amount > 10' : 'customer 3'} absorb />}
      {s === 3 && <Travel key="r3" path={up(cx(SH2))} delay={2.1} duration={1.2} label="102" tone="success" absorb />}
      {s === 4 && <Travel key="r4a" path={up(cx(SH1))} delay={2.1} duration={1.3} label="101, 104" tone="info" absorb />}
      {s === 4 && <Travel key="r4b" path={up(cx(SH2))} delay={2.6} duration={1.1} label="102" tone="success" absorb />}
      <Box key={`res${s}`} x={RESULT[0]} y={RESULT[1]} w={230} h={40} label={s === 3 ? '102' : '101, 102, 104'} labelSize="sm" mono tone="ink" fill="soft" glow glowTone="warning" delay={s === 3 ? 3.2 : 3.4} show={s === 3 || s === 4} from="scale" />
      <Label x={cx(SH1)} y={BUS_Y} size="sm" tone="muted" show={s === 3} delay={1.3}>
        not asked: no work
      </Label>
      <Meter x={SH1.x + 18} y={METER_Y} w={SH1.w - 36} value={s === 4 ? 1 : 0} tone="info" label="work" valueLabel={s === 4 ? 'searched' : 'none'} delay={1.3} duration={1.2} show={s === 3 || s === 4} />
      <Meter x={SH2.x + 18} y={METER_Y} w={SH2.w - 36} value={s === 3 || s === 4 ? 1 : 0} tone="success" label="work" valueLabel="searched" delay={1.3} duration={1.2} show={s === 3 || s === 4} />

      {/* step 5: the two shards must agree before either commits */}
      <Flow from={[cx(SH1) + ROW_W / 2 + 12, ROW_Y - 8]} to={[cx(SH2) - ROW_W / 2 - 12, ROW_Y - 8]} tone="danger" show={s === 5} delay={1.5} />
      <Flow from={[cx(SH2) - ROW_W / 2 - 12, ROW_Y + 8]} to={[cx(SH1) + ROW_W / 2 + 12, ROW_Y + 8]} tone="danger" show={s === 5} delay={1.5} />
      <Box x={590} y={BUS_Y - 60} w={320} h={46} label="both commit, or neither" labelSize="sm" tone="danger" fill="surface" show={s === 5} delay={1.6} from="scale" />
      <Meter x={SH1.x + 18} y={METER_Y} w={SH1.w - 36} value={s === 5 ? 1 : 0} tone="danger" label="commit waits" valueLabel="slow" delay={1.6} duration={5} show={s === 5} />
      <Meter x={SH2.x + 18} y={METER_Y} w={SH2.w - 36} value={s === 5 ? 1 : 0} tone="danger" label="commit waits" valueLabel="slow" delay={1.6} duration={5} show={s === 5} />

      {/* step 6: the three ideas side by side */}
      {s === 6 && <Compare />}
      <Label x={40} y={668} anchor="start" size="sm" tone="muted" wrap={920} show={s === 6} delay={2.2}>
        often combined: replicate each shard, partition inside it
      </Label>
      <Label x={40} y={700} anchor="start" size="sm" tone="ink" wrap={920} show={s === 6} delay={2.5}>
        shard last: fix queries, scale up, add replicas first
      </Label>
      <Label x={40} y={732} anchor="start" size="sm" tone="info" wrap={920} show={s === 6} delay={2.8}>
        shard key: in most queries, and spreads load evenly
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        one server does all the writing and holds all the data
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 1}>
        replication: full copies; reads spread, writes still hit one primary
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 2}>
        sharding: different rows on different servers, split by a shard key
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 3}>
        the shard key is in the query: one shard answers
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="ink" wrap={940} show={s === 4}>
        no shard key: ask every shard and merge the answers
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 5}>
        cross-shard joins and transactions need coordination
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows split across servers',
  steps: [
    { caption: 'One database server handles every read and every write, and stores every row. At some size it runs out of write capacity or disk.', duration: 8500 },
    { caption: 'Recall **replication**: full copies on several servers. Reads spread over the replicas, but each server still holds **all** rows and every write still goes to the one primary. (And **partitioning** splits a table into pieces on **one** server.)', duration: 11500 },
    { caption: '**Sharding** puts **different rows** on different servers, called **shards**. A column, the **shard key**, decides where each row lives: here customers 1 and 2 on shard 1, customers 3 and 4 on shard 2. Each shard writes and stores only its share.', duration: 12000 },
    { caption: 'A query that includes the shard key, `customer_id = 3`, is routed to the one shard that owns customer 3. Shard 1 does no work at all.', duration: 9000 },
    {
      caption: 'This query filters on `amount`, not on the shard key. Matching rows could be anywhere, so it is sent to **every** shard and the answers are merged. Orders 101, 104 (shard 1) and 102 (shard 2) come back.',
      checkpoint: {
        prompt: 'Orders are sharded by customer_id. Which shards must answer WHERE amount > 10?',
        options: ['Only shard 1', 'Only shard 2', 'Every shard, with the results merged'],
        answer: 2,
        explanation: 'The filter does not mention the shard key, so the app cannot know where matching rows live. It asks all shards and combines the answers.',
      },
      duration: 11500,
    },
    { caption: 'A payment from customer 1 to customer 3 changes rows on **both** shards in one transaction. The two servers must coordinate to commit together, which is slow and complex. Also: a very busy key makes a **hot shard**, and adding a shard means moving rows.', duration: 12000 },
    { caption: 'Interview answer: partitioning splits on one server, replication copies everything, sharding splits rows across servers. They are often combined. **Shard last**, and pick a key that most queries include and that spreads load evenly.', duration: 12000 },
  ],
  Scene,
});
