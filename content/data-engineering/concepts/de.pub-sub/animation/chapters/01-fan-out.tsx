'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   publisher (shop) ink · topic accent · messages in flight warning
 *   subscribers info · tight coupling danger · "nothing to change" success
 */

const PUB = { x: 130, y: 405 };
const TOPIC = { x: 450, y: 405, w: 200, h: 90 };
const SUB_X = 830;
const SUBS = [
  { id: 'email', y: 200 },
  { id: 'warehouse', y: 335 },
  { id: 'analytics', y: 470 },
  { id: 'fraud', y: 605 },
];
const TOPIC_R = TOPIC.x + TOPIC.w / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const direct = s === 0;
  const subs = SUBS.filter((x) => x.id !== 'fraud' || s >= 4);
  const fan = (key: string, delay: number, slow = false) =>
    subs.map((sub, i) => (
      <Travel
        key={`${key}-${sub.id}`}
        path={[[TOPIC_R + 6, TOPIC.y], [SUB_X - 40, sub.y]]}
        until={slow && sub.id === 'analytics' ? 0.45 : 1}
        label={key}
        size="xs"
        tone="warning"
        absorb={!(slow && sub.id === 'analytics')}
        delay={delay + i * 0.12}
        duration={1}
      />
    ));

  return (
    <>
      <SceneTitle sub="one message, a copy for every subscriber">Publish/subscribe</SceneTitle>

      {/* the actors */}
      <NetNode kind="client" x={PUB.x} y={PUB.y} size={70} label="shop" sub={s === 0 ? 'knows all 3' : 'publisher'} tone={direct ? 'danger' : 'ink'} show={main} />
      {SUBS.map((sub) => (
        <NetNode key={sub.id} kind="server" x={SUB_X} y={sub.y} size={56} label={sub.id} tone="info" glow={sub.id === 'fraud' && s === 4} show={main && (sub.id !== 'fraud' || s === 4)} delay={sub.id === 'fraud' ? 0.3 : 0} />
      ))}

      {/* step 0: direct calls */}
      {SUBS.slice(0, 3).map((sub) => (
        <Arrow key={`d-${sub.id}`} from={[PUB.x + 40, PUB.y]} to={[SUB_X - 34, sub.y]} tone="danger" dashed show={direct} />
      ))}
      {direct &&
        SUBS.slice(0, 3).map((sub, i) => (
          <Travel key={`d0-${sub.id}`} path={[[PUB.x + 40, PUB.y], [SUB_X - 40, sub.y]]} label="order 7" size="xs" tone="warning" absorb delay={0.4 + i * 1.2} duration={1} />
        ))}
      <Label x={480} y={660} size="sm" tone="danger" wrap={560} show={direct} delay={3.8}>
        a fourth team means changing the shop's code
      </Label>

      {/* pub/sub wiring */}
      <Box x={TOPIC.x} y={TOPIC.y} w={TOPIC.w} h={TOPIC.h} label="orders" mono tag="topic" tone="accent" fill="soft" glow={s === 2} show={main && !direct} />
      <Arrow from={[PUB.x + 40, PUB.y]} to={[TOPIC.x - TOPIC.w / 2 - 4, TOPIC.y]} label="publish" show={main && !direct} />
      {subs.map((sub) => (
        <Arrow key={`a-${sub.id}`} from={[TOPIC_R + 4, TOPIC.y]} to={[SUB_X - 34, sub.y]} tone="info" show={main && !direct} delay={sub.id === 'fraud' ? 0.3 : 0} />
      ))}
      {s === 1 && <Travel key="p7" path={[[PUB.x + 40, PUB.y], [TOPIC.x - TOPIC.w / 2, TOPIC.y]]} label="order 7" size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      {s === 2 && fan('7', 0.3)}
      <Label x={TOPIC.x} y={TOPIC.y + 90} size="sm" tone="accent" wrap={300} show={s === 2} delay={1.4}>
        fan-out: one copy each
      </Label>
      {s === 3 && fan('8', 0.3, true)}
      <Label x={SUB_X + 44} y={SUBS[2]!.y} anchor="start" size="sm" tone="warning" show={s === 3} delay={1}>
        slow
      </Label>
      <Label x={TOPIC.x} y={TOPIC.y + 90} size="sm" tone="success" wrap={320} show={s === 3} delay={1.6}>
        email and warehouse are not held up
      </Label>
      {s === 4 && fan('9', 1)}
      <Label x={PUB.x} y={PUB.y + 120} size="sm" tone="success" show={s === 4} delay={2.2}>
        code unchanged
      </Label>

      {/* step 5: pub/sub vs work queue */}
      <Swimlane x={40} y={150} w={450} h={520} title="pub/sub" sub="every subscriber gets it" tone="accent" show={s === 5} />
      <Swimlane x={510} y={150} w={450} h={520} title="work queue" sub="one worker gets it" tone="info" show={s === 5} delay={0.15} />
      {[265, 735].map((cx, side) => (
        <g key={cx}>
          <Box x={cx} y={330} w={160} h={70} label={side === 0 ? 'topic' : 'queue'} tone={side === 0 ? 'accent' : 'info'} fill="soft" show={s === 5} delay={0.3} />
          {[-140, 0, 140].map((dx, i) => {
            const got = side === 0 || i === 1;
            return (
              <g key={dx}>
                <Arrow from={[cx, 368]} to={[cx + dx, 524]} tone={got ? (side === 0 ? 'accent' : 'info') : 'faint'} dashed={!got} show={s === 5} delay={0.4} />
                <Box x={cx + dx} y={560} w={110} h={64} label={side === 0 ? `sub ${i + 1}` : `worker ${i + 1}`} labelSize="xs" tone={got ? 'success' : 'muted'} fill={got ? 'soft' : 'surface'} show={s === 5} delay={0.3} />
                {s === 5 && got && <Travel key={`cmp-${cx}-${dx}`} path={[[cx, 368], [cx + dx, 524]]} label="m" size="xs" tone="warning" absorb delay={1 + side * 1.4} duration={0.9} />}
              </g>
            );
          })}
        </g>
      ))}

      <Table
        x={60}
        y={200}
        columns={['pub/sub', 'why it matters']}
        colW={[400, 480]}
        rowH={64}
        rows={[
          ['publish to a topic', 'publisher knows no readers'],
          ['a copy per subscriber', 'fan-out'],
          ['own pace each', 'slow one hurts no one'],
          ['add a subscriber', 'no publisher change'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.5}>
        Watch for: the message format is now a contract with readers you may never meet.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One message, many subscribers',
  steps: [
    { caption: 'A shop places order 7. Email, warehouse and analytics all need it, so the shop calls each one directly. The shop must know every receiver, and a fourth team means changing its code.', duration: 10500 },
    { caption: 'With **publish/subscribe**, the shop is a **publisher**: it sends order 7 once, to a **topic**, a named channel called `orders`. It does not know who reads it.', duration: 9500 },
    { caption: 'Each **subscriber**, a program that registered interest in `orders`, gets **its own copy**. Sending one message to many receivers like this is called **fan-out**.', duration: 9500 },
    { caption: 'Subscribers work at their own pace. Analytics is slow today, so its copy of order 8 waits. Email and warehouse get theirs straight away, and the shop is not held up.', duration: 10000 },
    {
      caption: 'A fraud team subscribes to `orders`. From the next message on it gets a copy too, and the shop\'s code does not change at all. That is **loose coupling**.',
      duration: 10000,
      checkpoint: {
        prompt: 'A new fraud service wants every order. What must change in the shop (the publisher)?',
        options: ['Add a call to the fraud service', 'Nothing: fraud subscribes to the topic', 'Publish each order twice'],
        answer: 1,
        explanation: 'The publisher only writes to the topic. Any new subscriber gets its own copy without the publisher knowing.',
      },
    },
    { caption: 'Compare a plain work queue. In pub/sub, **every** subscriber gets message m. In a work queue, m goes to just **one** of the workers, so the work is shared out instead of copied.', duration: 10500 },
    { caption: 'The interview answer: in pub/sub a publisher sends each message to a topic, and every subscriber gets its own copy. New consumers need no publisher change, and a slow subscriber does not hold up the others.', duration: 10500 },
  ],
  Scene,
});
