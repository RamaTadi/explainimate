'use client';
import { Label, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user muted · web app (producer) info · email worker (consumer) success · queue ink
 *   message in flight warning · failure danger
 */

const USER: Point = [110, 330];
const APP: Point = [290, 330];
const WORKER: Point = [880, 330];
const QX = 410;
const QY = 330;
const SLOT = 84;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const queued = s >= 2;
  const workerDown = s === 1 || s === 3 || s === 4;

  const items: { id: string; label: string; tone?: Tone }[] = c.pick({
    0: [],
    2: [{ id: 'm1', label: 'm1', tone: 'warning' as Tone }],
    3: [],
    4: ['m2', 'm3', 'm4', 'm5'].map((id) => ({ id, label: id, tone: 'warning' as Tone })),
    5: ['m3', 'm4', 'm5'].map((id) => ({ id, label: id, tone: 'warning' as Tone })),
  });

  return (
    <>
      <SceneTitle sub="the producer moves on, the consumer catches up">Message queue</SceneTitle>

      <NetNode kind="user" x={USER[0]} y={USER[1]} size={80} label="user" tone="muted" show={main} />
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={96} label="web app" sub={queued ? 'producer' : undefined} tone="info" show={main} />
      <NetNode kind="function" x={WORKER[0]} y={WORKER[1]} size={96} label="email worker" sub={queued ? (workerDown ? 'down' : 'consumer') : workerDown ? 'down' : undefined} tone={workerDown ? 'danger' : 'success'} glow={s === 5} show={main} />

      {/* steps 0-1: a direct, synchronous call */}
      {s <= 1 && <Travel key={`call${s}`} path={[[APP[0] + 55, APP[1]], [WORKER[0] - 55, WORKER[1]]]} label="send email" size="xs" tone="warning" absorb={s === 0} until={s === 1 ? 0.92 : 1} delay={0.3} duration={1.6} />}
      <Label x={USER[0]} y={USER[1] + 105} size="sm" tone="muted" show={s === 0} delay={0.6}>
        waiting…
      </Label>
      <Label x={USER[0] + 20} y={USER[1] + 105} size="sm" tone="danger" weight={650} show={s === 1} delay={1.6}>
        signup failed
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.4}>
        the user waits for the email to be sent before seeing &quot;welcome&quot;
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 1} delay={2}>
        email worker down, so a perfectly good signup fails too
      </Label>

      {/* steps 2-5: the queue in the middle */}
      <Queue items={items} x={QX} y={QY} slot={SLOT} capacity={4} label="queue: emails to send" show={queued && main} />
      {s === 2 && <Travel key="put" path={[[APP[0] + 55, APP[1]], [QX + 50, QY]]} label="m1" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {(s === 2 || s === 4) && <Travel key={`ok${s}`} path={[[APP[0] - 50, APP[1] + 20], [USER[0] + 45, USER[1] + 20]]} label="201" size="xs" tone="info" absorb delay={0.6} duration={0.6} />}
      {s === 2 && <Travel key="take" path={[[QX + 8 + SLOT / 2, QY - 60], [WORKER[0], QY - 140], [WORKER[0], WORKER[1] - 55]]} label="m1" size="xs" tone="warning" absorb delay={2} duration={1.2} />}
      <Label x={500} y={560} size="sm" tone="info" wrap={860} show={s === 2} delay={1}>
        the app drops a message in the queue and answers at once
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 3} delay={0.4}>
        the email worker goes down, and users keep signing up
      </Label>
      <Label x={500} y={560} size="sm" tone="info" wrap={860} show={s === 4} delay={1}>
        every signup still succeeds; its email waits in line
      </Label>
      {s === 5 && <Travel key="take5" path={[[QX + 8 + SLOT / 2, QY - 60], [WORKER[0], QY - 140], [WORKER[0], WORKER[1] - 55]]} label="m2" size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}
      {s === 5 && <Travel key="ack5" path={[[WORKER[0] - 55, WORKER[1] + 30], [QX + 360, QY + 90]]} label="ack" size="xs" tone="success" absorb delay={2} duration={0.8} />}
      <Label x={500} y={560} size="sm" tone="success" wrap={860} show={s === 5} delay={2.6}>
        ack received: m2 is deleted, the worker takes m3 next, at its own pace
      </Label>

      <Table
        x={60}
        y={170}
        columns={['a queue gives you', 'the cost']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['fast replies: no waiting', 'the email arrives a bit later'],
          ['survives a consumer outage', 'one more system to run'],
          ['absorbs bursts', 'a backlog to watch'],
          ['producer and consumer independent', 'harder to trace one request'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A message queue sits between a producer and a consumer: the producer adds a message and moves on, the consumer processes it at its own pace and acknowledges it, so outages and bursts no longer reach the user.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Put it in line',
  steps: [
    { caption: 'A user signs up. The web app calls the email service directly and **waits** for the welcome email to be sent before answering. The user waits too.', duration: 9500 },
    { caption: 'Now the email worker is down. The call fails, and so does the signup, even though creating the account worked. One slow or broken service drags down the one in front of it.', duration: 10500 },
    { caption: 'Put a **message queue** in between: a buffer that holds messages in order. The web app, now a **producer**, adds "email Ana" and answers 201 at once. The email worker, a **consumer**, takes the message when it is ready.', duration: 13000 },
    {
      caption: 'The email worker goes down again, and users keep signing up.',
      duration: 7000,
      checkpoint: {
        prompt: 'With the queue in place, what happens to signups while the email worker is down?',
        options: ['They fail, as before', 'They succeed; their messages wait in the queue', 'They succeed, but the emails are lost'],
        answer: 1,
        explanation: 'The producer only needs the queue to accept the message. The messages are stored until a consumer takes them.',
      },
    },
    { caption: 'Every signup still succeeds. Its message waits in the queue. The producer and the consumer no longer need to be up at the same time.', duration: 9500 },
    { caption: 'The worker comes back and takes the oldest message from the **front**. After sending the email it **acknowledges** it, an "ack" meaning "done, delete it". Only then is the message removed. The worker drains the backlog at its own pace.', duration: 13500 },
    { caption: 'What you gain: fast replies, surviving consumer outages, absorbing bursts. What you pay: work happens a little later, and there is one more system to run and a backlog to monitor.', duration: 11000 },
    { caption: 'The interview answer: a message queue decouples a producer from a consumer. The producer adds a message and moves on; the consumer processes and acknowledges it at its own pace. Typical uses: emails, image processing, order handling.', duration: 12000 },
  ],
  Scene,
});
