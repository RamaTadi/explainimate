'use client';
import { Arrow, Box, Label, NetNode, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   publisher info · SNS topic ink · SQS queues ink (dashed lanes) · consumers success
 *   event copy warning · consumer down danger
 */

const PUB: Point = [90, 380];
const TOPIC: Point = [270, 380];
const QX = 470;
const SLOT = 64;
const CX = 870;
const ROWS = [
  { id: 'bill', q: 'billing-queue', name: 'billing', y: 200 },
  { id: 'inv', q: 'inventory-queue', name: 'inventory', y: 350 },
  { id: 'ana', q: 'analytics-queue', name: 'analytics', y: 500 },
  { id: 'fraud', q: 'fraud-queue', name: 'fraud check', y: 650 },
];

const ev = (id: string) => ({ id, label: id, tone: 'warning' as Tone });

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const invDown = s === 0 || s === 3;
  const rowShown = (id: string) => (id === 'fraud' ? s === 5 : s >= 1);

  const queues: Record<string, { id: string; label: string; tone: Tone }[]> = c.pick({
    0: { bill: [], inv: [], ana: [], fraud: [] },
    2: { bill: [ev('o1')], inv: [ev('o1')], ana: [ev('o1')], fraud: [] },
    3: { bill: [], inv: [ev('o1'), ev('o2'), ev('o3')], ana: [], fraud: [] },
    4: { bill: [], inv: [ev('o3')], ana: [], fraud: [] },
    5: { bill: [ev('o4')], inv: [ev('o4')], ana: [ev('o4')], fraud: [ev('o4')] },
  });
  const consTone = (id: string): Tone => (id === 'inv' && invDown ? 'danger' : 'success');
  const toQueue = (y: number, key: string, delay: number, label = 'o1') => (
    <Travel key={key} path={[[TOPIC[0] + 85, TOPIC[1]], [QX - 30, y]]} label={label} size="xs" tone="warning" absorb delay={delay} duration={1} />
  );
  const toConsumer = (y: number, key: string, delay: number, label: string) => (
    <Travel key={key} path={[[QX + 8 + SLOT / 2, y + 40], [QX + 8 + SLOT / 2, y + 56], [CX - 70, y + 56], [CX - 40, y]]} label={label} size="xs" tone="warning" absorb delay={delay} duration={1.3} />
  );

  return (
    <>
      <SceneTitle sub="one topic, one queue per consumer">SNS + SQS fan-out</SceneTitle>

      <NetNode kind="server" x={PUB[0]} y={PUB[1]} size={76} label="orders" sub="publisher" tone="info" show={diagram} />
      <Box x={TOPIC[0]} y={TOPIC[1]} w={170} h={84} label="SNS topic" sub="order-placed" labelSize="sm" tone="ink" show={diagram} />

      {/* step 0: consumers subscribed directly; inventory down loses its copy */}
      {s === 0 && ROWS.slice(0, 3).map((r) => <Arrow key={`d${r.id}`} from={[TOPIC[0] + 85, TOPIC[1]]} to={[CX - 45, r.y]} tone="faint" width="hair" />)}
      {s === 0 && ROWS.slice(0, 3).map((r, i) => (
        <Travel key={`dc${r.id}`} path={[[TOPIC[0] + 85, TOPIC[1]], [CX - 45, r.y]]} until={r.id === 'inv' ? 0.9 : 1} label="o1" size="xs" tone="warning" absorb={r.id !== 'inv'} delay={0.3 + i * 0.2} duration={1.4} />
      ))}
      <Label x={560} y={600} size="sm" tone="danger" wrap={520} show={s === 0} delay={1.8}>
        inventory is down: SNS retries, then its copy is gone
      </Label>

      {ROWS.map((r) => (
        <Arrow key={`a${r.id}`} from={[TOPIC[0] + 85, TOPIC[1]]} to={[QX - 6, r.y]} tone="faint" width="hair" show={rowShown(r.id) && diagram} />
      ))}
      {ROWS.map((r) => (
        <Queue key={`q${r.id}`} items={queues[r.id] ?? []} x={QX} y={r.y} slot={SLOT} capacity={3} label={r.id === 'inv' && s === 3 ? 'inventory-queue: waiting' : r.id === 'inv' && s === 4 ? 'inventory-q + own DLQ' : r.q} show={rowShown(r.id) && diagram} />
      ))}
      {ROWS.map((r) => (
        <NetNode key={`c${r.id}`} kind="function" x={CX} y={r.y} size={70} label={r.name} sub={r.id === 'inv' && invDown ? 'down' : undefined} tone={consTone(r.id)} glow={(r.id === 'inv' && s === 4) || (r.id === 'fraud' && s === 5)} show={(rowShown(r.id) || (s === 0 && r.id !== 'fraud')) && diagram} />
      ))}

      {/* step 2: one publish, three copies */}
      {s === 2 && <Travel key="pub2" path={[[PUB[0] + 40, PUB[1]], [TOPIC[0] - 85, TOPIC[1]]]} label="o1" size="xs" tone="warning" absorb delay={0.2} duration={0.7} />}
      {s === 2 && ROWS.slice(0, 3).map((r) => toQueue(r.y, `q2${r.id}`, 1))}

      {/* step 3: inventory down; the others keep going */}
      {s === 3 && toConsumer(200, 'b3', 0.3, 'o3')}
      {s === 3 && toConsumer(500, 'a3', 0.6, 'o3')}

      {/* step 4: inventory back, drains its own queue */}
      {s === 4 && toConsumer(350, 'i4a', 0.3, 'o1')}
      {s === 4 && toConsumer(350, 'i4b', 1.8, 'o2')}

      {/* step 5: a new consumer just subscribes a queue */}
      {s === 5 && ROWS.map((r, i) => toQueue(r.y, `q5${r.id}`, 0.4 + i * 0.1, 'o4'))}

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Publish once to an SNS topic and give every consumer its own SQS queue subscribed to it. Each consumer then processes, retries and scales independently, and a new consumer just subscribes a new queue.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A queue per consumer',
  steps: [
    { caption: 'Billing, inventory and analytics all need every "order placed" event. Subscribed to SNS directly, they depend on being up: SNS **pushes and does not store**, so while inventory is down its copy is retried and then lost.', duration: 13000 },
    { caption: 'The fix: give each consumer **its own SQS queue** and subscribe the queues to the topic. Each queue needs an access policy that lets the topic send to it.', duration: 10000 },
    { caption: 'The order service publishes o1 **once**. SNS copies it into all three queues. Each service polls only its own queue.', duration: 9500 },
    {
      caption: 'Inventory goes down for an hour. Its copies pile up safely in inventory-queue, while billing and analytics keep processing as if nothing happened.',
      duration: 11000,
      checkpoint: {
        prompt: 'Inventory is down for an hour. What happens to billing and to inventory\'s events?',
        options: ['Billing stops too, and inventory\'s events are lost', 'Billing keeps going; inventory\'s events wait in its queue', 'Billing keeps going; inventory\'s events are lost'],
        answer: 1,
        explanation: 'Each consumer has its own durable queue, so one consumer\'s outage only grows its own backlog.',
      },
    },
    { caption: 'Inventory recovers and drains its own backlog at its own pace. A failed message reappears only in its own queue, and its own **dead-letter queue** catches repeat failures.', duration: 11000 },
    { caption: 'A new fraud-check service wants the events. Subscribe a new queue to the topic: the publisher and the other consumers do not change. Every queue can still see a repeat, so keep consumers idempotent.', duration: 12000 },
    { caption: 'The interview answer: publish once to an SNS topic, give every consumer its own SQS queue subscribed to it. SNS fans out; each queue buffers, so consumers fail, retry and scale independently.', duration: 11000 },
  ],
  Scene,
});
