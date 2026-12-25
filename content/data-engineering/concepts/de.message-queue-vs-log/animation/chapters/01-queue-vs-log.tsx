'use client';
import { Cells, Label, NetNode, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   queue lane info · log lane accent · messages in flight warning
 *   consumers ink · a deleted / missing message danger · kept / replayed success
 */

const Q = { y: 130, h: 270, row: 290 };
const L = { y: 420, h: 300, row: 585 };
const CX = 330; // left edge of both message rows
const PROD_X = 140;
const MSGS = ['m1', 'm2', 'm3', 'm4'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 6;
  const qVals = s === 0 ? MSGS : s === 1 ? MSGS.slice(1) : MSGS.slice(3);
  const logVals = s >= 5 ? [...MSGS, 'm5'] : MSGS;
  const billing = c.pick<number | undefined>({ 0: undefined, 4: 2, 5: 4, 6: 0 });
  const analytics = c.pick<number | undefined>({ 0: undefined, 5: 1, 6: 2 });

  return (
    <>
      <SceneTitle sub="the same four messages, two kinds of buffer">Message queue vs event log</SceneTitle>

      <Swimlane x={40} y={Q.y} w={920} h={Q.h} title="queue" sub="deletes on ack" tone="info" active={s >= 1 && s <= 3} dim={s >= 4} show={lanes} />
      <Swimlane x={40} y={L.y} w={920} h={L.h} title="log" sub="keeps messages" tone="accent" active={s >= 4} dim={s >= 1 && s <= 3} show={lanes} delay={0.15} />

      {/* producers */}
      <NetNode kind="server" x={PROD_X} y={Q.row + 10} size={62} label="producer" show={s <= 3} />
      <NetNode kind="server" x={PROD_X} y={L.row + 10} size={62} label="producer" show={lanes} />
      {s === 0 &&
        MSGS.map((m, i) => (
          <Travel key={`q-${m}`} path={[[PROD_X + 35, Q.row], [cellX(CX, i), Q.row]]} label={m} size="xs" tone="warning" absorb delay={0.2 + i * 0.6} duration={0.7} />
        ))}
      {s === 0 &&
        MSGS.map((m, i) => (
          <Travel key={`l-${m}`} path={[[PROD_X + 35, L.row], [cellX(CX, i), L.row]]} label={m} size="xs" tone="warning" absorb delay={0.2 + i * 0.6} duration={0.7} />
        ))}
      {s === 5 && <Travel key="l-m5" path={[[PROD_X + 35, L.row], [cellX(CX, 4), L.row]]} label="m5" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}

      {/* the queue */}
      <Cells values={qVals} keys={s === 0 ? MSGS : qVals} x={CX} y={Q.row} indices={false} show={s <= 3} delay={s === 0 ? 0.8 : 0} stagger={s === 0 ? 0.6 : 0.04} />
      <NetNode kind="server" x={850} y={Q.row - 75} size={50} label="worker" show={s <= 3} />
      {s === 1 && <Travel key="t-m1" path={[[cellX(CX, 0), Q.row - 40], [cellX(CX, 0), Q.row - 75], [818, Q.row - 75]]} label="m1" size="xs" tone="warning" absorb delay={0.2} duration={1.2} />}
      {s === 2 &&
        ['m2', 'm3'].map((m, i) => (
          <Travel key={`t-${m}`} path={[[cellX(CX, i), Q.row - 40], [cellX(CX, i), Q.row - 75], [818, Q.row - 75]]} label={m} size="xs" tone="warning" absorb delay={0.2 + i * 1.1} duration={1.1} />
        ))}
      <Label x={700} y={Q.row + 5} size="sm" tone="danger" show={s === 1 || s === 2} delay={s === 1 ? 1.3 : 2.4}>
        {s === 1 ? 'ack: m1 deleted' : 'acked: deleted'}
      </Label>
      <NetNode kind="server" x={850} y={Q.row + 42} size={50} label="reports" tone="muted" show={s === 3} delay={0.2} />
      <Label x={640} y={Q.row + 42} size="sm" tone="danger" show={s === 3} delay={0.9}>
        m1? already gone
      </Label>

      {/* the log */}
      <Cells values={logVals} keys={logVals} x={CX} y={L.row} show={lanes} delay={s === 0 ? 0.8 : s === 5 ? 1 : 0} stagger={s === 0 ? 0.6 : 0.04} />
      <Pointer x={cellX(CX, billing ?? 0)} y={L.row - 44} dir="down" length={26} label="billing" tone="ink" show={lanes && billing !== undefined} />
      <Pointer x={cellX(CX, analytics ?? 0)} y={L.row + 68} dir="up" length={22} label="analytics" tone="info" show={lanes && analytics !== undefined} />
      <Label x={860} y={L.row} size="sm" tone="success" show={s === 4} delay={0.6}>
        nothing deleted
      </Label>
      <Label x={860} y={L.row} size="sm" tone="success" show={s === 6} delay={0.6}>
        replay
      </Label>
      <Label x={500} y={L.y + 34} size="xs" tone="muted" anchor="start" show={s === 6} delay={1.2}>
        removed only by a time limit, e.g. after 7 days
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'queue', 'log']}
        colW={[330, 270, 280]}
        rowH={64}
        rows={[
          ['after a read', 'deleted', 'kept'],
          ['one message goes to', 'one worker', 'every reader'],
          ['position', 'none', 'per-reader offset'],
          ['replay', 'no', 'yes'],
          ['good for', 'sharing out jobs', 'event streams'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.5}>
        RabbitMQ and most cloud queues are queues. Kafka is a log.
      </Label>
      <Label x={500} y={330} size="md" tone="ink" wrap={820} show={s === 8} delay={0.2}>
        Queue: one consumer per message, deleted on ack. Log: kept in order, each reader tracks its own offset, so many readers and replay.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Queue vs log',
  steps: [
    { caption: 'A **producer** (a program that sends messages) writes m1 to m4. In between it and the readers sits a buffer. On top it is a **queue**, below it is a **log**.', duration: 9000 },
    { caption: 'In the queue, a worker takes m1 from the front, processes it, and sends an **ack**: "done, you can forget it". The queue deletes m1.', duration: 8500 },
    { caption: 'The worker handles m2 and m3 the same way. Each message went to one worker and is now gone. That is perfect for sharing out jobs that should run once.', duration: 9000 },
    {
      caption: 'A new team starts a **reports** consumer and asks the queue for m1. It is gone: the queue deleted it when the worker acknowledged it.',
      duration: 8500,
      checkpoint: {
        prompt: 'The worker already acknowledged m1. A new reports consumer connects to the queue and asks for m1. What does it get?',
        options: ['m1, the queue keeps a copy', 'Nothing: m1 was deleted on ack', 'm1, but only once'],
        answer: 1,
        explanation: 'A queue deletes a message once it is acknowledged, so a reader that arrives later never sees it.',
      },
    },
    { caption: 'Now the **log**. It is an append-only list, and each message has a position number, its **offset**: 0, 1, 2, 3. The billing consumer reads m1 and m2 and simply remembers "next is offset 2". Nothing is deleted.', duration: 11000 },
    { caption: 'A new message m5 is appended at the end. Billing has read m1 to m4 and will read m5 next. Analytics started later, from offset 0, and is only at offset 1. Each reader keeps its own place, so neither slows the other.', duration: 11000 },
    { caption: 'Billing finds a bug, fixes it and moves back to offset 0 to read everything again. That is a **replay**. Messages leave the log only through a time limit, called retention, never because someone read them.', duration: 11000 },
    { caption: 'Side by side: the queue deletes on ack and gives each message to one worker. The log keeps messages, every reader tracks its own offset, and readers can replay.', duration: 9500 },
    { caption: 'The interview answer: a queue gives each message to one consumer and deletes it on acknowledgement, good for sharing out work. A log keeps messages in order for a retention period; each consumer tracks its offset, so many readers and replay.', duration: 11000 },
  ],
  Scene,
});
