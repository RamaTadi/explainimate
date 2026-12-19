'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   broker side (RabbitMQ / SQS) info · Kafka side accent · producers ink
 *   messages in flight warning · deleted / crashed danger · replay success
 */

const BX = 265; // broker lane centre
const KX = 735; // Kafka lane centre
const QX = 135; // queue cells left edge
const QY = 450;
const LX = 560; // log cells left edge
const LY = 440;
const CELL = 64;
const at = (x: number, i: number) => cellX(x, i, CELL);
const W = [
  { id: 'W1', x: 165 },
  { id: 'W2', x: 365 },
];
const LOG = ['m1', 'm2', 'm3'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const queue = c.pick<string[]>({ 0: ['m1', 'm2', 'm3'], 1: ['m3'], 3: [], 4: [] });
  const billing = c.pick<number | undefined>({ 0: undefined, 2: 3, 4: 0 });
  const analytics = c.pick<number | undefined>({ 0: undefined, 2: 1 });
  const logHl: Record<number, Tone> = s === 4 ? { 0: 'success', 1: 'success', 2: 'success' } : {};
  const w2Down = s === 3;

  return (
    <>
      <SceneTitle sub="the same orders, a broker queue vs a log">Kafka vs RabbitMQ / SQS</SceneTitle>

      <Swimlane x={40} y={140} w={450} h={560} title="broker: RabbitMQ, SQS" tone="info" active={s === 1 || s === 3} dim={s === 2} show={lanes} />
      <Swimlane x={510} y={140} w={450} h={560} title="log: Kafka" tone="accent" active={s === 2 || s === 4} dim={s === 1 || s === 3} show={lanes} delay={0.15} />

      {/* broker side */}
      <Box x={BX} y={235} w={170} h={52} label="producer" labelSize="sm" show={lanes} />
      <Box x={BX} y={330} w={170} h={52} label="exchange" labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Arrow from={[BX, 262]} to={[BX, 302]} tone="muted" show={lanes} />
      <Label x={BX + 100} y={330} size="xs" tone="muted" anchor="start" show={s === 0} delay={1}>
        routes
      </Label>
      <Cells values={queue} keys={queue} x={QX} y={QY} cell={CELL} indices={false} label="queue" show={lanes} delay={s === 0 ? 1 : 0} stagger={s === 0 ? 0.5 : 0.04} />
      {W.map((w) => (
        <Box key={w.id} x={w.x} y={620} w={150} h={56} label={w.id === 'W2' && w2Down ? 'W2 crashed' : w.id} labelSize="sm" tone={w.id === 'W2' && w2Down ? 'danger' : 'info'} fill="soft" dashed={w.id === 'W2' && w2Down} show={lanes} />
      ))}
      {s === 1 &&
        ['m1', 'm2'].map((m, i) => (
          <Travel key={`take-${m}`} path={[[at(QX, i), QY + 34], [W[i]!.x, 590]]} label={m} size="xs" tone="warning" absorb delay={0.3} duration={1} />
        ))}
      <Label x={BX} y={540} size="xs" tone="danger" show={s === 1} delay={1.5}>
        ack: m1, m2 deleted
      </Label>
      {s === 3 && <Travel key="redeliver" path={[[W[1]!.x, 590], [at(QX, 0), QY + 34], [W[0]!.x, 590]]} label="m3" size="xs" tone="warning" absorb delay={0.8} duration={1.6} />}
      <Label x={BX} y={540} size="xs" tone="info" show={s === 3} delay={0.3}>
        no ack, so m3 goes to W1
      </Label>
      <Label x={BX} y={QY} size="sm" tone="danger" show={s === 4} delay={0.4}>
        last week's orders: gone
      </Label>

      {/* Kafka side */}
      <Box x={KX} y={235} w={170} h={52} label="producer" labelSize="sm" show={lanes} />
      <Arrow from={[KX, 262]} to={[KX, LY - 70]} tone="muted" show={lanes} />
      <Cells values={LOG} keys={LOG} x={LX} y={LY} cell={CELL} label="partition 0" highlight={logHl} show={lanes} delay={s === 0 ? 1 : 0} stagger={s === 0 ? 0.5 : 0.04} />
      <Pointer x={at(LX, billing ?? 0)} y={LY + 62} dir="up" length={20} label="billing" tone={s === 4 ? 'success' : 'accent'} show={lanes && billing !== undefined} delay={s === 4 ? 0.6 : 0.3} />
      <Pointer x={at(LX, analytics ?? 0)} y={LY + 62} dir="up" length={20} label="analytics" tone="accent" show={lanes && analytics !== undefined && s !== 4} delay={0.6} />
      <Label x={KX} y={630} size="xs" tone="accent" wrap={400} show={s === 2} delay={1}>
        two groups, own offsets, nothing deleted
      </Label>
      <Label x={KX} y={630} size="sm" tone="success" show={s === 4} delay={1.2}>
        rewind and replay
      </Label>

      <Table
        x={40}
        y={170}
        columns={['', 'RabbitMQ / SQS', 'Kafka']}
        colW={[240, 330, 350]}
        rowH={58}
        rows={[
          ['after a read', 'deleted on ack', 'kept (retention)'],
          ['readers', 'one worker each', 'many groups'],
          ['replay', 'no', 'yes, by offset'],
          ['order', 'not with workers', 'per partition'],
          ['per message', 'route, retry, delay', 'in order only'],
          ['best for', 'task queues', 'event streams'],
        ]}
        highlightRows={{ 5: 'accent' }}
        show={s === 5}
      />
      <Label x={500} y={360} size="md" wrap={840} show={s === 6} delay={0.2}>
        A broker gives each message to one worker and deletes it on ack: task queues. Kafka keeps a replayable log many groups read: event streams.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Broker vs log',
  steps: [
    { caption: 'The same three orders go to two systems. Left, a **message broker** such as RabbitMQ or SQS: an **exchange** (a routing step) puts each message into a queue. Right, **Kafka** appends the events to a partition.', duration: 12000 },
    { caption: 'The broker hands each message to **one** worker. W1 takes m1, W2 takes m2, in parallel. Each sends an **ack** ("done"), and the broker **deletes** the message.', duration: 10500 },
    { caption: 'In Kafka nothing is handed out or deleted. Two consumer groups pull at their own pace and each just tracks its **offset**: billing has read everything, analytics is at offset 1.', duration: 11000 },
    { caption: 'The broker tracks every message on its own. W2 took m3 and crashed before sending an ack, so the broker gives m3 to W1. Retrying, delaying or routing single messages is easy here.', duration: 11500 },
    {
      caption: 'A week later a bug is fixed and last week\'s orders must be processed again. The broker deleted them on ack. Kafka still has them, so billing moves its offset back to 0 and replays.',
      duration: 12000,
      checkpoint: {
        prompt: 'You fixed a bug and must re-run last week\'s orders. Which system can still give them to you?',
        options: ['The broker, from its queue', 'Kafka, by moving the offset back', 'Both, they keep everything'],
        answer: 1,
        explanation: 'A broker deletes a message once it is acknowledged. Kafka keeps events for its retention period, so a consumer can rewind its offset.',
      },
    },
    { caption: 'Side by side: the broker deletes on ack, gives each message to one worker and handles single messages flexibly. Kafka keeps events, serves many groups, replays and keeps order per partition.', duration: 11500 },
    { caption: 'The interview answer: RabbitMQ and SQS route each message to a queue, give it to one worker and delete it on ack, which suits task queues. Kafka keeps an ordered, replayable log that many groups read by offset, which suits high-volume event streams.', duration: 12500 },
  ],
  Scene,
});
