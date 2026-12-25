'use client';
import { Box, Brace, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the partition key and the hash function accent · the sort key and sorted order info
 *   partitions ink · an item travelling warning · an overloaded partition danger
 * Which partition each hash picks is illustrative.
 */

type It = { id: string; pk: string; sk: string; lane: number; from: number };
const ALL: It[] = [
  { id: 'c19a', pk: 'c19', sk: '2026-10-02', lane: 2, from: 0 },
  { id: 'c42a', pk: 'c42', sk: '2026-12-03', lane: 1, from: 1 },
  { id: 'c7a', pk: 'c7', sk: '2026-12-05', lane: 0, from: 2 },
  { id: 'c42b', pk: 'c42', sk: '2026-11-20', lane: 1, from: 3 },
  { id: 'c42c', pk: 'c42', sk: '2026-12-15', lane: 1, from: 4 },
];
const LANE_X = [60, 370, 680];
const LANE_W = 260;
const LANE_Y = 410;
const SLOT_Y = (k: number) => 500 + k * 62;
const HASH: Point = [500, 320];
const IN_Y = 210;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const body = s <= 6;
  const incoming = ALL.find((it) => it.from === s && s >= 1);
  const present = ALL.filter((it) => it.from <= s && (it.from === 0 || s >= it.from));
  const slotOf = (it: It) =>
    present
      .filter((o) => o.lane === it.lane)
      .sort((a, b) => (a.sk < b.sk ? -1 : 1))
      .findIndex((o) => o.id === it.id);
  const laneCx = (l: number) => LANE_X[l]! + LANE_W / 2;
  const hot = s === 6;
  const laneTone = (l: number): Tone => (hot && l === 1 ? 'danger' : 'ink');
  const inRange = (it: It) => s === 5 && it.pk === 'c42' && it.sk >= '2026-12-01';

  return (
    <>
      <SceneTitle sub="hash picks the partition, sort key sets the order">Partition key and sort key</SceneTitle>

      {/* the incoming item */}
      {incoming && (
        <Box key={`in-${incoming.id}`} x={500} y={IN_Y} w={720} h={56} label={`customer_id: ${incoming.pk}   order_date: ${incoming.sk}`} mono labelSize="xs" tone="warning" fill="soft" tag="new item: partition key · sort key" />
      )}
      {s === 0 && (
        <Box x={500} y={IN_Y} w={720} h={60} label="table orders · partition key customer_id · sort key order_date" labelSize="xs" tone="accent" fill="soft" />
      )}
      <Box x={HASH[0]} y={HASH[1]} w={400} h={56} label={incoming ? `hash("${incoming.pk}") → partition ${incoming.lane + 1}` : 'hash(partition key)'} mono labelSize="xs" tone="accent" fill="soft" glow={!!incoming} show={body && s <= 4} delay={incoming ? 0.9 : 0} />

      {/* partitions */}
      {LANE_X.map((x, l) => (
        <Swimlane key={`p${l}`} x={x} y={LANE_Y} w={LANE_W} h={325} title={`partition ${l + 1}`} tone={laneTone(l)} active={(incoming?.lane === l) || (hot && l === 1) || (s === 5 && l === 1)} focusDelay={incoming ? 1.8 : 0} dim={s === 5 && l !== 1} show={body} />
      ))}

      {incoming && (
        <Travel key={`t-${incoming.id}`} path={[[500, IN_Y + 28], [HASH[0], HASH[1]], [laneCx(incoming.lane), LANE_Y + 60]]} label={incoming.pk} size="xs" tone="warning" delay={0.4} duration={1.8} absorb />
      )}

      {present.map((it) => (
        <Box
          key={it.id}
          x={laneCx(it.lane)}
          y={SLOT_Y(slotOf(it))}
          w={236}
          h={50}
          label={`${it.pk} · ${it.sk}`}
          mono
          labelSize="xs"
          tone={inRange(it) ? 'info' : it.pk === 'c42' && s >= 4 && s <= 5 ? 'info' : 'ink'}
          fill={inRange(it) ? 'soft' : 'surface'}
          glow={inRange(it)}
          glowTone="info"
          show={body}
          delay={it.from === s && s >= 1 ? 2.2 : 0}
        />
      ))}

      <Brace x1={LANE_X[1]! + 12} x2={LANE_X[1]! + LANE_W - 12} y={658} label="sorted by date" tone="info" show={s === 4} delay={0.6} />
      <Label x={500} y={IN_Y} size="sm" tone="info" show={s === 5} wrap={760}>
        query: customer c42, order_date from 2026-12-01 to 2026-12-31
      </Label>
      <Label x={500} y={320} size="sm" tone="muted" show={s === 5} delay={0.8} wrap={760}>
        one partition, one contiguous slice: no other items are read
      </Label>

      {/* hot partition */}
      {[0, 1, 2].map((l) => (
        <Meter key={`m${l}`} x={LANE_X[l]! + 20} y={690} w={LANE_W - 40} value={l === 1 ? 1 : 0.08} tone={l === 1 ? 'danger' : 'ink'} label={l === 1 ? 'throttled' : 'idle'} duration={1.6} show={hot} delay={0.6} />
      ))}
      {hot &&
        [0, 1, 2, 3, 4, 5].map((k) => (
          <Travel key={`h${k}`} path={[[200 + k * 120, 300], [laneCx(1), LANE_Y + 10]]} label="c42" size="xs" tone="warning" absorb delay={0.3 + k * 0.35} duration={1.2} />
        ))}
      <Label x={500} y={250} size="sm" tone="danger" show={hot} wrap={800}>
        c42 is a celebrity account: most requests use the same partition key
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Partition key: hashed to choose where the item lives. Sort key: the order inside that partition. Many evenly used partition key values spread the load evenly.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hash to a partition, sort inside it',
  steps: [
    { caption: 'An `orders` table. Its primary key has two parts: the **partition key** `customer_id` and the **sort key** `order_date`. The table is split into **partitions**, slices of storage each served by its own machines.', duration: 13000 },
    { caption: 'A new order for customer `c42` arrives. DynamoDB feeds the partition key into a **hash function**, a formula that turns any value into a scrambled number. The number picks partition 2.', duration: 12000 },
    { caption: 'An order for `c7` hashes to a different number and lands in partition 1. Different partition keys spread across partitions.', duration: 9500 },
    {
      caption: 'A second `c42` order arrives. The same value always hashes to the same number, so it joins the first one in partition 2, and it is placed **before** it, because its date is earlier.',
      duration: 12500,
      checkpoint: {
        prompt: 'A second order for customer c42 (dated 2026-11-20) arrives. Where is it stored?',
        options: ['In a random partition', 'In partition 2, next to the other c42 order', 'In a new partition just for it'],
        answer: 1,
        explanation: 'The hash of "c42" never changes, so every c42 item lands in partition 2, kept in order by the sort key.',
      },
    },
    { caption: 'A third `c42` order lands after the others. All items sharing a partition key sit together, **sorted by the sort key**. With both keys, it is the *pair* that must be unique, so one customer can have many orders.', duration: 12500 },
    { caption: 'That order pays off: "c42\'s orders in December" means go to one partition and read one contiguous slice. No other item is touched.', duration: 10500 },
    { caption: 'The risk: if `c42` is a celebrity and most requests use that one key, partition 2 does all the work and gets **throttled** (requests refused) while the others idle. This is a **hot partition**. Pick partition keys with many values used evenly.', duration: 14000 },
    { caption: 'The interview answer: the partition key is hashed to choose the partition that stores the item; the sort key orders items sharing a partition key, which makes ranges cheap. A good partition key has many values and even traffic.', duration: 12000 },
  ],
  Scene,
});
