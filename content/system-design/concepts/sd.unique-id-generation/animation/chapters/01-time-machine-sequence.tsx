'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   servers info · IDs ink · duplicates danger · the time part accent
 *   the machine part info · the sequence part success · a new ID in flight warning
 * Millisecond values are illustrative (time since a chosen start date); every ID
 * is computed as (ms << 22) | (machine << 12) | seq.
 */

const SX = [200, 500, 800];
const SY = 220;
const MACHINE = [3, 7, 9];
const COL_Y = [370, 428, 486];

/** step → [server index, ms, machine, seq, id] */
const MAKE: Record<number, [number, number, number, number, string]> = {
  4: [1, 1000000, 7, 0, '4194304028672'],
  5: [2, 1000000, 9, 0, '4194304036864'],
  6: [1, 1000000, 7, 1, '4194304028673'],
  7: [2, 1000001, 9, 0, '4194308231168'],
};
const UUIDS = ['ce148990-7a54-…', '53724750-9d9f-…', '13d82fd2-3fa8-…'];

/** Segments of the Snowflake bar: [label, centre x, width, tone]. */
const SEG: [string, number, number, Tone][] = [
  ['time (ms)', 347, 574, 'accent'],
  ['machine', 704, 140, 'info'],
  ['sequence', 858, 168, 'success'],
];
const BAR_Y = 425;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const autoInc = s <= 1;
  const snow = s >= 3 && s <= 7;
  const make = MAKE[s];
  const rows = [4, 5, 6, 7].filter((k) => k <= s).map((k) => [String(MAKE[k]![2]), String(MAKE[k]![1]), String(MAKE[k]![3]), MAKE[k]![4]]);

  return (
    <>
      <SceneTitle sub="unique across servers without asking each other">Unique ID generation</SceneTitle>

      {SX.map((x, i) => (
        <NetNode key={`srv-${i}`} kind="server" x={x} y={SY} size={80} tone="info" label={`shard ${i + 1}`} sub={snow ? `machine ${MACHINE[i]}` : s === 2 ? 'random UUIDs' : 'auto-increment'} glow={!!make && make[0] === i} show={s <= 7} />
      ))}

      {/* steps 0-1: auto-increment per server, then merged */}
      {SX.flatMap((x, i) =>
        [1, 2, 3].map((n, j) => {
          const merged = s === 1;
          const pos = j * 3 + i;
          return (
            <Box
              key={`id-${i}-${n}`}
              x={merged ? 110 + pos * 98 : x}
              y={merged ? 560 : COL_Y[j]!}
              w={84}
              h={48}
              label={String(n)}
              mono
              labelSize="sm"
              tone={merged && n === 1 ? 'danger' : 'ink'}
              fill="surface"
              glow={merged && n === 1}
              glowTone="danger"
              show={autoInc}
              delay={s === 0 ? 0.4 + j * 0.35 : 0.2 + pos * 0.05}
            />
          );
        }),
      )}
      <Label x={60} y={505} anchor="start" size="sm" tone="muted" show={s === 1} delay={0.6}>
        all orders, merged:
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" show={s === 1} delay={1.4}>
        three different orders all called 1
      </Label>

      {/* step 2: UUIDs */}
      {SX.map((x, i) => (
        <Box key={`u-${i}`} x={x} y={400} w={270} h={52} label={UUIDS[i]} mono labelSize="sm" tone="ink" fill="surface" show={s === 2} delay={0.3 + i * 0.25} from="scale" />
      ))}
      <Label x={500} y={520} size="sm" tone="success" show={s === 2} delay={1.2}>
        unique with no coordination
      </Label>
      <Label x={500} y={570} size="sm" tone="danger" show={s === 2} delay={1.6}>
        but 128 bits long, and random: not sorted by time
      </Label>

      {/* steps 3-7: the Snowflake layout */}
      {SEG.map(([name, x, w, tone], i) => (
        <g key={name}>
          <Label x={x} y={BAR_Y - 55} size="sm" tone={tone} show={snow} delay={0.2 + i * 0.3}>
            {name}
          </Label>
          <Box key={`seg-${i}-${make ? make[i + 1] : '-'}`} x={x} y={BAR_Y} w={w - 8} h={62} label={make ? String(make[i + 1]) : ''} mono labelSize="md" tone={tone} fill="soft" glow={!!make && ((s === 5 && i === 1) || (s === 6 && i === 2) || (s === 7 && i === 0))} glowTone={tone} show={snow} delay={s === 3 ? 0.2 + i * 0.3 : 1.1} from={make ? 'scale' : 'fade'} />
        </g>
      ))}
      <Label x={60} y={BAR_Y + 52} anchor="start" size="xs" tone="faint" show={s === 3} delay={1.2}>
        high bits
      </Label>
      <Label x={940} y={BAR_Y + 52} anchor="end" size="xs" tone="faint" show={s === 3} delay={1.2}>
        low bits
      </Label>
      <Label x={500} y={570} size="sm" wrap={820} show={s === 3} delay={1.4}>
        one 64-bit integer, built from three parts side by side
      </Label>
      {make && <Travel key={`t-${s}`} path={[[SX[make[0]]!, SY + 80], [SX[make[0]]!, BAR_Y - 34]]} label="new ID" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      <Table x={135} y={512} columns={['machine', 'ms', 'seq', 'id']} colW={[140, 170, 100, 320]} rowH={44} rows={rows} rowKeys={rows.map((r) => r[3]!)} highlightRows={make ? { [rows.length - 1]: 'warning' } : {}} show={s >= 4 && s <= 7} delay={1.4} />

      <Table
        x={60}
        y={170}
        columns={['approach', 'unique?', 'sorted by time?']}
        colW={[300, 300, 280]}
        rowH={62}
        rows={[
          ['auto-increment', 'one server only', 'yes'],
          ['UUID', 'yes, random', 'no'],
          ['Snowflake-style', 'yes', 'roughly'],
        ]}
        highlightRows={{ 0: 'danger', 2: 'success' }}
        show={s === 8}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 8} delay={0.6}>
        Snowflake needs unique machine numbers and clocks that never jump backwards.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 9} delay={0.2}>
        Per-server auto-increment collides. UUIDs are unique but long and unordered. A Snowflake ID packs time, machine and a per-millisecond sequence into 64 bits: unique without coordination, roughly time-sorted.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Time, machine, sequence',
  steps: [
    { caption: 'Orders are now created on three shards. Each uses **auto-increment**: the database keeps a counter and hands out 1, 2, 3.', duration: 8500 },
    { caption: 'Put the orders side by side and the IDs repeat. Three different orders are all called 1, so looking an order up by ID returns the wrong one. Each counter only knows its own server.', duration: 11000 },
    { caption: 'One fix is a **UUID** (universally unique identifier): a 128-bit random value each server makes on its own. Collisions are practically impossible, but it is long and in random order.', duration: 11000 },
    { caption: 'A **Snowflake-style ID** packs three parts into one 64-bit integer: the time in milliseconds in the high bits, the machine\'s own number in the middle, and a sequence in the low bits.', duration: 11500 },
    { caption: 'Machine 7 makes an ID at millisecond 1,000,000 with sequence 0. Shifting the parts into place gives 4194304028672.', duration: 9000 },
    {
      caption: 'Machine 9 makes one in the **same** millisecond. Only the machine part differs, and that is enough: a different number, with no message between the servers.',
      duration: 10500,
      checkpoint: {
        prompt: 'Machines 7 and 9 both create an ID in the exact same millisecond. Can the two IDs be equal?',
        options: ['Yes, the time part is the same', 'No, the machine part differs', 'Only if both sequences are 0'],
        answer: 1,
        explanation: 'Each server has its own machine number, so IDs from different servers always differ in the middle bits, even in the same millisecond.',
      },
    },
    { caption: 'Machine 7 needs a second ID in that same millisecond. The **sequence** counts up to 1, so the ID differs in the low bits.', duration: 9000 },
    { caption: 'A millisecond later the time part grows, and because time sits in the high bits the new ID is bigger than every earlier one. Snowflake IDs are **roughly sorted by creation time**.', duration: 11000 },
    { caption: 'Side by side: auto-increment works only on one server; UUIDs are unique but unordered; Snowflake IDs are unique and roughly time-sorted, as long as machine numbers are unique and clocks never jump back.', duration: 12500 },
    { caption: 'The interview answer: per-server auto-increment collides. UUIDs need no coordination but are long and unordered. A Snowflake ID packs time, machine and sequence into 64 bits: unique without coordination and roughly time-sorted.', duration: 12000 },
  ],
  Scene,
});
