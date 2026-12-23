'use client';
import { Label, Meter, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   customer muted · checkout (producer) info · shipping (consumer) success · warehouse ink
 *   queue ink (dashed lane) · message in flight warning · failure danger
 */

const Y = 330;
const QX = 230;
const SLOT = 80;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s <= 2;
  const diagram = s <= 6;
  const shipDown = s === 4;
  const whDown = s === 1 || s === 2;

  // keyframes: x positions of the three services
  const checkoutX = chain ? 150 : 110;
  const shipX = chain ? 500 : 700;
  const whX = chain ? 850 : 890;
  const CUST: Point = [checkoutX, Y + 190];

  const items: { id: string; label: string; tone?: Tone }[] = c.pick({
    0: [],
    3: [{ id: 'o1', label: 'o1', tone: 'warning' as Tone }],
    4: ['o2', 'o3', 'o4', 'o5'].map((id) => ({ id, label: id, tone: 'warning' as Tone })),
    5: ['o4', 'o5'].map((id) => ({ id, label: id, tone: 'warning' as Tone })),
    6: ['o6', 'o7', 'o8', 'o9'].map((id) => ({ id, label: id, tone: 'warning' as Tone })),
  });

  const checkoutTone: Tone = s === 2 ? 'danger' : 'info';
  const shipTone: Tone = s === 2 || shipDown ? 'danger' : 'success';
  const whTone: Tone = whDown ? 'danger' : 'ink';

  return (
    <>
      <SceneTitle sub="one broken service should not break the others">Why decouple with messages</SceneTitle>

      <NetNode kind="server" x={checkoutX} y={Y} size={90} label="checkout" sub={chain ? undefined : 'producer'} tone={checkoutTone} glow={s === 4} show={diagram} />
      <NetNode kind="server" x={shipX} y={Y} size={90} label="shipping" sub={shipDown ? 'down' : chain ? undefined : 'consumer'} tone={shipTone} show={diagram} />
      <NetNode kind="db" x={whX} y={Y} size={90} label="warehouse" sub={whDown ? 'down' : undefined} tone={whTone} show={diagram} />
      <NetNode kind="user" x={CUST[0]} y={CUST[1]} size={64} label="customer" tone="muted" show={diagram} />

      {/* step 0: the request walks down the chain, the answer walks back */}
      {s === 0 && <Travel key="req0" path={[[195, Y], [455, Y], [545, Y], [805, Y]]} label="order" size="xs" tone="warning" absorb delay={0.3} duration={2.2} />}
      {s === 0 && <Travel key="res0" path={[[805, Y + 30], [545, Y + 30], [455, Y + 30], [195, Y + 30]]} label="ok" size="xs" tone="success" absorb delay={2.8} duration={2} />}
      <Label x={500} y={190} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.2}>
        each service waits for the next one before it can answer
      </Label>

      {/* steps 1-2: the failure cascades back */}
      {s === 1 && <Travel key="req1" path={[[195, Y], [455, Y], [545, Y], [805, Y]]} label="order" size="xs" tone="warning" until={0.94} delay={0.3} duration={2.2} />}
      {s === 2 && <Travel key="err2" path={[[805, Y + 30], [545, Y + 30], [455, Y + 30], [195, Y + 30]]} label="error" size="xs" tone="danger" delay={0.3} duration={2.2} />}
      <Label x={CUST[0] + 70} y={CUST[1]} size="sm" tone="danger" weight={650} anchor="start" show={s === 2} delay={2.5}>
        order failed: no sale
      </Label>
      <Label x={500} y={190} size="sm" tone="danger" wrap={860} show={s === 2} delay={2.6}>
        tightly coupled: all three crash together
      </Label>

      {/* steps 3-6: the queue in between */}
      <Queue items={items} x={QX} y={Y} slot={SLOT} capacity={4} label="queue: orders to ship" show={s >= 3 && diagram} />
      {s === 3 && <Travel key="put3" path={[[155, Y], [QX + 40, Y]]} label="o1" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {(s === 3 || s === 4) && <Travel key={`ok${s}`} path={[[checkoutX, Y + 55], [CUST[0], CUST[1] - 40]]} label="placed" size="xs" tone="info" absorb delay={1} duration={0.7} />}
      {s === 3 && <Travel key="take3" path={[[QX + 8 + SLOT / 2, Y - 55], [QX + 8 + SLOT / 2, Y - 110], [shipX, Y - 110], [shipX, Y - 50]]} label="o1" size="xs" tone="warning" absorb delay={2.2} duration={1.4} />}
      <Label x={500} y={190} size="sm" tone="info" wrap={860} show={s === 3} delay={0.4}>
        checkout drops a message and answers the customer at once
      </Label>
      <Label x={500} y={190} size="sm" tone="info" wrap={860} show={s === 4} delay={1.2}>
        shipping is down, yet every order is placed; the messages wait
      </Label>
      {s === 5 && <Travel key="take5" path={[[QX + 8 + SLOT / 2, Y - 55], [QX + 8 + SLOT / 2, Y - 110], [shipX, Y - 110], [shipX, Y - 50]]} label="o2" size="xs" tone="warning" absorb delay={0.3} duration={1.4} />}
      {s === 5 && <Travel key="take5b" path={[[QX + 8 + SLOT / 2, Y - 55], [QX + 8 + SLOT / 2, Y - 110], [shipX, Y - 110], [shipX, Y - 50]]} label="o3" size="xs" tone="warning" absorb delay={2} duration={1.4} />}
      <Label x={500} y={190} size="sm" tone="success" wrap={860} show={s === 5} delay={0.4}>
        shipping is back and drains the backlog at its own pace
      </Label>

      {/* step 6: a burst; arrival rate above processing rate (illustrative) */}
      <Meter x={200} y={640} w={300} value={0.95} tone="info" label="orders arriving" valueLabel="burst" duration={1.2} show={s === 6} />
      <Meter x={560} y={640} w={300} value={0.45} tone="success" label="shipping processes" valueLabel="steady" duration={1.2} delay={0.4} show={s === 6} />
      <Label x={500} y={190} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.6}>
        the gap between the two rates becomes a backlog, not an outage
      </Label>

      <Table
        x={60}
        y={180}
        columns={['tight (direct call)', 'loose (queue between)']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['callee must be up now', 'callee may be down a while'],
          ['a burst hits every service', 'a burst becomes a backlog'],
          ['result comes back at once', 'work finishes a bit later'],
          ['nothing extra to run', 'a queue + backlog to watch'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Tight coupling means a caller needs its callee up and fast right now, so failures cascade. A queue in between lets the producer record the work and move on while the consumer catches up at its own pace.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Break the chain',
  steps: [
    { caption: 'An online shop. **Checkout** calls **shipping** directly, and shipping calls the **warehouse** system. Each one waits for the next to answer before it can answer itself.', duration: 10000 },
    { caption: 'Now the warehouse system goes down. Shipping is still waiting for its answer, and checkout is waiting for shipping.', duration: 8000 },
    {
      caption: 'The error travels all the way back. Shipping fails, checkout fails, the customer sees an error. This is **tight coupling**: every service in the chain must be up and fast at the same moment.',
      duration: 12000,
      checkpoint: {
        prompt: 'Only the warehouse system is broken. What does the customer see at checkout?',
        options: ['The order is placed normally', 'An error: the order fails', 'The order is placed but never shipped'],
        answer: 1,
        explanation: 'Each caller waits for the next service, so the failure at the end of the chain becomes a failure at every step in front of it.',
      },
    },
    { caption: '**Decouple** them: put a **queue** between checkout and shipping. Checkout, now the **producer**, stores a message "ship order o1" and tells the customer "order placed". Shipping, the **consumer**, takes it when it is ready.', duration: 13000 },
    { caption: 'Shipping goes down. Checkout only needs the queue to accept each message, so every order is still placed. The work waits in line instead of being lost.', duration: 10000 },
    { caption: 'Shipping comes back and pulls the oldest messages first, one at a time, at the speed it can handle. Nobody had to retry anything by hand.', duration: 9000 },
    { caption: 'A sale starts and orders arrive faster than shipping can process them (illustrative rates). The difference piles up as a **backlog**, the number of waiting messages, instead of overloading shipping.', duration: 11000 },
    { caption: 'The trade: loose coupling isolates failures and absorbs bursts, and each side can scale on its own. You pay with work that finishes later, one more component, and a backlog to monitor.', duration: 11000 },
    { caption: 'The interview answer: tight coupling makes failures cascade down a chain of direct calls. A message queue between services decouples them, so outages and bursts stay contained. On AWS that queue is usually SQS.', duration: 11000 },
  ],
  Scene,
});
