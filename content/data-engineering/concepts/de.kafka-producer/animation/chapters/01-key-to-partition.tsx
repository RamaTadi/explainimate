'use client';
import { Arrow, Box, Cells, Label, Meter, NetNode, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · the hash step accent · ann's events success · other events in flight warning
 *   keyless events muted · overload and broken mapping danger
 * Partition numbers come from zlib.crc32(key) % n (see explanation.md); Kafka's clients use another hash.
 */

const PRX = 100;
const PRY = 400;
const H = { x: 355, y: 400, w: 240, h: 100 };
const RX = 610;
const R3 = [250, 400, 550];
const R4 = [195, 325, 455, 585];
const SENT = [
  { id: 'a1', p: 0 },
  { id: 'b1', p: 2 },
  { id: 'a2', p: 0 },
  { id: 'c1', p: 1 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s === 6 ? R4 : R3;
  const parts = c.pick<string[][]>({
    0: [[], [], []],
    1: [['a1'], [], []],
    2: [['a1', 'a2'], ['c1'], ['b1']],
    3: [['a1', 'a2', 'a3'], ['c1'], ['b1']],
    4: [['a1', 'a2', 'a3', 'n1'], ['c1', 'n2'], ['b1', 'n3']],
    6: [['a1', 'a2', 'a3'], ['c1'], ['b1'], ['a4']],
  });
  const tone = (v: string): Tone | undefined => (v.startsWith('a') && s >= 3 && s !== 4 ? (v === 'a4' ? 'danger' : 'success') : v.startsWith('n') ? 'muted' : undefined);
  const cell = s === 6 ? 56 : 64;
  const into = (p: number, slot: number): [number, number] => [cellX(RX, slot, cell), rows[p]!];
  const route = (p: number, slot: number) => [[PRX + 40, PRY], [H.x - H.w / 2, H.y], [H.x + H.w / 2, H.y], [RX - 30, rows[p]!], into(p, slot)] as [number, number][];
  const mod = s === 6 ? 4 : 3;
  const cellsOn = s <= 6 && s !== 5;

  return (
    <>
      <SceneTitle sub="same key, same partition, same order">Producers, keys and partitions</SceneTitle>

      <NetNode kind="client" x={PRX} y={PRY} size={64} label="producer" show={s <= 6} />
      <Box x={H.x} y={H.y} w={H.w} h={H.h} label={s === 4 ? 'no key: spread' : `hash(key) % ${mod}`} mono labelSize="sm" tone="accent" fill="soft" glow={s === 1 || s === 6} show={s <= 6} />

      {/* step 0: what an event looks like */}
      <Box x={H.x} y={235} w={410} h={70} label={'key "ann"  value {amount: 30}'} mono labelSize="xs" tone="warning" fill="soft" show={s === 0} delay={0.4} />
      <Label x={H.x} y={180} size="xs" tone="muted" show={s === 0} delay={0.4}>
        an event
      </Label>

      {/* step 1: hashing ann */}
      <Label x={H.x} y={500} size="sm" tone="accent" mono show={s === 1} delay={0.8}>
        {'crc32("ann") = 3877663347'}
      </Label>
      <Label x={H.x} y={545} size="sm" tone="accent" mono show={s === 1} delay={1.6}>
        3877663347 % 3 = 0
      </Label>
      <Label x={H.x} y={500} size="sm" tone="danger" mono show={s === 6} delay={0.6}>
        3877663347 % 4 = 3
      </Label>

      {/* partitions */}
      {rows.map((y, p) => (
        <Cells
          key={`p${p}`}
          values={parts[p] ?? []}
          keys={parts[p] ?? []}
          x={RX}
          y={y}
          cell={cell}
          label={`partition ${p}`}
          highlight={Object.fromEntries((parts[p] ?? []).flatMap((v, i) => (tone(v) ? [[i, tone(v)!]] : [])))}
          show={cellsOn}
          delay={s === 1 ? 2.6 : s === 2 ? 1.4 : s === 3 ? 1.4 : s === 4 ? 1.4 : s === 6 ? 1.6 : 0}
          stagger={s === 2 ? 0.8 : 0.05}
        />
      ))}

      {/* events in flight */}
      {s === 1 && <Travel key="t-a1" path={route(0, 0)} label="ann" size="xs" tone="success" absorb delay={0.4} duration={2.4} />}
      {s === 2 &&
        SENT.slice(1).map((e, i) => (
          <Travel key={`t-${e.id}`} path={route(e.p, parts[e.p]!.indexOf(e.id))} label={{ b: 'ben', a: 'ann', c: 'cat' }[e.id[0] as 'a' | 'b' | 'c']} size="xs" tone={e.id[0] === 'a' ? 'success' : 'warning'} absorb delay={0.2 + i * 0.8} duration={1.4} />
        ))}
      {s === 3 && <Travel key="t-a3" path={route(0, 2)} label="ann" size="xs" tone="success" absorb delay={0.2} duration={1.4} />}
      <Label x={H.x} y={500} size="sm" tone="success" show={s === 3} delay={1.6}>
        a1, a2, a3 in order
      </Label>
      {s === 4 &&
        [0, 1, 2].map((p) => (
          <Travel key={`t-n${p}`} path={route(p, parts[p]!.length - 1)} label="no key" size="xs" tone="muted" absorb delay={0.2 + p * 0.5} duration={1.3} />
        ))}
      <Label x={H.x} y={500} size="sm" tone="muted" wrap={300} show={s === 4} delay={1.8}>
        balanced, but no order between them
      </Label>

      {/* step 5: a hot key */}
      {R3.map((y, p) => (
        <Meter key={`m${p}`} x={RX} y={y} w={320} value={p === 0 ? 1 : 0.15} tone={p === 0 ? 'danger' : 'success'} label={`partition ${p}`} valueLabel={p === 0 ? 'overloaded' : 'idle'} show={s === 5} delay={0.3 + p * 0.2} duration={p === 0 ? 1.6 : 0.5} />
      ))}
      <Label x={H.x} y={510} size="sm" tone="danger" wrap={330} show={s === 5} delay={1.4}>
        one huge customer: every event to one partition
      </Label>

      {/* step 6: 3 -> 4 partitions */}
      {s === 6 && <Travel key="t-a4" path={route(3, 0)} label="ann" size="xs" tone="danger" absorb delay={0.6} duration={1.4} />}
      <Label x={H.x} y={580} size="xs" tone="danger" wrap={330} show={s === 6} delay={2}>
        ann's new events now go to another partition than her old ones
      </Label>

      <Arrow from={[PRX + 40, PRY]} to={[H.x - H.w / 2 - 4, H.y]} tone="muted" show={s <= 6} />
      <Label x={500} y={360} size="md" wrap={840} show={s === 7} delay={0.2}>
        partition = hash(key) % count. Same key, same partition, same order. No key: spread out. Beware hot keys and changing the count.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Key to partition',
  steps: [
    { caption: 'A **producer** is a program that writes events to a topic. Each event has a **value**, the data, and optionally a **key**: a label for what it is about, such as the customer "ann". The topic has 3 partitions. Which one gets the event?', duration: 12000 },
    { caption: 'With a key, the producer **hashes** it: a hash function turns text into a number, always the same number for the same text. The remainder after dividing by 3 picks the partition. For "ann" that is 0.', duration: 12500 },
    { caption: 'More events: ben goes to 2, ann again to 0, cat to 1. The rule depends only on the key, so the same key always picks the same partition.', duration: 10000 },
    {
      caption: 'Ann\'s third event lands in partition 0 as well. Kafka keeps order inside a partition, so a1, a2, a3 are read in exactly the order they were written. Key by whatever needs its order kept.',
      duration: 12000,
      checkpoint: {
        prompt: 'Ann\'s first two events went to partition 0. The topic still has 3 partitions. Where does her third event go?',
        options: ['Partition 0, same key same partition', 'The least busy partition', 'The next partition in turn'],
        answer: 0,
        explanation: 'hash("ann") % 3 is 0 every time, so all of ann\'s events share partition 0 and stay in order.',
      },
    },
    { caption: 'Events with **no key** are spread across the partitions in turn, usually a batch at a time. The load stays even, but there is no order between them.', duration: 9500 },
    { caption: 'Trap one: a **hot key**. If ann is one huge customer, all her events hit partition 0. That partition, and the one consumer reading it, is overloaded while the others sit idle.', duration: 11000 },
    { caption: 'Trap two: changing the partition count. With 4 partitions the formula divides by 4, and ann now maps to partition 3. Her new events land away from her old ones, so their order is no longer guaranteed.', duration: 12000 },
    { caption: 'The interview answer: with a key, partition = hash(key) mod the partition count, so the same key always lands in the same partition and stays in order. Without a key, events are spread out. Watch for hot keys and partition-count changes.', duration: 12000 },
  ],
  Scene,
});
