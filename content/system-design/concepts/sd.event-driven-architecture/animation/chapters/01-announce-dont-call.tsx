'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the orders service ink · the event broker info · reacting services muted (accent when they react)
 *   events in flight warning · a direct call that couples services danger · a newly added subscriber success
 */

const ORD: [number, number] = [140, 400];
const BRK: [number, number] = [440, 400];
const SUB_X = 800;
const SUBS = [
  { k: 'pay', label: 'payments', y: 210 },
  { k: 'inv', label: 'inventory', y: 340 },
  { k: 'mail', label: 'email', y: 470 },
  { k: 'ana', label: 'analytics', y: 600 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const direct = s <= 1;
  const broker = s >= 2 && s <= 5;
  const shown = (k: string) => (k === 'ana' ? s === 1 || (s >= 4 && s <= 5) : s <= 5);
  const subTone = (k: string): Tone => {
    if (s === 3 && k === 'mail') return 'danger';
    if (k === 'ana' && s === 1) return 'danger';
    if (k === 'ana' && s >= 4) return 'success';
    if (s === 5 && k === 'pay') return 'accent';
    return 'muted';
  };

  return (
    <>
      <SceneTitle sub="announce what happened; let others react">Event-driven architecture</SceneTitle>

      <Box x={ORD[0]} y={ORD[1]} w={200} h={80} label="orders" sub="order placed" tone="ink" fill="surface" show={s <= 5} />

      {SUBS.map((x) => (
        <Box key={x.k} x={SUB_X} y={x.y} w={210} h={74} label={x.label} tone={subTone(x.k)} fill="soft" dashed={s === 3 && x.k === 'mail'} glow={(x.k === 'ana' && s === 4) || (x.k === 'pay' && s === 5)} glowTone={x.k === 'ana' ? 'success' : 'accent'} show={shown(x.k)} />
      ))}

      {/* direct calls: orders knows and waits on everybody */}
      {SUBS.map((x) => (
        <Arrow key={`d-${x.k}`} from={[ORD[0] + 100, ORD[1]]} to={[SUB_X - 108, x.y]} tone={x.k === 'ana' ? 'danger' : 'ink'} label={x.k === 'pay' ? 'call, wait' : undefined} labelSize="xs" show={direct && shown(x.k)} delay={x.k === 'ana' ? 0.6 : 0} />
      ))}
      <Label x={ORD[0]} y={520} size="xs" tone="danger" wrap={240} show={s === 0} delay={0.8}>
        email down → order fails
      </Label>
      <Label x={ORD[0]} y={530} size="xs" tone="danger" wrap={240} show={s === 1} delay={1}>
        new feature → edit orders code again
      </Label>

      {/* the broker version */}
      <Box x={BRK[0]} y={BRK[1]} w={190} h={420} label="event broker" sub="topic: orders" tone="info" fill="soft" show={broker} />
      <Arrow from={[ORD[0] + 100, ORD[1]]} to={[BRK[0] - 96, BRK[1]]} tone="info" label="publish" labelSize="xs" show={broker} />
      {SUBS.map((x) => (
        <Arrow key={`b-${x.k}`} from={[BRK[0] + 96, x.y]} to={[SUB_X - 108, x.y]} tone="info" dashed={s === 3 && x.k === 'mail'} show={broker && shown(x.k)} delay={x.k === 'ana' && s === 4 ? 0.4 : 0} />
      ))}
      {s >= 2 && s <= 4 && <Travel key={`pub${s}`} path={[[ORD[0] + 100, ORD[1]], [BRK[0], BRK[1]]]} label="OrderPlaced" size="xs" tone="warning" absorb duration={1} />}
      {s >= 2 &&
        s <= 4 &&
        SUBS.filter((x) => shown(x.k) && !(s === 3 && x.k === 'mail')).map((x, i) => (
          <Travel key={`fan${s}-${x.k}`} path={[[BRK[0] + 96, x.y], [SUB_X - 108, x.y]]} label="OrderPlaced" size="xs" tone="warning" absorb delay={1.2 + i * 0.15} duration={0.8} />
        ))}
      <Label x={ORD[0]} y={490} size="xs" tone="muted" wrap={240} show={s === 2} delay={0.4}>
        does not know who listens
      </Label>
      <Label x={SUB_X} y={530} size="xs" tone="danger" show={s === 3} delay={1.4}>
        down: event waits in the broker
      </Label>
      <Label x={ORD[0]} y={490} size="xs" tone="success" wrap={240} show={s === 3} delay={1}>
        order still succeeds
      </Label>
      <Label x={SUB_X} y={660} size="xs" tone="success" show={s === 4} delay={2}>
        just subscribed; orders unchanged
      </Label>

      {/* chains of events */}
      {s === 5 && <Travel key="paid" path={[[SUB_X - 50, 172], [SUB_X - 50, 150], [BRK[0], 150], [BRK[0], 200]]} label="PaymentSucceeded" size="xs" tone="warning" absorb duration={1.6} delay={0.4} />}
      <Label x={500} y={700} size="sm" tone="muted" wrap={880} show={s === 5} delay={2}>
        payments reacts, then announces its own event; shipping can react to that one
      </Label>

      <Table
        x={40}
        y={170}
        columns={['you gain', 'you pay']}
        colW={[460, 460]}
        rowH={70}
        rows={[
          ['new consumers, no edits', 'flow harder to follow'],
          ['slow consumer blocks no one', 'results arrive later'],
          ['services scale separately', 'consumers must dedupe'],
        ]}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        Use events for side effects that may happen later; use a direct call when the caller needs the answer now.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Announce, then react',
  steps: [
    { caption: 'When an order is placed, the orders service **calls** payments, inventory and email one by one and waits for each. It must know them all, and if email is down, placing the order fails.', duration: 11500 },
    { caption: 'A new team wants analytics on every order. With direct calls, someone must edit and redeploy the orders service to add one more call. Every new reaction couples orders to another service.', duration: 11000 },
    { caption: '**Event-driven** version: orders publishes one **event**, a record of a fact that happened, `OrderPlaced`, to an **event broker**. Every service that subscribed gets a copy. Orders does not know who is listening.', duration: 12500 },
    {
      caption: 'The email service is down when `OrderPlaced` is published. The order still succeeds and the others react. The event waits in the broker, and email sends the receipt when it comes back.',
      duration: 12000,
      checkpoint: {
        prompt: 'Email is down when OrderPlaced is published. What happens to the order?',
        options: ['It fails, like with direct calls', 'It succeeds; email catches up later', 'The event is lost'],
        answer: 1,
        explanation: 'Orders only hands the event to the broker. The broker keeps it until email is back, so one consumer being down does not block the producer.',
      },
    },
    { caption: 'Analytics now just **subscribes** to the topic and starts receiving `OrderPlaced`. Nobody touched the orders service. New reactions are added at the edges.', duration: 10500 },
    { caption: 'Services react and announce in turn: payments reacts to `OrderPlaced` and publishes `PaymentSucceeded`, which shipping can react to. Events are named in the past tense because they are facts.', duration: 11500 },
    { caption: 'The trade-offs. You gain loose coupling, resilience and independent scaling. You pay with a flow spread across services, results that arrive a little later, and consumers that must handle duplicates.', duration: 12000 },
    { caption: 'The interview answer: in event-driven architecture services publish events about what happened, and other services subscribe and react, so the producer never calls or even knows them. It decouples and absorbs failures, at the cost of harder tracing and eventual consistency.', duration: 12500 },
  ],
  Scene,
});
