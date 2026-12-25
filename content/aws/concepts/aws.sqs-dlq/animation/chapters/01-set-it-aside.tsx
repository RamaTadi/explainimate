'use client';
import { CodeBlock, Counter, Label, NetNode, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   main SQS queue ink (dashed lane) · worker success · healthy message warning
 *   poison message danger · DLQ / operator info
 */

const Y = 250;
const QX = 80;
const SLOT = 84;
const W: Point = [820, Y];
const DY = 540;
const FRONT: Point = [QX + 8 + SLOT / 2, Y];

const ok = (id: string) => ({ id, label: id, tone: 'warning' as Tone });
const bad = { id: 'm7', label: 'm7', tone: 'danger' as Tone };

const POLICY = `{
  "deadLetterTargetArn": "...",
  "maxReceiveCount": 3
}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = c.pick({ 0: [bad, ok('m8')], 1: [bad, ok('m8')], 2: [bad, ok('m8')], 3: [bad, ok('m8')], 4: [ok('m8'), ok('m9')], 5: [ok('m9')], 6: [ok('m9')] });
  const dlq = c.pick({ 0: [] as { id: string; label: string; tone: Tone }[], 4: [bad], 6: [] });
  const receives = c.pick({ 0: 0, 1: 9, 2: 0, 3: 3, 4: 3, 5: 3, 6: 3 });
  const take = (label: string, tone: Tone, key: string, delay: number) => (
    <Travel key={key} path={[[FRONT[0], Y - 52], [FRONT[0], 150], [W[0], 150], [W[0], W[1] - 50]]} label={label} size="xs" tone={tone} absorb delay={delay} duration={1.4} />
  );

  return (
    <>
      <SceneTitle sub="park what keeps failing, keep the rest flowing">Dead-letter queues</SceneTitle>

      <Queue items={main} x={QX} y={Y} slot={SLOT} capacity={4} label="main queue: orders" show={s <= 6} />
      <NetNode kind="function" x={W[0]} y={W[1]} size={84} label="worker" tone="success" show={s <= 6} />
      <Queue items={dlq} x={QX} y={DY} slot={SLOT} capacity={3} label="dead-letter queue (DLQ)" show={s >= 2 && s <= 6} />
      <Counter x={W[0]} y={470} value={receives} size="lg" tone={receives >= 3 ? 'danger' : 'ink'} label="m7 receives" show={(s === 1 || s === 3) } />

      {/* step 0: m7 is a poison message */}
      <Label x={FRONT[0] - 40} y={Y + 92} size="xs" tone="danger" anchor="start" show={s === 0} delay={0.6}>
        bad date: always throws
      </Label>
      {s === 0 && take('m7', 'danger', 't0', 0.4)}
      {s === 0 && <Label x={W[0]} y={W[1] + 110} size="sm" tone="danger" weight={650} delay={1.9}>error</Label>}

      {/* step 1: no DLQ: endless loop */}
      {s === 1 && [0, 1, 2].map((i) => take('m7', 'danger', `loop${i}`, 0.3 + i * 1.5))}
      <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 1} delay={1}>
        fails, reappears, fails again... until retention ends and it vanishes unseen
      </Label>

      {/* step 2: add the redrive policy */}
      <CodeBlock code={POLICY} lang="json" x={440} y={410} w={520} lineH={40} title="redrive policy (main queue)" highlight={[3]} show={s === 2} delay={0.4} />

      {/* step 3: three failed receives */}
      {s === 3 && [0, 1, 2].map((i) => take('m7', 'danger', `r${i}`, 0.3 + i * 1.5))}
      <Label x={W[0]} y={540} size="sm" tone="danger" show={s === 3} delay={4.6}>
        = maxReceiveCount
      </Label>

      {/* step 4: moved to the DLQ; healthy traffic continues */}
      {s === 4 && <Travel key="move" path={[[FRONT[0], Y + 52], [FRONT[0], DY]]} label="m7" size="xs" tone="danger" absorb glow delay={0.3} duration={1.2} />}
      {s === 4 && take('m8', 'warning', 'm8', 2)}
      <Label x={640} y={DY} size="sm" tone="info" anchor="start" wrap={330} show={s === 4} delay={1.6}>
        parked for a human, not lost
      </Label>

      {/* step 5: alarm */}
      <NetNode kind="user" x={760} y={DY} size={76} label="on-call engineer" tone="info" glow show={s === 5 || s === 6} delay={0.6} />
      <Label x={560} y={DY - 90} size="sm" tone="danger" weight={650} show={s === 5} delay={0.3}>
        alarm: DLQ not empty
      </Label>
      {/* step 6: redrive back after the fix */}
      {s === 6 && <Travel key="redrive" path={[[FRONT[0] + 30, DY - 52], [FRONT[0] + 30, Y + 52]]} label="m7 (fixed)" size="xs" tone="warning" absorb delay={0.6} duration={1.2} />}
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={s === 6} delay={1.8}>
        redrive: messages go back to the main queue and are processed
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A dead-letter queue catches messages that failed maxReceiveCount times, so a poison message is set aside instead of retried forever. Alarm on it, fix the cause, then redrive.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Set it aside',
  steps: [
    { caption: 'Message m7 is an order with a malformed date. Every time the worker receives it, the worker throws an error. A message that can never succeed is called a **poison message**.', duration: 10500 },
    { caption: 'The worker never deletes m7, so after each visibility timeout it reappears and fails again. Without help it cycles like this until the queue\'s retention period ends, then disappears without anyone noticing.', duration: 12000 },
    { caption: 'Add a **dead-letter queue** (DLQ): an ordinary SQS queue for failed messages. A **redrive policy** on the main queue names it and sets **maxReceiveCount**: here, 3 receives.', duration: 11000 },
    { caption: 'SQS counts how many times m7 has been received. Receive 1 fails, receive 2 fails, receive 3 fails. The count reaches maxReceiveCount.', duration: 10000 },
    {
      caption: 'Instead of handing m7 out again, SQS **moves** it to the DLQ. The worker goes straight on to m8: healthy messages are no longer stuck behind the poison one.',
      duration: 11000,
      checkpoint: {
        prompt: 'm7 has now been received 3 times without a delete, and maxReceiveCount is 3. What does SQS do with it?',
        options: ['Deletes it', 'Moves it to the dead-letter queue', 'Keeps retrying it forever'],
        answer: 1,
        explanation: 'Once the receive count reaches maxReceiveCount, SQS moves the message to the DLQ named in the redrive policy.',
      },
    },
    { caption: 'A DLQ only helps if someone looks at it. Put an **alarm** on it: any message there means a bug or bad data. The engineer inspects m7 and fixes the cause.', duration: 10000 },
    { caption: 'Then **redrive**: move the messages from the DLQ back to the main queue, where they are processed normally. Pick maxReceiveCount with care: too low and a brief glitch sends good messages to the DLQ.', duration: 12000 },
    { caption: 'The interview answer: a DLQ catches messages that failed maxReceiveCount times, so one poison message is parked for inspection instead of being retried forever, while the rest keep flowing.', duration: 10000 },
  ],
  Scene,
});
