'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · partitions ink lanes · customer A events accent · customer B events info
 *   consumers muted · an out-of-order failure danger · the keyed fix success
 * The hash results (A -> P1, B -> P2) are illustrative.
 */

const LANE_X = 230;
const LANE_W = 470;
const LANE_Y = [190, 330, 470];
const MSG_X = (i: number) => LANE_X + 90 + i * 100;
const CON_X = 830;

type Msg = { id: string; lane: number; slot: number };
const ONE: Msg[] = [
  { id: 'A1', lane: 1, slot: 0 },
  { id: 'A2', lane: 1, slot: 1 },
  { id: 'A3', lane: 1, slot: 2 },
];
const ROUND_ROBIN: Msg[] = [
  { id: 'A1', lane: 0, slot: 0 },
  { id: 'A2', lane: 1, slot: 0 },
  { id: 'A3', lane: 2, slot: 0 },
  { id: 'B1', lane: 0, slot: 1 },
  { id: 'B2', lane: 1, slot: 1 },
];
const KEYED: Msg[] = [
  { id: 'A1', lane: 1, slot: 0 },
  { id: 'A2', lane: 1, slot: 1 },
  { id: 'A3', lane: 1, slot: 2 },
  { id: 'B1', lane: 2, slot: 0 },
  { id: 'B2', lane: 2, slot: 1 },
];
const WHAT: Record<string, string> = { A1: 'created', A2: 'paid', A3: 'shipped', B1: 'created', B2: 'paid' };
const tone = (id: string): Tone => (id.startsWith('A') ? 'accent' : 'info');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const msgs = s === 0 ? ONE : s <= 2 ? ROUND_ROBIN : s <= 4 ? KEYED : [];
  const lanes = s === 0 ? [1] : s <= 4 ? [0, 1, 2] : [];
  const yOf = (lane: number) => LANE_Y[lane]! + 70;

  return (
    <>
      <SceneTitle sub="order holds inside a partition, not across them">Message ordering</SceneTitle>

      <Box x={110} y={400} w={140} h={70} label="producer" tone="ink" fill="surface" show={s <= 4} />
      <Label x={110} y={470} size="xs" tone="faint" show={s <= 4}>
        orders service
      </Label>

      {lanes.map((l) => (
        <Swimlane key={`lane${l}`} x={LANE_X} y={LANE_Y[l]!} w={LANE_W} h={120} tone="ink" title={s === 0 ? 'one queue' : `partition P${l}`} active={s >= 3 && s <= 4 && l === 1} />
      ))}
      {lanes.map((l) => (
        <Box key={`con${l}`} x={CON_X} y={yOf(l)} w={150} h={64} label={s === 0 ? 'consumer' : `C${l}`} mono tone={s === 2 && l === 1 ? 'danger' : 'muted'} fill="surface" glow={s === 2 && l === 1} glowTone="danger" />
      ))}

      {msgs.map((m, i) => (
        <Box
          key={m.id}
          x={MSG_X(m.slot)}
          y={yOf(m.lane)}
          w={84}
          h={50}
          label={m.id}
          mono
          labelSize="sm"
          tone={tone(m.id)}
          fill="soft"
          delay={(s === 0 || s === 1 || s === 3) ? 0.3 + i * 0.25 : 0}
        />
      ))}
      {(s === 1 || s === 3) &&
        msgs.map((m, i) => <Travel key={`t${s}-${m.id}`} path={[[180, 400], [MSG_X(m.slot), yOf(m.lane)]]} label={m.id} size="xs" tone={tone(m.id)} absorb delay={i * 0.25} duration={0.7} />)}

      <Label x={500} y={690} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.6}>
        A1 created → A2 paid → A3 shipped: one reader, so the order is kept, but only one at a time
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.6}>
        round-robin: each new message goes to the next partition in turn
      </Label>

      {/* the failure: C1 handles A2 before C0 has handled A1 */}
      {s === 2 && <Travel key="a2-run" path={[[MSG_X(0), yOf(1)], [CON_X - 80, yOf(1)]]} label="A2 paid" size="xs" tone="accent" absorb delay={0.3} duration={0.9} />}
      <Label x={CON_X} y={yOf(1) + 56} size="xs" tone="danger" show={s === 2} delay={1.3}>
        no order A1 yet: error
      </Label>
      <Label x={CON_X} y={yOf(0) + 56} size="xs" tone="faint" show={s === 2} delay={0.3}>
        busy, A1 still waiting
      </Label>

      {/* the fix: key by customer id */}
      <Box x={110} y={250} w={190} h={60} label="key = customer" mono labelSize="xs" tone="success" fill="soft" show={s === 3 || s === 4} />
      <Label x={500} y={690} size="sm" tone="success" wrap={880} show={s === 3} delay={1.8}>
        hash(customer) picks the partition: every A event lands in P1, every B event in P2
      </Label>
      {s === 4 &&
        ['A1', 'A2', 'A3'].map((id, i) => (
          <Travel key={`run-${id}`} path={[[MSG_X(i), yOf(1)], [CON_X - 80, yOf(1)]]} label={`${id} ${WHAT[id]}`} size="xs" tone="accent" absorb delay={0.3 + i * 1.1} duration={0.9} />
        ))}
      {s === 4 &&
        ['B1', 'B2'].map((id, i) => (
          <Travel key={`run-${id}`} path={[[MSG_X(i), yOf(2)], [CON_X - 80, yOf(2)]]} label={`${id} ${WHAT[id]}`} size="xs" tone="info" absorb delay={0.6 + i * 1.1} duration={0.9} />
        ))}
      <Label x={500} y={690} size="sm" tone="muted" wrap={880} show={s === 4} delay={3.6}>
        A stays in order; A and B run in parallel, and nobody cares which customer goes first
      </Label>

      <Table
        x={40}
        y={170}
        columns={['choice', 'what you get']}
        colW={[340, 580]}
        rowH={66}
        rows={[
          ['one partition', 'total order, no parallelism'],
          ['many, random', 'parallel, no order at all'],
          ['many, keyed', 'order per key, parallel across keys'],
          ['one very busy key', 'its partition becomes a hot spot'],
        ]}
        highlightRows={{ 2: 'success', 3: 'warning' }}
        show={s >= 5}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        Ask what really needs order: usually one customer, one order or one account, not the whole system.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Order per key',
  steps: [
    { caption: 'Customer A places an order: **created**, then **paid**, then **shipped**. With one queue and one consumer, messages come out in the order they went in. Correct, but only one message is handled at a time.', duration: 11000 },
    { caption: 'To go faster, the topic is split into three **partitions**: separate queues, each with its own consumer working in parallel. The producer spreads messages round-robin, so A1, A2 and A3 land in three different partitions.', duration: 12000 },
    {
      caption: 'C0 is busy, so C1 grabs A2 first: "paid" arrives for an order that was never "created". Each partition keeps its own order, but nothing orders messages **across** partitions.',
      duration: 12000,
      checkpoint: {
        prompt: 'A1, A2 and A3 sit in three different partitions with three consumers. Is A1 guaranteed to be handled before A2?',
        options: ['Yes, it was sent first', 'No, partitions are read independently', 'Only if the queue is fast'],
        answer: 1,
        explanation: 'Each partition is ordered on its own. Three consumers read in parallel, so whichever is free first wins.',
      },
    },
    { caption: 'The fix is a **partition key**. The producer hashes the customer id to pick the partition, so every event for customer A goes to P1 and every event for B goes to P2.', duration: 11000 },
    { caption: 'Inside P1 one consumer reads A1, A2, A3 in order. B runs in parallel in P2. Whether A or B goes first does not matter: they are different customers.', duration: 11000 },
    { caption: 'The trade-off: one partition gives total order but no parallelism; random spreading gives speed but no order; a key gives **order per key**. A very busy key can overload its single partition.', duration: 12000 },
    { caption: 'The interview answer: order is only guaranteed within a partition. Pick a partition key for the thing that needs order, such as the customer id, so its messages share one partition while different keys run in parallel.', duration: 11500 },
  ],
  Scene,
});
