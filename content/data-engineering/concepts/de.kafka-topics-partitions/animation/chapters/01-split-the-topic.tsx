'use client';
import { Box, Cells, Label, Meter, NetNode, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · the topic accent · partitions (rows) ink with indices as offsets
 *   events in flight warning · consumers / brokers info · overload and broken order danger
 * The spread of e1..e6 over the partitions is illustrative.
 */

const PX = 110;
const PY = 385;
const RX = 300; // left edge of every partition row
const ROWS = [255, 385, 515];
const PARTS = [
  ['e1', 'e4'],
  ['e2', 'e5'],
  ['e3', 'e6'],
];
const ARRIVAL = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'];
const READ_ORDER = ['e1', 'e2', 'e4', 'e3', 'e6', 'e5'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s === 0;
  const split = s >= 1 && s <= 5;
  const parts = s === 1 ? [[], [], []] : s === 5 ? [PARTS[0]!, [...PARTS[1]!, 'e7', 'e8'], PARTS[2]!] : PARTS;
  const readHl: Record<number, Tone> = s === 4 ? { 2: 'danger', 3: 'danger', 4: 'danger', 5: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="one named stream, several ordered logs">Topics and partitions</SceneTitle>

      <NetNode kind="client" x={PX} y={PY} size={64} label="producer" show={s <= 5} />
      <Box x={545} y={380} w={570} h={420} tone="accent" fill="none" tag="topic: orders" show={s <= 5} />

      {/* step 0: one log on one server */}
      <Cells values={ARRIVAL} x={RX} y={PY - 20} label="one log, one server" show={single} stagger={0.3} />
      <Meter x={RX} y={PY + 80} w={460} value={1} tone="danger" label="that server's load" valueLabel="full" show={single} delay={1.8} duration={1.6} />

      {/* steps 1+: three partitions */}
      {ROWS.map((y, p) => (
        <Cells
          key={`p${p}`}
          values={parts[p]!}
          keys={parts[p]!}
          x={RX}
          y={y}
          label={`partition ${p}`}
          cell={58}
          show={split}
          delay={s === 2 ? 0.9 + p * 0.45 : s === 5 ? 1.2 : 0}
          stagger={s === 2 ? 1.35 : 0.5}
          highlight={s === 5 && p === 1 ? { 2: 'success', 3: 'success' } : {}}
        />
      ))}
      {s === 2 &&
        ARRIVAL.map((e, i) => {
          const p = i % 3;
          const slot = Math.floor(i / 3);
          return (
            <Travel key={`in-${e}`} path={[[PX + 38, PY], [RX - 40, ROWS[p]!], [cellX(RX, slot, 58), ROWS[p]!]]} label={e} size="xs" tone="warning" absorb delay={0.3 + i * 0.45} duration={0.8} />
          );
        })}
      <Label x={RX + 190} y={ROWS[0]!} size="xs" tone="muted" anchor="start" wrap={300} show={s === 2} delay={3}>
        each row counts its own offsets from 0
      </Label>

      {/* step 3: parallel brokers and consumers */}
      {ROWS.map((y, p) => (
        <Label key={`b${p}`} x={790} y={y} size="xs" tone="info" anchor="end" show={s === 3} delay={0.3 + p * 0.2}>
          {`on broker ${p + 1}`}
        </Label>
      ))}
      {ROWS.map((y, p) => (
        <NetNode key={`c${p}`} kind="server" x={905} y={y} size={50} label={`reader ${p + 1}`} tone="info" show={s === 3} delay={0.6 + p * 0.2} />
      ))}
      {s === 3 &&
        ROWS.map((y, p) => (
          <Travel key={`out-${p}`} path={[[cellX(RX, 1, 58), y], [870, y]]} label={PARTS[p]![1]!} size="xs" tone="warning" absorb delay={1.2} duration={1} />
        ))}

      {/* step 4: one reader of all partitions */}
      <Cells values={READ_ORDER} keys={READ_ORDER.map((e) => `r-${e}`)} x={RX} y={680} cell={56} indices={false} label="one reader sees" show={s === 4} stagger={0.35} delay={0.4} highlight={readHl} />
      <Label x={760} y={680} size="xs" tone="danger" show={s === 4} delay={2.8}>
        not 1..6
      </Label>

      {/* step 5: same key, same partition */}
      <Label x={RX + 270} y={ROWS[1]!} size="xs" tone="success" anchor="start" wrap={220} show={s === 5} delay={2}>
        e7 = order 42 paid, e8 = order 42 shipped: same key
      </Label>

      <Label x={500} y={360} size="md" wrap={840} show={s === 6} delay={0.2}>
        A topic is split into partitions: ordered logs with their own offsets, spread over brokers and read in parallel. Order holds only within a partition.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split the topic',
  steps: [
    { caption: 'A **topic** is a named stream, here `orders`. If it were one log on one server, every write and read would go through that one machine, and it would run out of room to grow.', duration: 10000 },
    { caption: 'So the topic is split into **partitions**. Each partition is its own append-only log. This topic has three.', duration: 7500 },
    { caption: 'Events e1 to e6 arrive and each is appended to one partition (here spread evenly, for illustration). Each partition numbers its events from 0 by itself, so an offset means something only together with its partition.', duration: 12000 },
    { caption: 'Now the work spreads out. The partitions can live on different servers, called **brokers**, and three readers can each read one partition at the same time.', duration: 10000 },
    {
      caption: 'One reader reads all three partitions. It sees e1, e2, e4, e3, e6, e5. Each partition is in order (e1 before e4, e2 before e5), but the topic as a whole is not. **Order is guaranteed only within a partition.**',
      duration: 13000,
      checkpoint: {
        prompt: 'e1 to e6 were written in that order, spread over three partitions. One reader reads all partitions. Will it see e1, e2, e3, e4, e5, e6?',
        options: ['Yes, Kafka keeps the topic in order', 'Not guaranteed: only each partition is in order', 'Yes, if there is only one reader'],
        answer: 1,
        explanation: 'Kafka orders events inside a partition only. Events from different partitions can be read in any interleaving.',
      },
    },
    { caption: 'When events about one thing must stay in order, send them to the same partition. e7 "order 42 paid" and e8 "order 42 shipped" share the **key** 42, so both land in partition 1, and paid is always read first.', duration: 12000 },
    { caption: 'The interview answer: a topic is a named stream split into partitions. Each partition is an ordered log with its own offsets, so load spreads over brokers and consumers read in parallel. Order holds only within a partition.', duration: 11000 },
  ],
  Scene,
});
