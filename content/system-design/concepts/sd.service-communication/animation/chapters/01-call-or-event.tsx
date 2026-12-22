'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   synchronous lane accent · event lane info · broker warning (it holds messages)
 *   requests and events in flight warning · a down service and a failed order danger · success when work completes
 */

const SY = 290;
const AY = 575;
const ORD_X = 200;
const MID_X = 490;
const EM_X = 780;
const r = 42;
const syncPath: Point[] = [[ORD_X + r, SY], [EM_X - r, SY]];
const pubPath: Point[] = [[ORD_X + r, AY], [MID_X - r, AY]];
const deliverPath: Point[] = [[MID_X + r, AY], [EM_X - r, AY]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const syncFocus = s <= 1;
  const asyncOn = s >= 2 && lanes;
  const emailDownSync = s === 1;
  const emailDownAsync = s === 3;
  const syncEmailTone: Tone = emailDownSync ? 'danger' : 'ink';
  const asyncEmailTone: Tone = emailDownAsync ? 'danger' : s === 4 ? 'success' : 'ink';

  return (
    <>
      <SceneTitle sub="wait for a reply, or announce an event">Call or event</SceneTitle>

      <Swimlane x={60} y={150} w={880} h={250} title="synchronous call" sub="call and wait" tone="accent" active={syncFocus} dim={s >= 2 && s <= 4} show={lanes} />
      <Swimlane x={60} y={430} w={880} h={260} title="asynchronous event" sub="publish and carry on" tone="info" active={asyncOn} dim={s <= 1} show={lanes} delay={0.2} />

      {/* synchronous lane */}
      <NetNode kind="server" x={ORD_X} y={SY} size={80} label="orders" tone={s === 1 ? 'danger' : 'accent'} glow={s === 1} show={lanes} />
      <NetNode kind="server" x={EM_X} y={SY} size={80} label={emailDownSync ? 'email (down)' : 'email'} tone={syncEmailTone} show={lanes} />
      <Arrow from={syncPath[0]!} to={syncPath[1]!} tone={s === 1 ? 'danger' : 'faint'} dashed={s === 1} head="both" show={lanes} />
      {s === 0 && <Travel key="req" path={syncPath} label="POST /send" size="xs" duration={1.4} delay={0.4} absorb />}
      {s === 0 && <Travel key="res" path={[...syncPath].reverse()} label="200 OK" size="xs" tone="success" duration={1.4} delay={2.4} absorb />}
      <Label x={490} y={250} size="xs" tone="accent" show={s === 0} delay={0.4}>
        orders waits for the reply
      </Label>
      {s === 1 && <Travel key="req-fail" path={syncPath} until={0.85} label="POST /send" size="xs" duration={1.4} delay={0.4} />}
      <Label x={490} y={345} size="xs" tone="danger" show={s === 1} delay={1.9}>
        timeout: the order request fails
      </Label>

      {/* asynchronous lane */}
      <NetNode kind="server" x={ORD_X} y={AY} size={80} label="orders" tone="info" show={lanes} />
      <NetNode kind="queue" x={MID_X} y={AY} size={80} label="broker" tone="warning" glow={s === 3} show={lanes} />
      <NetNode kind="server" x={EM_X} y={AY} size={80} label={emailDownAsync ? 'email (down)' : 'email'} tone={asyncEmailTone} glow={s === 4} show={lanes} />
      <Arrow from={pubPath[0]!} to={pubPath[1]!} tone="faint" show={lanes} />
      <Arrow from={deliverPath[0]!} to={deliverPath[1]!} tone={emailDownAsync ? 'danger' : 'faint'} dashed={emailDownAsync} show={lanes} />
      {s === 2 && <Travel key="pub" path={pubPath} label="order-placed" size="xs" duration={1.3} delay={0.4} absorb />}
      {s === 2 && <Travel key="del" path={deliverPath} label="order-placed" size="xs" duration={1.3} delay={2} absorb />}
      <Label x={ORD_X} y={668} size="xs" tone="success" show={s >= 2 && s <= 4} delay={s === 2 ? 1.2 : 0}>
        order confirmed at once
      </Label>
      {s === 3 && <Travel key="pub-2" path={pubPath} label="order-placed" size="xs" duration={1.3} delay={0.4} absorb />}
      <Box x={MID_X} y={485} w={190} h={40} label="order-placed" mono labelSize="xs" tone="warning" fill="soft" show={s === 3} delay={1.6} />
      <Label x={MID_X + 150} y={485} size="xs" tone="warning" anchor="start" show={s === 3} delay={2}>
        waits
      </Label>
      {s === 4 && <Travel key="del-2" path={deliverPath} label="order-placed" size="xs" duration={1.3} delay={0.6} absorb />}
      <Label x={EM_X} y={485} size="xs" tone="success" show={s === 4} delay={2.1}>
        receipt sent, a bit later
      </Label>

      {/* step 5: what events cost */}
      <Label x={490} y={250} size="xs" tone="muted" show={s === 5} delay={0.2}>
        sync: simple, immediate, but both must be up
      </Label>
      <Label x={490} y={485} size="xs" tone="danger" show={s === 5} delay={0.6}>
        later, maybe twice, harder to trace
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'synchronous call', 'event via broker']}
        colW={[200, 340, 340]}
        rowH={62}
        rows={[
          ['answer', 'now', 'no reply, later'],
          ['callee down', 'caller fails', 'event waits'],
          ['coupling', 'both must be up', 'loose'],
          ['use for', 'payment, auth check', 'email, analytics'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Call synchronously when you need the answer to continue; publish an event for work that can happen later.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Call or event',
  steps: [
    { caption: 'A **synchronous** call: the orders service sends an HTTP request to the email service and **waits** for the reply before it carries on.', duration: 9500 },
    { caption: 'Now the email service is down. The call times out, and the **order fails**, even though the email could have been sent later. Both services had to be up at the same time.', duration: 11000 },
    { caption: 'The **asynchronous** way: orders publishes an `order-placed` event to a **message broker**, a service that stores messages and delivers them to subscribers. Orders confirms the order at once; email reads the event and sends the receipt.', duration: 12500 },
    {
      caption: 'The email service goes down again. Orders still publishes, and the order still succeeds: the event simply **waits** in the broker.',
      duration: 10500,
      checkpoint: {
        prompt: 'With events through a broker, the email service is down. What happens when a customer places an order?',
        options: ['The order fails, as before', 'The order succeeds; the event waits in the broker'],
        answer: 1,
        explanation: 'Orders only needs the broker to accept the event. The broker holds it until the email service is back.',
      },
    },
    { caption: 'Email recovers, reads the waiting event and sends the receipt, a little later than before. Nothing was lost, and orders never noticed.', duration: 10000 },
    { caption: 'Events have costs too: the effect happens **later** (eventual consistency), an event may arrive **twice** so consumers must be idempotent, and the flow is harder to trace.', duration: 11000 },
    { caption: 'Side by side: a call gives an answer now but fails when the callee is down; an event waits out failures but gives no immediate answer. Payment checks are calls; emails and analytics are events.', duration: 11500 },
    { caption: 'The interview answer: services talk by synchronous calls or by events through a broker. Call when you need the answer to continue; publish an event for work that can happen later, and make consumers idempotent.', duration: 11000 },
  ],
  Scene,
});
