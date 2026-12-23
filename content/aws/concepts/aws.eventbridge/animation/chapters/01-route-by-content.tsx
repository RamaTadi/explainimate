'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producers info · event bus ink · rules ink (matching rule success) · targets success
 *   event in flight warning · unmatched event muted · schedule info
 */

const SRC_X = 100;
const BUS_X = 300;
const RULE_X = 560;
const TGT_X = 880;
const ROWS = [250, 410, 570];
const SOURCES = [
  { label: 'orders app', y: 250 },
  { label: 'payments app', y: 410 },
  { label: 'AWS services', y: 570 },
];
const RULES = [
  { label: 'rule 1', pattern: 'detail-type = OrderPlaced', target: 'email Lambda', kind: 'function' as const },
  { label: 'rule 2', pattern: 'detail-type = PaymentFailed', target: 'alert SNS', kind: 'cloud' as const },
  { label: 'rule 3', pattern: 'detail.country = DE', target: 'tax SQS queue', kind: 'queue' as const },
];

const EVENT = `{
  "source": "shop.orders",
  "detail-type": "OrderPlaced",
  "detail": { "orderId": 42, "country": "DE" }
}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s >= 1 && s <= 5;
  const lit: number[] = c.pick({ 0: [], 3: [0], 4: [0, 2], 5: [] });

  const send = (srcY: number, ruleY: number | null, label: string, key: string, delay = 0.3) => (
    <Travel key={key} path={ruleY === null ? [[SRC_X + 40, srcY], [BUS_X - 75, srcY], [BUS_X, srcY]] : [[SRC_X + 40, srcY], [BUS_X - 75, srcY], [BUS_X + 75, ruleY], [RULE_X - 140, ruleY]]} label={label} size="xs" tone={ruleY === null ? 'muted' : 'warning'} absorb delay={delay} duration={1.6} />
  );
  const deliver = (i: number, key: string, delay: number, label: string) => (
    <Travel key={key} path={[[RULE_X + 140, ROWS[i]!], [TGT_X - 40, ROWS[i]!]]} label={label} size="xs" tone="warning" absorb delay={delay} duration={0.9} />
  );

  return (
    <>
      <SceneTitle sub="rules match on content and route to targets">EventBridge</SceneTitle>

      {/* step 0: what an event looks like */}
      <CodeBlock code={EVENT} lang="json" x={120} y={240} w={760} lineH={44} title="an event" highlight={c.pick({ 0: [3, 4] })} show={s === 0} />

      {SOURCES.map((p) => (
        <NetNode key={p.label} kind="server" x={SRC_X} y={p.y} size={70} label={p.label} tone="info" show={diagram} />
      ))}
      <Box x={BUS_X} y={410} w={150} h={440} label="event bus" labelSize="sm" tone="ink" show={diagram} />
      {RULES.map((r, i) => (
        <Box key={r.label} x={RULE_X} y={ROWS[i]!} w={280} h={86} label={r.label} sub={r.pattern} labelSize="sm" tone={lit.includes(i) ? 'success' : 'ink'} glow={lit.includes(i)} glowTone="success" show={diagram && s >= 2} />
      ))}
      {RULES.map((r, i) => (
        <NetNode key={r.target} kind={r.kind} x={TGT_X} y={ROWS[i]!} size={70} label={r.target} tone="success" show={diagram && s >= 2} />
      ))}

      {/* step 1: producers put events on the bus */}
      {s === 1 && SOURCES.map((p, i) => send(p.y, null, 'event', `put${i}`, 0.3 + i * 0.5))}
      {/* step 3: OrderPlaced FR -> rule 1 only */}
      {s === 3 && send(250, 250, 'OrderPlaced FR', 'e1')}
      {s === 3 && deliver(0, 'e1d', 2, 'FR')}
      {/* step 4: OrderPlaced DE -> rules 1 and 3 */}
      {s === 4 && send(250, 250, 'OrderPlaced DE', 'e3a')}
      {s === 4 && send(250, 570, 'OrderPlaced DE', 'e3b')}
      {s === 4 && deliver(0, 'e3c', 2, 'DE')}
      {s === 4 && deliver(2, 'e3d', 2, 'DE')}
      {/* step 5: no rule matches */}
      {s === 5 && send(250, null, 'UserLoggedIn', 'e4')}
      <Label x={BUS_X} y={670} size="sm" tone="muted" show={s === 5} delay={1.8}>
        no rule matches: ignored
      </Label>

      {/* step 6: a schedule */}
      <NetNode kind="cpu" x={200} y={380} size={100} label="schedule" sub="cron(0 2 * * ? *)" tone="info" glow show={s === 6} />
      <NetNode kind="function" x={780} y={380} size={100} label="nightly report" tone="success" show={s === 6} />
      {s === 6 && <Travel key="cron" path={[[260, 380], [720, 380]]} label="every day 02:00" size="xs" tone="warning" absorb delay={0.6} duration={1.4} />}

      <Table
        x={60}
        y={190}
        columns={['SNS topic', 'EventBridge bus']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['every subscriber gets a copy', 'rules route by content'],
          ['your own messages', '+ AWS and SaaS events'],
          ['top throughput, low delay', 'a bit more delay'],
          ['no replay', 'archive and replay'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        EventBridge is an event bus: producers put JSON events on it, rules with event patterns match on content and route each event to targets. It also runs schedules.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Route by content',
  steps: [
    { caption: 'An **event** is a small JSON record saying "something happened". It names its `source`, its `detail-type`, and carries a `detail` object with the data.', duration: 10000 },
    { caption: '**EventBridge** gives you an **event bus**. Your apps, and AWS services themselves, put events on it. A producer never knows who, if anyone, will react.', duration: 10000 },
    { caption: 'On the bus sit **rules**. Each rule has an **event pattern**, a JSON shape of values to match, and one or more **targets**: a Lambda function, an SNS topic, an SQS queue.', duration: 11000 },
    { caption: 'An OrderPlaced event from France arrives. Only rule 1 matches its detail-type, so only the email Lambda gets it.', duration: 9000 },
    {
      caption: 'An OrderPlaced event from Germany: rule 1 matches the type **and** rule 3 matches `detail.country`. Both targets receive it. Routing is decided by the event\'s content.',
      duration: 12000,
      checkpoint: {
        prompt: 'An OrderPlaced event with country DE arrives. Which targets receive it?',
        options: ['Only the email Lambda (first match wins)', 'The email Lambda and the tax queue', 'All three targets'],
        answer: 1,
        explanation: 'Every rule is checked independently; rules 1 and 3 both match, rule 2 (PaymentFailed) does not.',
      },
    },
    { caption: 'A UserLoggedIn event matches no rule. It is simply ignored; that is not an error.', duration: 7000 },
    { caption: 'EventBridge can also fire on a **schedule**: a cron expression such as "every day at 02:00" invokes a Lambda function. This is the standard serverless way to run a job on a timetable.', duration: 11000 },
    { caption: 'EventBridge vs SNS: SNS copies every message to all subscribers, fast and at huge volume. EventBridge routes by content, receives AWS and SaaS events, and can archive and replay them.', duration: 11000 },
    { caption: 'The interview answer: EventBridge is an event bus. Rules with event patterns match events on their content and route them to targets; it also runs schedules. Use SNS for plain high-volume fan-out.', duration: 11000 },
  ],
  Scene,
});
