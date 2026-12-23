'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   publisher info · SNS topic accent-free ink box · subscribers success · message copy warning
 *   dropped / down danger · filtered out muted
 */

const PUB: Point = [110, 380];
const TOPIC: Point = [380, 380];
const SX = 810;
const SUBS = [
  { id: 'email', label: 'email', sub: 'customer inbox', y: 190 },
  { id: 'sms', label: 'SMS', sub: 'courier phone', y: 285 },
  { id: 'lambda', label: 'Lambda', sub: 'analytics', y: 380 },
  { id: 'sqs', label: 'SQS queue', sub: 'shipping', y: 475 },
  { id: 'http', label: 'HTTP endpoint', sub: 'partner API', y: 570 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const visible = (id: string) => (id === 'http' ? s >= 3 : true);
  const httpDown = s === 4;

  const subTone = (id: string): Tone => {
    if (id === 'http' && httpDown) return 'danger';
    if (s === 5 && id === 'sms') return 'muted';
    return 'success';
  };
  const copy = (id: string, y: number, delay: number, key: string, until = 1) => (
    <Travel key={key} path={[[TOPIC[0] + 110, TOPIC[1]], [SX - 82, y]]} label="o42" size="xs" tone="warning" absorb={until === 1} until={until} delay={delay} duration={1.3} />
  );

  return (
    <>
      <SceneTitle sub="publish once, every subscriber gets a copy">SNS topics</SceneTitle>

      {/* step 0: the direct-call version */}
      <NetNode kind="server" x={PUB[0]} y={PUB[1]} size={84} label="order service" sub="publisher" tone="info" show={diagram} />
      {s === 0 &&
        SUBS.slice(0, 4).map((t, i) => (
          <Travel key={`direct${t.id}`} path={[[PUB[0] + 45, PUB[1]], [250, PUB[1]], [250, t.y], [SX - 120, t.y]]} label="call" size="xs" tone="info" absorb delay={0.3 + i * 0.7} duration={1.2} />
        ))}
      <Label x={170} y={570} size="sm" tone="danger" wrap={280} show={s === 0} delay={3}>
        4 calls; a 5th consumer means new code
      </Label>

      {/* the topic */}
      <Box x={TOPIC[0]} y={TOPIC[1]} w={220} h={96} label="SNS topic" sub="order-placed" tone="ink" glow={s === 1} show={s >= 1 && diagram} />

      {SUBS.map((t) => (
        <Arrow key={`sub${t.id}`} from={[TOPIC[0] + 110, TOPIC[1]]} to={[SX - 82, t.y]} tone="faint" width="hair" show={s >= 1 && diagram && visible(t.id)} />
      ))}
      {SUBS.map((t) => (
        <Box key={t.id} x={SX + 40} y={t.y} w={240} h={70} label={t.label} sub={t.id === 'http' && httpDown ? 'down' : t.id === 'sms' && s === 5 ? 'filter: country = DE' : t.sub} labelSize="sm" tone={subTone(t.id)} fill="soft" glow={t.id === 'http' && s === 3} show={diagram && visible(t.id)} />
      ))}

      {/* step 1: publish once */}
      {s === 1 && <Travel key="pub" path={[[PUB[0] + 45, PUB[1]], [TOPIC[0] - 110, TOPIC[1]]]} label="publish o42" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      <Label x={TOPIC[0]} y={TOPIC[1] + 100} size="xs" tone="muted" show={s === 1} delay={1.4}>
        the publisher does not know who listens
      </Label>

      {/* step 2: push a copy to everyone, in parallel */}
      {s === 2 && SUBS.slice(0, 4).map((t) => copy(t.id, t.y, 0.3, `cp${t.id}`))}
      {/* step 3: a new subscriber, no publisher change */}
      {s === 3 && SUBS.map((t) => copy(t.id, t.y, 1, `cp3${t.id}`))}
      {/* step 4: endpoint down: retried, then gone */}
      {s === 4 && SUBS.slice(0, 4).map((t) => copy(t.id, t.y, 0.3, `cp4${t.id}`))}
      {s === 4 && copy('http', 570, 0.3, 'cp4http', 0.92)}
      <Label x={580} y={665} size="sm" tone="danger" wrap={820} show={s === 4} delay={1.8}>
        SNS retries for a while, then drops it: there is no inbox to read later
      </Label>
      {/* step 5: filter policy */}
      {s === 5 && SUBS.filter((t) => t.id !== 'sms').map((t) => copy(t.id, t.y, 0.3, `cp5${t.id}`))}
      <Label x={580} y={665} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        o42 has country = FR, so the SMS subscription skips it
      </Label>

      <Table
        x={60}
        y={190}
        columns={['SQS (queue)', 'SNS (topic)']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['consumers pull', 'SNS pushes'],
          ['each message to ONE consumer', 'a copy to EVERY subscriber'],
          ['stored until deleted', 'not stored for later'],
          ['buffer work', 'broadcast an event'],
        ]}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        SNS is pub/sub: a publisher sends one message to a topic and SNS pushes a copy to every subscriber. SQS stores messages for one consumer to pull; SNS broadcasts and does not store.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One publish, many copies',
  steps: [
    { caption: 'An order is placed. The customer needs an email, the courier a text, analytics an update, shipping a job. Calling all four directly means the order service must know every one of them.', duration: 12000 },
    { caption: '**SNS** (Simple Notification Service) adds a **topic**, a named channel: "order-placed". The order service **publishes** the message once to the topic and moves on.', duration: 10000 },
    {
      caption: 'SNS **pushes** a copy to every **subscriber** at the same time: email, SMS, a Lambda function, an SQS queue. One message in, many copies out: this is **fan-out**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The topic has four subscribers. The order service publishes one message. How many copies does SNS deliver?',
        options: ['One, to whichever subscriber asks first', 'Four, one to each subscriber', 'None until subscribers poll for it'],
        answer: 1,
        explanation: 'A topic broadcasts: every subscriber gets its own copy, pushed to it by SNS.',
      },
    },
    { caption: 'A partner wants the events too. Add a fifth subscription, an HTTP endpoint. The order service does not change at all; it still publishes once.', duration: 9500 },
    { caption: 'The partner endpoint is down. SNS retries for a while, then the message is gone: SNS **pushes but does not store**. Important consumers subscribe an SQS queue instead, which holds the copy until they are ready.', duration: 13000 },
    { caption: 'A **filter policy** on a subscription delivers only matching messages. The SMS subscription only wants German orders; order o42 is French, so it is skipped.', duration: 10000 },
    { caption: 'SQS vs SNS: a queue stores messages until one consumer pulls each; a topic pushes a copy to every subscriber right away and keeps nothing.', duration: 10000 },
    { caption: 'The interview answer: SNS is pub/sub. A publisher sends one message to a topic, and SNS pushes a copy to every subscriber, such as SQS, Lambda, HTTP, email or SMS. It broadcasts; SQS buffers.', duration: 11000 },
  ],
  Scene,
});
