'use client';
import { Box, CodeBlock, Counter, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   event source (S3) muted · Lambda's event queue ink · function success · event in flight warning
 *   failure / double charge danger · DLQ info · payment service ink
 */

const Y = 230;
const SRC = 100;
const EQ = 330;
const FN = 580;
const DLQ = 860;

const CODE = `def handler(event, context):
    order_id = event["order_id"]
    payments.charge(order_id, event["amount"],
                    idempotency_key=order_id)
    send_receipt(order_id)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const failing = s >= 1 && s <= 3;
  const fnTone: Tone = failing ? 'danger' : 'success';
  const attempts = c.pick({ 0: 0, 1: 1, 2: 3 });
  const charges = c.pick({ 4: 2, 5: 1 });

  return (
    <>
      <SceneTitle sub="async failures are retried, then parked; repeats must be harmless">Lambda retries and idempotency</SceneTitle>

      <NetNode kind="storage" x={SRC} y={Y} size={80} label="S3 upload" sub="async source" tone="muted" show={s <= 5} />
      <Box x={EQ} y={Y} w={210} h={84} labelSize="sm" label="event queue" sub="inside Lambda" tone="ink" dashed show={s <= 3} />
      <NetNode kind="function" x={FN} y={Y} size={84} label="handler" sub={failing ? 'error' : undefined} tone={fnTone} show={s <= 5} />
      <NetNode kind="queue" x={DLQ} y={Y} size={80} label="DLQ" sub="SQS queue" tone="info" glow={s === 3} show={s >= 2 && s <= 3} />

      {/* step 0: S3 hands over the event and gets "accepted" right away */}
      {s === 0 && <Travel key="ev0" path={[[SRC + 45, Y], [EQ - 95, Y]]} label="event" size="xs" tone="warning" absorb delay={0.3} duration={0.9} />}
      {s === 0 && <Travel key="acc0" path={[[EQ - 95, Y + 34], [SRC + 45, Y + 34]]} label="202 accepted" size="xs" tone="muted" absorb delay={1.4} duration={0.9} />}
      {s === 0 && <Travel key="run0" path={[[EQ + 95, Y], [FN - 48, Y]]} label="event" size="xs" tone="warning" absorb delay={2.6} duration={0.8} />}

      {/* steps 1-3: attempts over time (wait times approximate) */}
      <Timeline
        x={40}
        y={450}
        w={920}
        laneH={72}
        labelW={170}
        domain={[0, 4]}
        ticks={[0, 1, 2, 3, 4]}
        tickFormat={(v) => `${v} min`}
        lanes={[
          {
            id: 'try',
            label: 'attempts',
            segments: [
              { start: 0, end: 0.35, tone: 'danger', label: '1' },
              { start: 1.35, end: 1.7, tone: 'danger', label: '2' },
              { start: 3.7, end: 4, tone: 'danger', label: '3' },
            ],
          },
        ]}
        until={c.pick({ 1: 0.4, 2: 4 })}
        show={failing}
      />
      {s === 1 && <Travel key="ev1" path={[[EQ + 95, Y], [FN - 48, Y]]} label="try 1" size="xs" tone="warning" absorb delay={0.3} duration={0.8} />}
      <Counter x={FN} y={Y + 140} value={attempts} size="md" tone="danger" label="attempts" show={failing} />
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 2} delay={0.6}>
        Lambda waits longer before each retry (about 1, then 2 minutes)
      </Label>
      {s === 3 && <Travel key="dlq" path={[[FN + 48, Y], [DLQ - 45, Y]]} label="event" size="xs" tone="warning" glow absorb delay={0.4} duration={1} />}
      <Label x={500} y={630} size="sm" tone="info" wrap={880} show={s === 3} delay={1.6}>
        no DLQ or failure destination configured? the event is simply dropped
      </Label>

      {/* steps 4-5: the double charge and the idempotency key */}
      <NetNode kind="server" x={860} y={Y} size={80} label="payment service" tone="ink" show={s === 4 || s === 5} />
      {(s === 4 || s === 5) && <Travel key={`c1-${s}`} path={[[FN + 48, Y - 20], [860 - 45, Y - 20]]} label="charge o42" size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      <Label x={FN} y={Y + 110} size="sm" tone="danger" weight={650} show={s === 4 || s === 5} delay={1.4}>
        receipt email crashes
      </Label>
      {(s === 4 || s === 5) && <Travel key={`c2-${s}`} path={[[FN + 48, Y + 20], [860 - 45, Y + 20]]} label="retry: charge o42" size="xs" tone="warning" absorb delay={2.6} duration={1.1} />}
      <Counter x={860} y={Y + 150} value={charges} size="lg" tone={s === 4 ? 'danger' : 'success'} label="customer charged" show={s === 4 || s === 5} delay={3.6} />
      <CodeBlock code={CODE} x={40} y={430} w={680} lineH={40} highlight={[4]} focus show={s === 5} delay={0.2} />
      <Label x={860} y={Y + 280} size="sm" tone="success" wrap={240} show={s === 5} delay={4}>
        same key: repeat ignored
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        A failed async Lambda is retried twice, then sent to a DLQ or failure destination, or dropped. Retries rerun the handler, so make it idempotent with a unique key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Retry, park, dedupe',
  steps: [
    { caption: 'S3 invokes the function **asynchronously**: it hands over the event and gets "202 accepted" at once. Lambda keeps the event in its own internal queue and then runs the handler.', duration: 11000 },
    { caption: 'The handler throws an error. Nobody is waiting for the answer, so S3 never learns about it. Lambda itself takes responsibility for trying again.', duration: 9500 },
    { caption: 'By default Lambda retries **twice more**, waiting longer before each retry. Here all three attempts fail. (A synchronous caller such as API Gateway would instead get the error back, and Lambda would not retry.)', duration: 13000 },
    {
      caption: 'After the last attempt, Lambda sends the event to the **dead-letter queue** (DLQ), here an SQS queue, or to another failure destination. There it waits for someone to inspect and replay it.',
      duration: 12000,
      checkpoint: {
        prompt: 'All three attempts failed and a DLQ is configured. Where does the event go?',
        options: ['Lambda retries it forever', 'It goes to the dead-letter queue', 'It is returned to S3'],
        answer: 1,
        explanation: 'After the retries are used up, Lambda sends the event to the DLQ or failure destination; with none configured it is dropped.',
      },
    },
    { caption: 'Now the catch. A handler charges the card, then the receipt email crashes. Lambda retries the **whole handler**, so the charge runs again: the customer pays twice. Async events can even arrive twice with no error at all.', duration: 14000 },
    { caption: 'Make the handler **idempotent**: running it twice for one event has the same effect as once. The order ID is the **idempotency key**; the payment service sees the same key and ignores the repeat.', duration: 13000 },
    { caption: 'The interview answer: a failed async invocation is retried twice by default, then goes to a DLQ or failure destination, or is dropped if none is set. Because handlers can run more than once, make them idempotent.', duration: 11000 },
  ],
  Scene,
});
