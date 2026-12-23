'use client';
import { Arrow, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser ink · S3 buckets info · Lambda accent · DynamoDB success
 *   data and events in flight warning · the recursion loop and failures danger
 */

const BROWSER: Point = [100, 330];
const UPLOADS: Point = [330, 330];
const FN: Point = [580, 330];
const THUMBS: Point = [860, 220];
const TABLE: Point = [860, 445];
const R = 44;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const loop = s === 5;

  return (
    <>
      <SceneTitle sub="upload, event, function, two writes">S3 → Lambda → DynamoDB</SceneTitle>

      <NetNode kind="client" x={BROWSER[0]} y={BROWSER[1]} size={80} label="browser" show={diagram} />
      <NetNode kind="storage" x={UPLOADS[0]} y={UPLOADS[1]} size={80} label="uploads" sub="S3 bucket" tone="info" glow={s === 1} show={diagram} />
      <NetNode kind="function" x={FN[0]} y={FN[1]} size={80} label="make-thumb" sub="Lambda" tone={loop ? 'danger' : 'accent'} glow={s === 2 || loop} show={diagram && s >= 2} />
      <NetNode kind="storage" x={THUMBS[0]} y={THUMBS[1]} size={80} label="thumbs" sub="S3 bucket" tone="info" glow={s === 3} show={diagram && s >= 3 && !loop} />
      <NetNode kind="db" x={TABLE[0]} y={TABLE[1]} size={80} label="photos" sub="DynamoDB" tone="success" glow={s === 4} show={diagram && s >= 4 && !loop} />

      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        Users upload photos; the app shows thumbnails. No servers to run or pay for while idle.
      </Label>

      {/* step 1: upload */}
      {s === 1 && <Travel key="up" path={[[BROWSER[0] + R, BROWSER[1]], [UPLOADS[0] - R, UPLOADS[1]]]} label="cat.jpg" size="xs" duration={1.3} delay={0.3} absorb />}
      <Label x={UPLOADS[0]} y={UPLOADS[1] - 80} size="xs" tone="muted" show={s === 1} delay={0.2}>
        presigned URL: straight to S3
      </Label>

      {/* step 2: event notification */}
      <Arrow from={[UPLOADS[0] + R, UPLOADS[1]]} to={[FN[0] - R, FN[1]]} tone="faint" label="event" labelSize="xs" show={diagram && s >= 2} />
      {s === 2 && <Travel key="ev" path={[[UPLOADS[0] + R, UPLOADS[1]], [FN[0] - R, FN[1]]]} label="new object" size="xs" duration={1.1} delay={0.4} absorb />}
      <Label x={(UPLOADS[0] + FN[0]) / 2} y={UPLOADS[1] + 100} size="xs" tone="muted" show={s === 2} delay={1.4}>
        async: S3 does not wait
      </Label>

      {/* step 3: read original, write thumbnail */}
      {s === 3 && <Travel key="get" path={[[UPLOADS[0] + R, UPLOADS[1] + 30], [FN[0] - R, FN[1] + 30]]} label="original" size="xs" duration={1.1} delay={0.2} absorb />}
      <Arrow from={[FN[0] + R, FN[1] - 20]} to={[THUMBS[0] - R, THUMBS[1]]} tone="faint" show={diagram && s >= 3 && !loop} />
      {s === 3 && <Travel key="put" path={[[FN[0] + R, FN[1] - 20], [THUMBS[0] - R, THUMBS[1]]]} label="thumb" size="xs" duration={1.1} delay={1.6} absorb />}

      {/* step 4: metadata record */}
      <Arrow from={[FN[0] + R, FN[1] + 20]} to={[TABLE[0] - R, TABLE[1]]} tone="faint" show={diagram && s >= 4 && !loop} />
      {s === 4 && <Travel key="item" path={[[FN[0] + R, FN[1] + 20], [TABLE[0] - R, TABLE[1]]]} label="photoId: u7/cat.jpg" size="xs" tone="warning" duration={1.2} delay={0.3} absorb />}
      <Label x={560} y={600} size="sm" tone="muted" show={s === 4} delay={1.6}>
        app lists photos with one query
      </Label>

      {/* step 5: the recursion trap */}
      <Arrow from={[FN[0], FN[1] + R]} to={[UPLOADS[0], UPLOADS[1] + R + 50]} bend={-0.5} tone="danger" label="writes thumb back" labelSize="xs" show={loop} delay={0.3} />
      {loop && [0, 1, 2].map((i) => <Travel key={`loop${i}`} path={[[UPLOADS[0] + R, UPLOADS[1]], [FN[0] - R, FN[1]]]} label="event again" size="xs" tone="danger" duration={0.8} delay={1 + i * 0.9} absorb />)}
      <Label x={500} y={600} size="sm" tone="danger" wrap={760} show={loop} delay={1.4}>
        Every write fires a new event: the function calls itself forever. Separate input and output.
      </Label>

      {/* step 6: failures and spikes */}
      <Table
        x={60}
        y={578}
        columns={['risk', 'guard']}
        colW={[370, 510]}
        rowH={40}
        rows={[
          ['retried / repeated event', 'idempotent: same keys, overwrite'],
          ['still failing', 'failure destination keeps it'],
          ['burst of uploads', 'cap concurrency or add SQS buffer'],
        ]}
        show={s === 6}
      />

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        S3 event → Lambda → separate output bucket + DynamoDB record. Guard against loops, duplicates, failures and spikes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From upload to thumbnail',
  steps: [
    { caption: 'The brief: users upload photos and the app shows thumbnails. We want nothing running, and nothing billed, while nobody uploads.', duration: 8000 },
    { caption: 'The browser uploads `cat.jpg` straight to an S3 **uploads** bucket, often with a **presigned URL** (a temporary upload link), so the file never touches our servers.', duration: 10000 },
    { caption: 'S3 fires an **event notification** for the new object, which invokes the Lambda function **asynchronously**: S3 hands over the event and moves on.', duration: 9500, notes: 'Object keys arrive URL-encoded in S3 events (spaces become +), so real code decodes the key before using it.' },
    { caption: 'The function reads the bucket and key from the event, downloads the original, makes a thumbnail and writes it to a **separate** `thumbs` bucket.', duration: 9500 },
    { caption: 'It also saves a metadata **item** in DynamoDB: photo id, owner, thumbnail key, size. The app lists a user\'s photos with one query.', duration: 9500 },
    {
      caption: 'The classic bug: write the thumbnail back into the **uploads** bucket. That write fires a new event, which runs the function again, which writes again: an endless, expensive **loop**.',
      duration: 12000,
      checkpoint: {
        prompt: 'What happens if the function writes its thumbnail into the same bucket that triggers it?',
        options: ['Nothing special: one thumbnail is saved', 'Each write triggers the function again, in a loop', 'S3 rejects the write'],
        answer: 1,
        explanation: 'The output is a new object in the watched bucket, so it fires another event. Keep input and output apart.',
      },
    },
    { caption: 'Async events are retried and can arrive twice, so make the function **idempotent**: the same output key and item key just overwrite. Keep failed events with a failure destination, and smooth upload bursts with a concurrency cap or an SQS queue.', duration: 13500 },
    { caption: 'The interview answer: upload to S3; its event invokes Lambda; Lambda writes the thumbnail to a separate bucket and metadata to DynamoDB, guarding against loops, duplicates, failures and spikes.', duration: 10500 },
  ],
  Scene,
});
