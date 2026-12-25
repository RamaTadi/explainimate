'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   order service ink · EventBridge bus accent · SQS queues warning · SNS info
 *   Lambda consumers success · the OrderPlaced event in flight warning · failure danger
 */

const ORD: Point = [110, 400];
const BUS: Point = [350, 400];
const QX = 600;
const FX = 850;
const ROWS = [
  { k: 'bill', name: 'billing', y: 220, pipe: 'queue' as const },
  { k: 'stock', name: 'stock', y: 400, pipe: 'queue' as const },
  { k: 'email', name: 'email / SMS', y: 580, pipe: 'sns' as const },
];
const AN_Y = 700;
const busTo = (y: number): Point[] => [[BUS[0] + 50, BUS[1] + (y - BUS[1]) * 0.15], [QX - 42, y]];
const pipeTo = (y: number): Point[] => [[QX + 42, y], [FX - 42, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ev = s >= 1 && s <= 5;
  const emailDown = s === 4;
  const analytics = s === 5;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'direct calls: everyone waits on everyone' : s <= 5 ? 'publish once, react independently' : s === 6 ? 'choosing the pipe' : 'what you pay for it'}>Event-driven design</SceneTitle>

      <NetNode kind="server" x={ORD[0]} y={ORD[1]} size={90} label="order service" show={s <= 5} glow={s === 1} />
      {ROWS.map((r) => {
        const dead = (s === 0 || emailDown) && r.k === 'email';
        return <NetNode key={`f-${r.k}`} kind="function" x={FX} y={r.y} size={76} label={r.name} sub={r.k === 'email' ? undefined : 'Lambda'} tone={dead ? 'danger' : 'success'} show={s <= 5} />;
      })}

      {/* step 0: synchronous chain */}
      {ROWS.map((r) => (
        <Arrow key={`d-${r.k}`} from={[ORD[0] + 48, ORD[1]]} to={[FX - 42, r.y]} tone={r.k === 'email' ? 'danger' : 'faint'} show={s === 0} />
      ))}
      {s === 0 && ROWS.map((r, i) => <Travel key={`c0-${r.k}`} path={[[ORD[0] + 48, ORD[1]], [FX - 42, r.y]]} label="call, wait" w={130} tone="warning" delay={0.3 + i * 1.2} duration={1} absorb />)}
      <Label x={ORD[0] + 20} y={ORD[1] + 140} size="sm" weight={650} tone="danger" wrap={240} show={s === 0} delay={3.8}>
        email down → checkout fails
      </Label>

      {/* steps 1-5: the bus, queues, SNS */}
      <NetNode kind="cloud" x={BUS[0]} y={BUS[1]} size={96} label="EventBridge" sub="event bus + rules" tone="accent" show={ev} glow={s === 2} />
      <Arrow from={[ORD[0] + 48, ORD[1]]} to={[BUS[0] - 50, BUS[1]]} tone="faint" show={ev} />
      {ROWS.map((r) => (
        <g key={`p-${r.k}`}>
          <Arrow from={busTo(r.y)[0]!} to={busTo(r.y)[1]!} tone="faint" show={ev && s >= 2} />
          <NetNode kind={r.pipe === 'queue' ? 'queue' : 'cloud'} x={QX} y={r.y} size={76} label={r.pipe === 'queue' ? 'SQS' : 'SNS'} tone={r.pipe === 'queue' ? 'warning' : 'info'} show={ev && s >= 2} glow={s === 3 && r.pipe === 'queue'} />
          <Arrow from={pipeTo(r.y)[0]!} to={pipeTo(r.y)[1]!} tone="faint" show={ev && s >= 2} />
        </g>
      ))}
      {s === 1 && <Travel key="pub" path={[[ORD[0] + 48, ORD[1]], [BUS[0] - 50, BUS[1]]]} label="OrderPlaced" w={160} delay={0.3} duration={1} absorb />}
      <Label x={40} y={ORD[1] - 100} anchor="start" size="sm" tone="success" show={s === 1} delay={1.4}>
        customer answered now
      </Label>
      {(s === 2 || s === 4 || s === 5) &&
        ROWS.map((r, i) => <Travel key={`e${s}-${r.k}`} path={[...busTo(r.y), ...pipeTo(r.y)]} label="copy" tone="warning" delay={0.3 + i * 0.3} duration={2} until={emailDown && r.k === 'email' ? 0.82 : 1} absorb={!(emailDown && r.k === 'email')} />)}
      <Box x={QX} y={ROWS[0]!.y - 75} w={190} h={34} label="buffer · retry · DLQ" labelSize="xs" tone="warning" fill="soft" show={s === 3} />
      <Box x={QX} y={ROWS[1]!.y - 75} w={190} h={34} label="buffer · retry · DLQ" labelSize="xs" tone="warning" fill="soft" show={s === 3} />
      <Label x={QX + 60} y={AN_Y} size="sm" weight={650} tone="danger" wrap={560} show={emailDown} delay={2.4}>
        email waits and retries; billing and stock carry on
      </Label>

      {/* step 5: a new consumer, no producer change */}
      <Arrow from={[BUS[0] + 50, BUS[1] + 30]} to={[QX - 42, AN_Y]} tone="faint" show={analytics} />
      <NetNode kind="function" x={QX} y={AN_Y} size={64} tone="success" show={analytics} delay={0.2} />
      <Label x={QX + 50} y={AN_Y} anchor="start" size="sm" tone="success" show={analytics} delay={0.2}>
        analytics: one new rule
      </Label>
      {analytics && <Travel key="an" path={[[BUS[0] + 50, BUS[1] + 30], [QX - 36, AN_Y]]} label="copy" tone="warning" delay={1.4} duration={1.2} absorb />}

      {/* step 6: choosing the pipe */}
      <Table
        x={40}
        y={170}
        columns={['service', 'shape', 'use it for']}
        colW={[200, 260, 460]}
        rowH={70}
        rows={[
          ['SQS', 'work queue', 'one consumer, buffer, retry'],
          ['SNS', 'push fan-out', 'copy to every subscriber'],
          ['EventBridge', 'event router', 'content rules, many sources'],
          ['Kinesis', 'ordered stream', 'high volume, replay'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'info', 2: 'accent' }}
        show={s === 6}
      />

      {/* step 7: trade-offs */}
      <Table
        x={40}
        y={170}
        columns={['you pay with', 'so you add']}
        colW={[440, 480]}
        rowH={70}
        rows={[
          ['eventual consistency', 'UI that shows "processing"'],
          ['at-least-once delivery', 'idempotent consumers'],
          ['harder tracing', 'correlation IDs, X-Ray'],
          ['no central control', 'Step Functions for strict steps'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s >= 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'One event, many reactions',
  steps: [
    { caption: 'Checkout the old way: the order service **calls** billing, then stock, then email, and waits for each. The email service is down, so the whole checkout fails, even though the order was fine.', duration: 11500 },
    { caption: 'The event-driven way: the order service saves the order and publishes **one event**, `OrderPlaced`, to an **EventBridge** event bus. Then it answers the customer at once.', duration: 10500 },
    { caption: '**Rules** on the bus match the event by its content and send a **copy** to each interested target: billing, stock and notifications. The order service does not know who listens.', duration: 11000 },
    { caption: 'Billing and stock each get their own **SQS queue** in front of a **Lambda** function. The queue absorbs spikes, retries failures, and sends messages that keep failing to a **DLQ** (dead-letter queue). Notifications go to an **SNS** topic that pushes email and SMS.', duration: 14000 },
    {
      caption: 'The email service goes down. Its copy waits and retries; **billing and stock carry on** and checkout still succeeds. One failure stays in its own lane.',
      duration: 10500,
      checkpoint: {
        prompt: 'In the event-driven version, the email service is down. What happens to checkout and billing?',
        options: ['Checkout fails, as before', 'Checkout and billing succeed; email retries later', 'Billing waits until email is back'],
        answer: 1,
        explanation: 'Each consumer gets its own copy and its own queue, so a failing consumer only delays its own work.',
      },
    },
    { caption: 'Later, analytics wants every order. You add **one rule** to the bus. The order service does not change at all: producers and consumers are **loosely coupled**.', duration: 10000 },
    { caption: 'Choosing the pipe: **SQS** is a work queue, **SNS** pushes a copy to every subscriber, **EventBridge** routes by content from many sources, **Kinesis** is a high-volume ordered stream that readers can replay.', duration: 12500 },
    { caption: 'The price: **eventual consistency** (the order exists before it is billed), duplicates that need **idempotent** consumers, harder tracing (pass a correlation ID), and no central control; for strict step-by-step flows, use **Step Functions**.', duration: 13500 },
    { caption: 'The interview answer: publish a fact once, fan it out with EventBridge rules or SNS, give each consumer its own SQS queue and DLQ, and process with Lambda. Services scale and fail independently; pay with idempotency and tracing.', duration: 12500 },
  ],
  Scene,
});
