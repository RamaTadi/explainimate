'use client';
import { Cells, CodeBlock, Label, NetNode, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer info · consumers success · SQS queue ink (dashed lane)
 *   message in flight warning · message received but not yet deleted faint · duplicate / out of order danger
 */

const Y = 250;
const PROD: Point = [110, Y];
const QX = 220;
const SLOT = 80;
const CA: Point = [840, Y];
const CB: Point = [840, 430];
const FRONT: Point = [QX + 8 + SLOT / 2, Y - 50];

const CODE = `import boto3
sqs = boto3.client("sqs")
sqs.send_message(QueueUrl=url, MessageBody="order 42")
resp = sqs.receive_message(QueueUrl=url)
for msg in resp.get("Messages", []):
    ship(msg["Body"])
    sqs.delete_message(QueueUrl=url,
        ReceiptHandle=msg["ReceiptHandle"])`;

const m = (id: string, tone: Tone = 'warning') => ({ id, label: id, tone });

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 3;
  const items = c.pick({
    0: [m('m1'), m('m2'), m('m3')],
    1: [m('m1', 'faint'), m('m2'), m('m3')],
    2: [m('m2'), m('m3')],
    3: [m('m2', 'faint'), m('m3', 'faint'), m('m4'), m('m5')],
  });
  const fromFront = (to: Point, off = 0): Point[] => [[FRONT[0] + off, FRONT[1]], [FRONT[0] + off, Y - 120], [to[0] - 80, Y - 120], [to[0] - 80, to[1]], [to[0] - 50, to[1]]];

  return (
    <>
      <SceneTitle sub="producers send, consumers pull, then delete">SQS queues</SceneTitle>

      <NetNode kind="server" x={PROD[0]} y={PROD[1]} size={80} label="producer" tone="info" show={flow} />
      <Queue items={items} x={QX} y={Y} slot={SLOT} capacity={5} label="SQS queue: orders" show={flow} />
      <NetNode kind="function" x={CA[0]} y={CA[1]} size={80} label="consumer A" tone="success" glow={s === 2} show={flow} />
      <NetNode kind="function" x={CB[0]} y={CB[1]} size={80} label="consumer B" tone="success" show={s === 3} />
      <CodeBlock code={CODE} x={40} y={400} w={920} lineH={38} highlight={c.pick({ 0: [3], 1: [4, 5], 2: [6, 7, 8] })} focus show={s <= 2} />

      {/* step 0: send */}
      {s === 0 && ['m1', 'm2', 'm3'].map((id, i) => <Travel key={`send${id}`} path={[[PROD[0] + 45, Y], [QX + 8 + SLOT * (i + 0.5), Y]]} label={id} size="xs" tone="warning" absorb delay={0.3 + i * 0.6} duration={0.8} />)}

      {/* step 1: receive (a copy travels; the original stays, hidden) */}
      {s === 1 && <Travel key="recv1" path={fromFront(CA)} label="m1" size="xs" tone="warning" delay={0.3} duration={1.6} />}
      <Label x={FRONT[0]} y={Y + 92} size="xs" tone="muted" show={s === 1} delay={1.8}>
        still stored, hidden
      </Label>

      {/* step 2: delete */}
      {s === 2 && <Travel key="del2" path={[[CA[0] - 50, CA[1] + 30], [FRONT[0] + 30, Y + 30]]} label="delete m1" size="xs" tone="success" absorb delay={0.4} duration={1.2} />}

      {/* step 3: two consumers share the work */}
      {s === 3 && <Travel key="recvA" path={fromFront(CA)} label="m2" size="xs" tone="warning" delay={0.3} duration={1.6} />}
      {s === 3 && <Travel key="recvB" path={[[FRONT[0] + SLOT, Y + 50], [FRONT[0] + SLOT, CB[1]], [CB[0] - 50, CB[1]]]} label="m3" size="xs" tone="warning" delay={0.9} duration={1.6} />}
      <Label x={500} y={620} size="sm" tone="success" wrap={860} show={s === 3} delay={2.4}>
        each message goes to one consumer; more consumers = more throughput
      </Label>

      {/* steps 4-6: Standard vs FIFO ordering */}
      <Label x={60} y={190} size="md" anchor="start" weight={650} show={s >= 4 && s <= 6}>
        Standard queue
      </Label>
      <Label x={60} y={250} size="sm" anchor="start" tone="muted" show={s >= 4 && s <= 6}>
        sent
      </Label>
      <Cells values={[1, 2, 3, 4]} x={300} y={250} cell={64} indices={false} show={s >= 4 && s <= 6} />
      <Label x={60} y={330} size="sm" anchor="start" tone="muted" show={s >= 5 && s <= 6}>
        received
      </Label>
      <Cells values={[2, 1, 3, 3, 4]} keys={['b', 'a', 'c', 'c2', 'd']} x={300} y={330} cell={64} indices={false} highlight={{ 0: 'danger', 1: 'danger', 3: 'danger' }} show={s >= 5 && s <= 6} stagger={0.25} />
      <Label x={710} y={330} size="sm" anchor="start" tone="danger" show={s >= 5 && s <= 6} delay={1.4}>
        reordered, one repeat
      </Label>

      <Label x={60} y={450} size="md" anchor="start" weight={650} show={s >= 4 && s <= 6}>
        FIFO queue
      </Label>
      <Label x={60} y={510} size="sm" anchor="start" tone="muted" show={s >= 4 && s <= 6}>
        sent
      </Label>
      <Cells values={[1, 2, 3, 4]} x={300} y={510} cell={64} indices={false} show={s >= 4 && s <= 6} />
      <Label x={60} y={590} size="sm" anchor="start" tone="muted" show={s === 6}>
        received
      </Label>
      <Cells values={[1, 2, 3, 4]} x={300} y={590} cell={64} indices={false} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} show={s === 6} stagger={0.25} />
      <Label x={640} y={590} size="sm" anchor="start" tone="success" show={s === 6} delay={1.2}>
        exact order, no repeat
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={880} show={s === 6} delay={1.8}>
        Standard: almost unlimited throughput · FIFO: strict order, lower throughput
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        SQS is a managed, pull-based queue: send, receive, process, delete. Standard trades order for scale and may deliver twice; FIFO keeps strict order and drops duplicates at lower throughput.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Send, receive, delete',
  steps: [
    { caption: '**SQS** (Simple Queue Service) is a queue that AWS runs for you. A **producer** calls `send_message`; SQS stores each message safely on several servers until someone processes it.', duration: 11000 },
    { caption: 'A **consumer** asks for work with `receive_message`. SQS never pushes; consumers **pull**. Note that m1 is still in the queue: receiving only hides it from other consumers for a while.', duration: 12000 },
    { caption: 'Only after the work is done does the consumer call `delete_message` with the **receipt handle**, a token from that receive. Now m1 is gone for good. If the consumer had crashed instead, m1 would reappear for someone else.', duration: 13000 },
    { caption: 'Too slow? Add consumers. Each message is handed to one consumer at a time, so two consumers process two messages in parallel without stepping on each other.', duration: 10000 },
    {
      caption: 'SQS has two queue types. Both receive messages 1, 2, 3, 4 in that order. What comes out?',
      duration: 6000,
    },
    {
      caption: 'A **Standard** queue spreads messages over many servers for near-unlimited throughput. The cost: order is only best-effort, and delivery is **at-least-once**, so a message can occasionally arrive twice.',
      duration: 12000,
      checkpoint: {
        prompt: 'Messages 1, 2, 3, 4 go into a Standard queue. What does SQS guarantee?',
        options: ['They arrive exactly once, in order', 'Each arrives at least once; order is best-effort', 'They arrive in order, but some may be lost'],
        answer: 1,
        explanation: 'Standard queues never lose a stored message, but may deliver one twice and may reorder them.',
      },
    },
    { caption: 'A **FIFO** (first in, first out) queue hands messages out in exactly the order sent and drops duplicates sent within a short window. The price is lower throughput. Pick FIFO only when order truly matters.', duration: 12000 },
    { caption: 'The interview answer: SQS is a managed pull-based queue; consumers receive, process, then delete. Standard scales almost without limit with at-least-once, best-effort-order delivery; FIFO gives strict order and deduplication.', duration: 11000 },
  ],
  Scene,
});
