'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   publisher info · topic ink · subscribers success · event copies in flight warning
 *   a slow subscriber's backlog danger · queue workers (comparison) muted
 */

const PUB: Point = [120, 405];
const TOPIC: Point = [380, 405];
const SX = 800;
const SY = [210, 340, 470, 600];
const SUBS = ['Email', 'Analytics', 'Inventory', 'Loyalty'];
const JOBS = ['send receipt', 'update charts', 'reduce stock', 'add points'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5 && s !== 2;
  const subs = s >= 4 ? 4 : 3;
  const fan = (i: number): Point[] => [[TOPIC[0] + 110, TOPIC[1]], [SX - 50, SY[i]!]];

  return (
    <>
      <SceneTitle sub="every subscriber gets its own copy">Publish/subscribe</SceneTitle>

      <NetNode kind="server" x={PUB[0]} y={PUB[1]} size={90} label="Orders" sub="publisher" tone="info" show={main} />
      <Box x={TOPIC[0]} y={TOPIC[1]} w={210} h={80} label="order-placed" sub="topic" mono labelSize="sm" tone="ink" glow={s === 0} glowTone="warning" show={main} />
      {SY.map((y, i) => (
        <NetNode key={SUBS[i]} kind="function" x={SX} y={y} size={76} tone={s === 5 && i === 1 ? 'danger' : 'success'} glow={s === 4 && i === 3} show={main && i < subs} delay={s === 4 && i === 3 ? 0.2 : 0} />
      ))}
      {SY.map((y, i) => (
        <Label key={`n${i}`} x={SX + 50} y={y - 13} anchor="start" size="sm" weight={650} show={main && i < subs} delay={s === 4 && i === 3 ? 0.2 : 0}>
          {SUBS[i]!}
        </Label>
      ))}
      {SY.map((y, i) => (
        <Label key={`j${i}`} x={SX + 50} y={y + 16} anchor="start" size="xs" tone={s === 5 && i === 1 ? 'danger' : 'faint'} show={main && i < subs} delay={s === 4 && i === 3 ? 0.2 : 0}>
          {s === 5 && i === 1 ? '3 events waiting' : JOBS[i]!}
        </Label>
      ))}

      {SY.map((y, i) => (
        <Arrow key={`sub${i}`} from={[TOPIC[0] + 110, TOPIC[1]]} to={[SX - 46, y]} tone="faint" dashed show={main && i < subs} delay={s === 4 && i === 3 ? 0.6 : 0} />
      ))}

      {/* step 0: publish */}
      {s === 0 && <Travel key="pub" path={[[PUB[0] + 50, PUB[1]], [TOPIC[0] - 105, TOPIC[1]]]} label="#7 placed" size="xs" tone="warning" absorb delay={0.3} duration={1.1} />}
      {/* step 1: fan out */}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`f1-${i}`} path={fan(i)} label="#7" size="xs" tone="warning" absorb delay={0.3} duration={1.4} />)}
      <Label x={500} y={690} size="sm" tone="success" wrap={860} show={s === 1} delay={1.8}>
        three copies: each subscriber does its own job with the same event
      </Label>

      {/* step 2: queue vs pub/sub */}
      <Swimlane x={40} y={150} w={440} h={500} title="queue" sub="each message to ONE worker" tone="muted" show={s === 2} />
      <Swimlane x={520} y={150} w={440} h={500} title="pub/sub" sub="each event to EVERY subscriber" tone="success" show={s === 2} delay={0.2} />
      {[0, 1].map((side) => (
        <Box key={`src${side}`} x={side === 0 ? 130 : 610} y={420} w={110} h={64} label={side === 0 ? 'queue' : 'topic'} mono labelSize="sm" tone="ink" show={s === 2} delay={0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <Box key={`qw${i}`} x={390} y={300 + i * 120} w={120} h={60} label={`worker ${i + 1}`} labelSize="sm" tone="muted" show={s === 2} delay={0.4} />
      ))}
      {[0, 1, 2].map((i) => (
        <Box key={`ps${i}`} x={880} y={300 + i * 120} w={140} h={60} label={SUBS[i]!} labelSize="sm" tone="success" show={s === 2} delay={0.4} />
      ))}
      {s === 2 && <Travel key="qm" path={[[185, 420], [270, 420], [270, 420], [330, 420]]} label="m" size="xs" tone="warning" absorb delay={1} duration={1} />}
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`pm${i}`} path={[[665, 420], [740, 420], [740, 300 + i * 120], [810, 300 + i * 120]]} label="e" size="xs" tone="warning" absorb delay={1} duration={1.2} />)}
      <Arrow from={[185, 420]} to={[330, 420]} tone="muted" show={s === 2} delay={0.5} />
      {[0, 1, 2].map((i) => (
        <Arrow key={`pa${i}`} from={[665, 420]} to={[800, 300 + i * 120]} tone="success" show={s === 2} delay={0.5} />
      ))}

      {/* step 4: a new subscriber joins */}
      {s === 4 && [0, 1, 2, 3].map((i) => <Travel key={`f4-${i}`} path={fan(i)} label="#8" size="xs" tone="warning" absorb delay={1.2} duration={1.4} />)}
      <Label x={330} y={560} size="sm" tone="success" wrap={440} show={s === 4} delay={2.6}>
        Orders did not change at all
      </Label>

      {/* step 5: each subscription moves at its own pace */}
      {s === 5 && [0, 2, 3].map((i) => <Travel key={`f5-${i}`} path={fan(i)} label="#9" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />)}
      {s === 5 && <Travel key="f5-slow" path={fan(1)} label="#9" size="xs" tone="warning" until={0.7} delay={0.3} duration={1.3} />}
      <Label x={330} y={560} size="sm" tone="danger" wrap={440} show={s === 5} delay={1.6}>
        Analytics is slow: only its own copies pile up
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'queue', 'pub/sub']}
        colW={[260, 310, 310]}
        rowH={66}
        rows={[
          ['one message goes to', 'one worker', 'every subscriber'],
          ['used for', 'sharing work', 'announcing events'],
          ['add a receiver', 'more throughput', 'one more reaction'],
          ['publisher knows receivers?', 'no', 'no'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A queue splits work, giving each message to one worker; pub/sub broadcasts, giving each event to every subscriber, and new subscribers join without changing the publisher.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One event, every subscriber',
  steps: [
    { caption: 'The Orders service **publishes** an event, "order #7 placed", to a **topic**: a named channel for one kind of event. Orders does not know who will read it.', duration: 9500 },
    { caption: 'Every **subscriber** of the topic gets its own copy. Email sends a receipt, Analytics updates charts, Inventory reduces stock: three different jobs triggered by one event.', duration: 11000 },
    { caption: 'Compare with a plain queue. A queue gives each message to **one** worker, to share the work. Pub/sub gives each event to **every** subscriber, so each can react in its own way.', duration: 11500 },
    {
      caption: 'A new Loyalty service wants to award points for every order.',
      duration: 7000,
      checkpoint: {
        prompt: 'What has to change in the Orders service so Loyalty also hears about new orders?',
        options: ['Add a call from Orders to Loyalty', 'Nothing: Loyalty subscribes to the topic', 'Publish every event twice'],
        answer: 1,
        explanation: 'The publisher only writes to the topic. A new service subscribes and receives the events from then on.',
      },
    },
    { caption: 'Loyalty **subscribes** to the topic, and the next event, #8, reaches all four. The publisher did not change. This loose coupling is the main reason to use pub/sub.', duration: 11000 },
    { caption: 'Each subscription keeps its own line of events. Analytics falls behind, so its copies pile up, while Email and Inventory stay current. A slow subscriber never slows the others.', duration: 11500 },
    { caption: 'Side by side: a queue splits work across workers; pub/sub copies each event to every subscriber. In both, the sender does not know who receives.', duration: 10000 },
    { caption: 'The interview answer: a queue gives each message to one worker to share work; pub/sub gives each event to every subscriber, so services react independently and new ones join without changing the publisher.', duration: 11000 },
  ],
  Scene,
});
