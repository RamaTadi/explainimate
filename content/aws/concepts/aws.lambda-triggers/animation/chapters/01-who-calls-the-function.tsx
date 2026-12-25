'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   event sources ink · the function accent · Lambda's own machinery (event queue, poller) info
 *   events / requests in flight warning · results success · errors danger
 */

const LANE = { sync: 250, async: 430, poll: 610 };
const SRC_X = 200;
const MID_X = 430;
const FN_X = 660;
const DLQ_X = 870;
const SRC_R = 40;

const HANDLER = 'def handler(event, context):\n    # event: a dict describing what happened\n    key = event["Records"][0]["s3"]["object"]["key"]\n    print("new file:", key)';

const seg = (y: number, x1: number, x2: number): Point[] => [[x1, y], [x2, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 2 && s <= 6;
  const live = (k: keyof typeof LANE) => (k === 'sync' ? s === 2 || s === 3 : k === 'async' ? s === 4 || s === 5 : s === 6);
  const dim = (k: keyof typeof LANE) => lanes && !live(k);

  return (
    <>
      <SceneTitle sub="sync, async and poll-based invocation">Who calls a Lambda function?</SceneTitle>

      {/* step 0: three sources, one function */}
      <NetNode kind="function" x={720} y={430} size={110} label="resize()" tone="accent" show={s === 0} />
      {[
        { id: 'api', y: 250, kind: 'lb' as const, label: 'API Gateway' },
        { id: 's3', y: 430, kind: 'storage' as const, label: 'S3 bucket' },
        { id: 'sqs', y: 610, kind: 'queue' as const, label: 'SQS queue' },
      ].map((v, i) => (
        <g key={v.id}>
          <NetNode kind={v.kind} x={220} y={v.y} size={80} label={v.label} show={s === 0} delay={0.3 + i * 0.3} />
          <Arrow from={[270, v.y]} to={[655, 430]} tone="faint" label="event" labelSize="xs" show={s === 0} delay={0.5 + i * 0.3} />
        </g>
      ))}

      {/* step 1: what an event is */}
      <CodeBlock x={60} y={170} w={880} lineH={46} code={HANDLER} highlight={[1, 3]} show={s === 1} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.6}>
        The event is plain JSON, arriving in Python as a dict. Its shape depends on who sent it.
      </Label>

      {/* the three lanes */}
      <Swimlane x={40} y={LANE.sync - 85} w={920} h={170} title="synchronous" tone="ink" active={live('sync')} dim={dim('sync')} show={lanes} />
      <Swimlane x={40} y={LANE.async - 85} w={920} h={170} title="asynchronous" tone="ink" active={live('async')} dim={dim('async')} show={lanes} delay={0.15} />
      <Swimlane x={40} y={LANE.poll - 85} w={920} h={170} title="poll-based" tone="ink" active={live('poll')} dim={dim('poll')} show={lanes} delay={0.3} />

      <NetNode kind="lb" x={SRC_X} y={LANE.sync} size={70} label="API Gateway" show={lanes} />
      <NetNode kind="storage" x={SRC_X} y={LANE.async} size={70} label="S3" show={lanes} />
      <NetNode kind="queue" x={SRC_X} y={LANE.poll} size={70} label="SQS queue" show={lanes} />
      {Object.entries(LANE).map(([k, y]) => (
        <NetNode key={k} kind="function" x={FN_X} y={y} size={70} label="resize()" tone="accent" show={lanes} />
      ))}
      <Box x={MID_X} y={LANE.async} w={170} h={64} label="event queue" labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Box x={MID_X} y={LANE.poll} w={170} h={64} label="poller" labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Box x={DLQ_X} y={LANE.async} w={150} h={64} label="dead-letter" sub="queue" labelSize="xs" tone="danger" fill="surface" show={s === 5} delay={2.6} />

      {/* step 2: sync success */}
      {s === 2 && <Travel key="req" path={seg(LANE.sync, SRC_X + SRC_R, FN_X - SRC_R)} label="request" size="xs" duration={1.3} delay={0.4} absorb />}
      {s === 2 && <Travel key="res" path={seg(LANE.sync, FN_X - SRC_R, SRC_X + SRC_R)} label="result" size="xs" tone="success" duration={1.3} delay={2.4} />}
      <Label x={MID_X} y={LANE.sync + 50} size="xs" tone="muted" show={s === 2} delay={0.6}>
        caller waits…
      </Label>

      {/* step 3: sync error goes back to the caller */}
      {s === 3 && <Travel key="req2" path={seg(LANE.sync, SRC_X + SRC_R, FN_X - SRC_R)} label="request" size="xs" duration={1.3} delay={0.3} absorb />}
      {s === 3 && <Travel key="err" path={seg(LANE.sync, FN_X - SRC_R, SRC_X + SRC_R)} label="error" size="xs" tone="danger" duration={1.3} delay={2} />}
      <Label x={FN_X + 60} y={LANE.sync - 40} size="xs" tone="danger" anchor="start" show={s === 3} delay={1.6}>
        raises
      </Label>
      <Label x={MID_X + 30} y={LANE.sync + 50} size="xs" tone="danger" show={s === 3} delay={3.3}>
        caller decides on retry
      </Label>

      {/* step 4: async: accepted at once */}
      {s === 4 && <Travel key="ev" path={seg(LANE.async, SRC_X + SRC_R, MID_X - 85)} label="event" size="xs" duration={1} delay={0.3} absorb />}
      {s === 4 && <Travel key="ok" path={seg(LANE.async - 26, MID_X - 85, SRC_X + SRC_R)} label="202 accepted" size="xs" tone="success" duration={0.9} delay={1.4} />}
      {s === 4 && <Travel key="ev2" path={seg(LANE.async, MID_X + 85, FN_X - SRC_R)} label="event" size="xs" duration={1} delay={2.8} absorb />}
      <Label x={MID_X} y={LANE.async + 52} size="xs" tone="muted" show={s === 4} delay={2.2}>
        S3 has already moved on
      </Label>

      {/* step 5: async retries, then the dead-letter queue */}
      {s === 5 && <Travel key="t1" path={seg(LANE.async, MID_X + 85, FN_X - SRC_R)} label="try 1" size="xs" tone="danger" duration={0.8} delay={0.2} absorb />}
      {s === 5 && <Travel key="t2" path={seg(LANE.async, MID_X + 85, FN_X - SRC_R)} label="retry 1" size="xs" tone="danger" duration={0.8} delay={1} absorb />}
      {s === 5 && <Travel key="t3" path={seg(LANE.async, MID_X + 85, FN_X - SRC_R)} label="retry 2" size="xs" tone="danger" duration={0.8} delay={1.8} absorb />}
      {s === 5 && <Travel key="dlq" path={seg(LANE.async, FN_X + SRC_R, DLQ_X - 75)} label="event" size="xs" tone="danger" duration={0.7} delay={3} absorb />}
      <Label x={MID_X} y={LANE.async + 52} size="xs" tone="danger" show={s === 5} delay={0.4}>
        Lambda retries, not S3
      </Label>

      {/* step 6: poll-based */}
      {s === 6 && <Travel key="batch" path={seg(LANE.poll, SRC_X + SRC_R, MID_X - 85)} label="batch of 3" size="xs" duration={1.1} delay={0.4} absorb />}
      {s === 6 && <Travel key="call" path={seg(LANE.poll, MID_X + 85, FN_X - SRC_R)} label="3 messages" size="xs" duration={1} delay={1.7} absorb />}
      {s === 6 && <Travel key="del" path={seg(LANE.poll + 30, FN_X - SRC_R, SRC_X + SRC_R)} label="delete" size="xs" tone="success" duration={1.4} delay={3.1} />}
      <Label x={MID_X} y={LANE.poll - 50} size="xs" tone="info" show={s === 6} delay={0.2}>
        Lambda asks the queue
      </Label>

      {/* step 7: summary */}
      <Table
        x={50}
        y={190}
        columns={['type', 'examples', 'on error']}
        colW={[170, 420, 310]}
        rowH={70}
        rows={[
          ['sync', 'API Gateway, SDK call', 'caller handles it'],
          ['async', 'S3, SNS, EventBridge', 'Lambda retries → DLQ'],
          ['poll-based', 'SQS, Kinesis, DDB Streams', 'batch retried'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={530} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        DLQ = dead-letter queue. DDB = DynamoDB. You do not choose the type per call: the event source decides it.
      </Label>

      <Label x={500} y={400} size="md" wrap={860} show={s === 8} delay={0.2}>
        Sync: the caller waits. Async: Lambda queues and retries. Poll-based: Lambda reads the queue or stream itself.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who calls the function',
  steps: [
    { caption: 'A Lambda function never runs by itself. Something must call it: an **event source** such as an API, a storage bucket or a queue.', duration: 8500 },
    { caption: 'Each call hands your **handler** an **event**: a small JSON document describing what happened, here "a file was uploaded to S3".', duration: 9000 },
    { caption: '**Synchronous**: API Gateway sends the request and **waits** until the function returns. The result goes straight back to the user.', duration: 9500 },
    { caption: 'If the function raises an error, the error goes back to the caller too. Lambda does not retry a synchronous call; the caller decides.', duration: 10000 },
    {
      caption: '**Asynchronous**: S3 hands the event to Lambda and immediately gets `202 Accepted`. Lambda keeps the event in its own queue and runs the function a moment later.',
      duration: 11500,
      checkpoint: {
        prompt: 'S3 now sends an "object uploaded" event. Does S3 wait for your function to finish?',
        options: ['Yes, it waits for the result like API Gateway', 'No: Lambda accepts the event at once and runs it later', 'S3 waits only if the function fails'],
        answer: 1,
        explanation: 'S3 invokes asynchronously. Lambda replies "accepted" at once and runs the event from its own queue.',
      },
    },
    { caption: 'If an async run fails, **Lambda itself retries** (twice by default). After that, it can send the event to a **dead-letter queue** so it is not silently lost.', duration: 11000 },
    { caption: '**Poll-based**: SQS never calls anyone. Lambda runs a **poller** that reads messages in batches, invokes the function, and deletes them only after success.', duration: 11500 },
    { caption: 'The event source decides the invocation type. Knowing which one you have tells you who waits and **who retries on error**.', duration: 9500 },
    { caption: 'The interview answer: synchronous callers wait and handle errors; asynchronous events are queued and retried by Lambda; poll-based sources are read by Lambda in batches.', duration: 10000 },
  ],
  Scene,
});
