'use client';
import { CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   queue / message accent · worker A info · worker B warning
 *   card charge success · duplicate charge danger · skipped repeat success
 * Seconds and the 30 s visibility timeout are illustrative.
 */

const CODE = `try:
    table.put_item(Item={"pk": "order-42"},
        ConditionExpression="attribute_not_exists(pk)")
except client.exceptions.ConditionalCheckFailedException:
    return  # seen before: skip the repeat
charge_card(order_42)`;

function lanes(fixed: boolean): Lane[] {
  return [
    {
      id: 'q',
      label: 'queue',
      segments: [
        { start: 0, end: 3, tone: 'accent', label: 'm1' },
        { start: 3, end: 33, ghost: true, tone: 'accent', label: 'hidden 30 s' },
        { start: 33, end: 36, tone: 'accent', label: 'm1' },
        { start: 36, end: 52, ghost: true, tone: 'accent', label: 'hidden' },
      ],
    },
    {
      id: 'a',
      label: 'worker A',
      segments: [
        { start: 3, end: 21, tone: 'info', label: 'charge 42' },
        { start: 21, end: 26, tone: 'danger', label: 'crash' },
      ],
    },
    {
      id: 'b',
      label: 'worker B',
      segments: fixed ? [{ start: 36, end: 47, tone: 'success', label: 'seen: skip' }] : [{ start: 36, end: 50, tone: 'warning', label: 'charge 42' }],
    },
    {
      id: 'c',
      label: 'card',
      segments: fixed ? [{ start: 14, end: 20, tone: 'success', label: '$' }] : [
        { start: 14, end: 20, tone: 'success', label: '$' },
        { start: 44, end: 50, tone: 'danger', label: '$' },
      ],
    },
  ];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tl = s <= 4;
  const until = c.pick({ 0: 12, 1: 32, 2: 52 });
  const fixed = s === 4;

  return (
    <>
      <SceneTitle sub={s <= 3 ? 'SQS standard queue, one payment message' : s === 4 ? 'the idempotent consumer' : 'what each service promises'}>Delivery semantics</SceneTitle>

      <Timeline lanes={lanes(fixed)} x={40} y={170} w={920} laneH={64} domain={[0, 54]} until={tl ? until : 0} ticks={[0, 10, 20, 30, 40, 50]} tickFormat={(v) => `${v}s`} show={tl} />

      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        Worker A receives m1 ("charge order 42"); the queue hides it for the visibility timeout.
      </Label>
      <Label x={500} y={510} size="sm" tone="danger" wrap={860} show={s === 1} delay={1.2}>
        The card is charged, then worker A crashes before deleting m1.
      </Label>
      <Label x={500} y={510} size="md" weight={650} tone="danger" wrap={860} show={s === 2} delay={1.6}>
        m1 reappears, worker B charges again: two charges
      </Label>
      <Label x={500} y={510} size="sm" tone="muted" wrap={880} show={s === 3}>
        Also: Lambda retrying a whole batch, a producer resending after a timeout, a stream consumer re-reading from its last checkpoint.
      </Label>

      <CodeBlock x={40} y={470} w={920} code={CODE} lineH={36} size="xs" highlight={[3, 5]} show={s === 4} delay={0.4} />

      {/* steps 5-7: guarantees compared */}
      <Table
        x={40}
        y={180}
        columns={['', 'repeats?', 'order', 'dedupe help']}
        colW={[270, 140, 250, 260]}
        rowH={66}
        rows={[
          ['SQS standard', 'yes', 'best effort', 'none'],
          ['SQS FIFO', 'yes', 'per group', 'resends, 5 min'],
          ['Kinesis', 'yes', 'per shard', 'none'],
          ['SNS / EventBridge', 'yes', 'none', 'none'],
        ]}
        highlightRows={c.pick<Record<number, 'accent' | 'danger'>>({ 5: { 1: 'accent' }, 6: { 2: 'accent' }, 7: { 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger' } })}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.6}>
        FIFO drops repeated sends with the same deduplication ID, but a crash before delete still repeats the work.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 6} delay={0.6}>
        Order is per key: one customer's messages stay in order, different customers run in parallel. Never global.
      </Label>
      <Label x={500} y={560} size="md" weight={650} tone="success" wrap={880} show={s === 7} delay={0.4}>
        every row says yes: make every consumer idempotent
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Twice is normal',
  steps: [
    { caption: 'A payment message, m1 "charge order 42", sits in an SQS **standard** queue. Worker A receives it, and the queue **hides** m1 for the **visibility timeout**, 30 seconds here.', duration: 10500 },
    { caption: 'Worker A charges the card. Then it crashes, before it can **delete** m1 from the queue. The hidden timer keeps running.', duration: 9000 },
    {
      caption: 'The timeout ends and m1 becomes **visible again**. Worker B receives it and charges the card a **second** time. Nothing was lost, but the work happened twice.',
      duration: 11000,
      checkpoint: {
        prompt: 'Worker A charged the card but crashed before deleting m1. What happens when the visibility timeout ends?',
        options: ['m1 is gone, the work is done', 'm1 reappears and another worker charges again', 'SQS knows A finished and drops m1'],
        answer: 1,
        explanation: 'SQS only knows a message is done when it is deleted. Until then it reappears after the timeout, so the charge can repeat.',
      },
    },
    { caption: 'This is **at-least-once delivery**: every AWS queue, topic and stream can hand you a message more than once. Lambda batch retries, producer resends and stream re-reads cause repeats too.', duration: 11000 },
    {
      caption: 'The fix is an **idempotent consumer**: doing it twice has the same effect as once. Record `order-42` with a **conditional write** first; worker B\'s write fails, so it skips the charge. Also pass the key to the payment API.',
      duration: 13500,
      notes: 'If the charge fails after the record is written, the handler must delete the record (or write it in the same transaction as the effect) so the retry can run; the payment provider idempotency key covers the crash-between-steps case.',
    },
    { caption: '**SQS FIFO** (first in, first out) keeps strict order **within a message group** and drops repeated **sends** with the same deduplication ID for five minutes. A consumer crash before delete still repeats the work.', duration: 12000 },
    { caption: '**Kinesis** keeps order **within a shard**. Ordering is always per key, never global: that is what lets these services process different keys in parallel.', duration: 9500 },
    { caption: 'The interview answer: AWS messaging is at-least-once, so duplicates are normal. FIFO groups and Kinesis shards order per key only. Make consumers **idempotent**: dedupe on a business key with a conditional write.', duration: 12000 },
  ],
  Scene,
});
