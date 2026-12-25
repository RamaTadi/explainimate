'use client';
import { Box, Cells, Label, Meter, NetNode, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer info · hash box ink · shards ink cells · user A's records accent
 *   record in flight warning · billing consumer success · analytics consumer info · hot shard danger
 */

const PROD: Point = [90, 410];
const HASH: Point = [240, 410];
const CX0 = 400;
const CELL = 70;
const S1 = 280;
const S2 = 540;

const SHARD1 = ['A1', 'C1', 'A2', 'A3'];
const SHARD2 = ['B1', 'B2'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const log = s <= 4;
  const n1 = c.pick({ 0: 1, 1: 4 });
  const n2 = c.pick({ 0: 0, 1: 2 });
  const s1 = SHARD1.slice(0, n1);
  const s2 = SHARD2.slice(0, n2);
  const aHi: Record<number, Tone> = s >= 1 ? { 0: 'accent', 2: 'accent', 3: 'accent' } : {};
  const billingAt = c.pick({ 2: 3 });
  const analyticsAt = c.pick({ 3: 1, 4: 0 });
  const x = (i: number) => cellX(CX0, i, CELL, 6);

  return (
    <>
      <SceneTitle sub="an ordered log in shards; readers keep their own place">Kinesis Data Streams</SceneTitle>

      <NetNode kind="client" x={PROD[0]} y={PROD[1]} size={76} label="producer" tone="info" show={log} />
      <Box x={HASH[0]} y={HASH[1]} w={160} h={70} label="hash(key)" labelSize="sm" mono tone="ink" show={log} />
      <Label x={CX0 - 20} y={S1 - 70} size="sm" anchor="start" tone="muted" show={log}>shard 1</Label>
      <Label x={CX0 - 20} y={S2 - 70} size="sm" anchor="start" tone="muted" show={log}>shard 2</Label>
      <Cells values={[...s1, '', '']} keys={[...s1, 'e1', 'e2']} x={CX0} y={S1} cell={CELL} indices={false} highlight={aHi} dim={[s1.length, s1.length + 1]} show={log} />
      <Cells values={[...s2, '', '']} keys={[...s2, 'f1', 'f2']} x={CX0} y={S2} cell={CELL} indices={false} dim={[s2.length, s2.length + 1]} show={log} />

      {/* step 0: one record, hashed to its shard */}
      {s === 0 && <Travel key="a1" path={[[PROD[0] + 40, PROD[1]], [HASH[0] - 80, HASH[1]]]} label="key A" size="xs" tone="warning" absorb delay={0.3} duration={0.8} />}
      {s === 0 && <Travel key="a1b" path={[[HASH[0] + 80, HASH[1]], [HASH[0] + 110, S1], [x(0), S1]]} label="A1" size="xs" tone="warning" absorb delay={1.3} duration={0.9} />}

      {/* step 1: more records append */}
      {s === 1 &&
        ['B1', 'C1', 'A2', 'B2', 'A3'].map((r, i) => (
          <Travel key={`p${r}`} path={[[HASH[0] + 80, HASH[1]], [HASH[0] + 110, r[0] === 'B' ? S2 : S1], [x(r[0] === 'B' ? (r === 'B1' ? 0 : 1) : SHARD1.indexOf(r)), r[0] === 'B' ? S2 : S1]]} label={r} size="xs" tone="warning" absorb delay={0.3 + i * 0.6} duration={0.9} />
        ))}
      <Label x={x(0) - 35} y={S1 + 62} size="sm" tone="accent" anchor="start" show={s === 1} delay={3.6}>
        A1, A2, A3 in order
      </Label>

      {/* steps 2-4: consumer positions on shard 1 */}
      <Pointer label="billing" dir="down" tone="success" x={x(billingAt)} y={S1 - 42} length={34} show={s >= 2 && log} />
      <Pointer label="analytics" dir="up" tone="info" x={x(analyticsAt)} y={S1 + 42} length={34} show={s >= 3 && log} />
      <Label x={600} y={660} size="sm" tone="muted" wrap={760} show={s === 2} delay={0.8}>
        billing has read 3 records; all of them are still there
      </Label>
      <Label x={600} y={660} size="sm" tone="info" wrap={760} show={s === 3} delay={0.6}>
        analytics reads the same records at its own pace
      </Label>
      <Label x={600} y={660} size="sm" tone="info" wrap={760} show={s === 4} delay={0.8}>
        rewind and replay: records are kept for the retention period
      </Label>

      <Table
        x={60}
        y={190}
        columns={['SQS queue', 'Kinesis stream']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['deleted after processing', 'kept for the retention time'],
          ['each message to 1 consumer', 'every consumer reads all'],
          ['no replay', 'rewind and replay'],
          ['Standard: no order', 'ordered per shard (key)'],
        ]}
        show={s === 5}
      />

      <Meter x={200} y={300} w={600} value={0.95} tone="danger" label="shard 1 (popular key A)" valueLabel="hot" duration={1.4} show={s === 6} />
      <Meter x={200} y={420} w={600} value={0.25} tone="success" label="shard 2" valueLabel="ok" duration={1.4} delay={0.3} show={s === 6} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.6}>
        each shard has a fixed write capacity: add shards, and pick keys that spread evenly
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Kinesis is a replayable log split into shards. The partition key picks the shard, so order is kept per key. Reading does not delete: every consumer tracks its own position and can replay.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shards and positions',
  steps: [
    { caption: 'A **Kinesis data stream** is an ordered log split into **shards**, parallel lanes. A producer sends a record with a **partition key**, here user A. Kinesis hashes the key to pick the shard: A goes to shard 1.', duration: 13000 },
    { caption: 'More records arrive. The same key always hashes to the same shard, so user A\'s records sit in shard 1 in the order they were sent. Across different shards there is no shared order.', duration: 11500 },
    { caption: 'The billing service reads shard 1. Unlike a queue, **reading deletes nothing**: billing just remembers its **position**, how far it has read.', duration: 10000 },
    { caption: 'Analytics reads the very same records, with its own position, at its own speed. Neither consumer affects the other.', duration: 9000 },
    {
      caption: 'Analytics had a bug. It **rewinds** its position and **replays** the records. They are kept for the **retention period**: 24 hours by default, extendable up to a year.',
      duration: 11500,
      checkpoint: {
        prompt: 'Analytics already read these records, and billing read them too. Can analytics process them again after fixing a bug?',
        options: ['No, reading removed them', 'Yes, it rewinds its own position and replays them', 'Only if billing has not read them yet'],
        answer: 1,
        explanation: 'Records stay for the retention period no matter who has read them; each consumer only moves its own position.',
      },
    },
    { caption: 'Kinesis vs SQS: SQS gives each message to one consumer and deletes it after processing. Kinesis keeps records, lets every consumer read all of them in order per shard, and allows replay.', duration: 11500 },
    { caption: 'Each shard accepts a fixed amount of writes per second, so you add shards for more throughput. A very popular key still lands on one shard and makes it **hot**, so choose keys that spread evenly.', duration: 12000 },
    { caption: 'The interview answer: Kinesis Data Streams is a replayable log split into shards; the partition key picks the shard and keeps per-key order. Consumers track their own positions, so many can read and replay the same data.', duration: 12000 },
  ],
  Scene,
});
