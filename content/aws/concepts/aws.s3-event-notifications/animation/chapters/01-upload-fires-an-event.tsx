'use client';
import { Box, Counter, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user muted · S3 bucket info · notification rule ink · destinations success
 *   event in flight warning · file data ink-muted · loop / no match danger
 */

const USER: Point = [100, 340];
const BUCKET: Point = [320, 340];
const LAMBDA: Point = [820, 230];
const SQS: Point = [820, 390];
const SNS: Point = [820, 550];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const loop = s === 5;
  const rule = c.pick({ 0: '', 1: 'created · uploads/ · .jpg → Lambda' });
  const loops = c.pick({ 5: 6, 6: 1 });
  const lambdaTone: Tone = loop ? 'danger' : 'success';

  const upload = (name: string, key: string, delay = 0.3) => (
    <Travel key={key} path={[[USER[0] + 40, USER[1]], [BUCKET[0] - 50, BUCKET[1]]]} label={name} size="xs" tone="muted" absorb delay={delay} duration={1} />
  );
  const fire = (to: Point, key: string, delay: number, label = 'event') => (
    <Travel key={key} path={[[BUCKET[0] + 50, BUCKET[1]], [620, BUCKET[1]], [620, to[1]], [to[0] - 48, to[1]]]} label={label} size="xs" tone="warning" absorb delay={delay} duration={1.2} />
  );

  return (
    <>
      <SceneTitle sub="a change in a bucket triggers code">S3 event notifications</SceneTitle>

      <NetNode kind="user" x={USER[0]} y={USER[1]} size={72} label="user" tone="muted" show={diagram} />
      <NetNode kind="storage" x={BUCKET[0]} y={BUCKET[1]} size={96} label="S3 bucket" tone="info" show={diagram} />
      <Box x={BUCKET[0]} y={BUCKET[1] + 150} w={540} h={64} label={rule} labelSize="sm" mono tone="ink" dashed show={diagram && s >= 1} />
      <Label x={BUCKET[0]} y={BUCKET[1] + 200} size="xs" tone="muted" show={diagram && s >= 1}>
        notification: event type · prefix · suffix → destination
      </Label>

      <NetNode kind="function" x={LAMBDA[0]} y={LAMBDA[1]} size={84} label="thumbnail Lambda" tone={lambdaTone} glow={s === 2} show={diagram && s >= 1} />
      <NetNode kind="queue" x={SQS[0]} y={SQS[1]} size={84} label="SQS queue" tone="success" show={s === 3} />
      <NetNode kind="cloud" x={SNS[0]} y={SNS[1]} size={84} label="SNS topic" tone="success" show={s === 3} />

      {/* step 0: by default, an upload just stores the file */}
      {s === 0 && upload('cat.jpg', 'u0')}
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.4}>
        by default S3 only stores the object; nothing else runs
      </Label>

      {/* step 2: upload -> event -> Lambda fetches the file */}
      {s === 2 && upload('uploads/cat.jpg', 'u2')}
      {s === 2 && fire(LAMBDA, 'f2', 1.4, 'bucket + key')}
      {s === 2 && <Travel key="get2" path={[[LAMBDA[0] - 48, LAMBDA[1] + 30], [620, LAMBDA[1] + 30], [620, BUCKET[1] - 20], [BUCKET[0] + 50, BUCKET[1] - 20]]} label="GetObject" size="xs" tone="ink" absorb delay={3} duration={1.2} />}
      <Label x={500} y={630} size="sm" tone="warning" wrap={860} show={s === 2} delay={2.6}>
        the event names the bucket and key; the function fetches the file itself
      </Label>

      {/* step 3: other destinations */}
      {s === 3 && fire(SQS, 'f3q', 0.4)}
      {s === 3 && fire(SNS, 'f3s', 0.6)}
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={s === 3} delay={1.8}>
        SQS buffers work for workers; SNS lets several systems react
      </Label>

      {/* step 4: filter does not match */}
      {s === 4 && upload('uploads/notes.txt', 'u4')}
      <Label x={500} y={630} size="sm" tone="danger" wrap={860} show={s === 4} delay={1.4}>
        suffix is not .jpg: no event is sent
      </Label>

      {/* step 5: the loop */}
      {s === 5 && fire(LAMBDA, 'f5', 0.2)}
      {s === 5 && <Travel key="w5" path={[[LAMBDA[0] - 48, LAMBDA[1] + 30], [620, LAMBDA[1] + 30], [620, BUCKET[1] - 20], [BUCKET[0] + 50, BUCKET[1] - 20]]} label="uploads/cat-thumb.jpg" size="xs" tone="danger" absorb delay={1.4} duration={1.2} />}
      {s === 5 && fire(LAMBDA, 'f5b', 2.8)}
      <Counter x={LAMBDA[0]} y={LAMBDA[1] - 100} value={loops} size="md" tone={loop ? 'danger' : 'success'} label="runs" show={s === 5 || s === 6} delay={0.4} />

      {/* step 6: write elsewhere */}
      {s === 6 && fire(LAMBDA, 'f6', 0.2)}
      {s === 6 && <Travel key="w6" path={[[LAMBDA[0] - 48, LAMBDA[1] + 30], [620, LAMBDA[1] + 30], [620, BUCKET[1] - 20], [BUCKET[0] + 50, BUCKET[1] - 20]]} label="thumbnails/cat.jpg" size="xs" tone="success" absorb delay={1.4} duration={1.2} />}
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={s === 6} delay={2.8}>
        thumbnails/ does not match the uploads/ filter: one run, done
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        S3 event notifications fire on object changes, filtered by prefix and suffix, and send an event naming the bucket and key to Lambda, SQS or SNS. Write output elsewhere to avoid a loop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Upload fires an event',
  steps: [
    { caption: 'A user uploads cat.jpg to an S3 bucket. By default S3 just stores the object. No code runs, nobody is told.', duration: 8000 },
    { caption: 'Add an **event notification** to the bucket: which **event type** counts (object created), an optional **prefix** and **suffix** filter (`uploads/`, `.jpg`), and a **destination**, here a Lambda function.', duration: 12000 },
    { caption: 'Now an upload to `uploads/cat.jpg` makes S3 send an **event** to the function. The event is JSON naming the bucket and key, not the image itself, so the function fetches the file with GetObject.', duration: 12500 },
    { caption: 'The destination can also be an **SQS queue**, to buffer work for a pool of workers, or an **SNS topic**, so several systems react to the same upload. You can also forward all bucket events to EventBridge.', duration: 12000 },
    { caption: 'A user uploads `uploads/notes.txt`. The suffix filter wants `.jpg`, so no event is sent at all.', duration: 7500 },
    {
      caption: 'The classic trap: the function writes its thumbnail to `uploads/cat-thumb.jpg`. That is a new upload matching the filter, so it triggers the function again, and again: an **endless loop** that runs up the bill.',
      duration: 13000,
      checkpoint: {
        prompt: 'The thumbnail function saves its output as uploads/cat-thumb.jpg in the same bucket. What happens?',
        options: ['It runs once, as intended', 'The write triggers the function again, in a loop', 'S3 rejects the write'],
        answer: 1,
        explanation: 'The output is itself an object-created event matching uploads/ and .jpg, so every run triggers another run.',
      },
    },
    { caption: 'The fix: write output to a prefix the filter does not match, such as `thumbnails/`, or to a separate bucket. Delivery is at-least-once, so also keep the handler safe to repeat.', duration: 11000 },
    { caption: 'The interview answer: an S3 event notification sends an event with the bucket and key to Lambda, SQS or SNS when objects change, filtered by prefix and suffix. Never write output where it re-triggers the function.', duration: 11000 },
  ],
  Scene,
});
