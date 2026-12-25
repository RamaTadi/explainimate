'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app ink · the bucket info · objects (by key) accent when in focus
 *   data in flight warning · a replaced object danger · the new object success
 * The 1 GB log size is illustrative.
 */

const APP: Point = [110, 300];
const OX = 640;
const OBJ_Y = [250, 320, 390];
const KEYS = ['cat.jpg', 'photos/2026/dog.jpg', 'logs/app.log'];

const CODE = `s3 = boto3.client("s3")
s3.put_object(Bucket="my-pics", Key=k, Body=data)
s3.get_object(Bucket="my-pics", Key=k)`;

const toBucket = (y: number): Point[] => [[APP[0] + 50, APP[1]], [OX - 170, y]];
const fromBucket = (y: number): Point[] => [[OX - 170, y + 10], [APP[0] + 50, APP[1] + 10]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5 && s !== 3;
  const nObj = c.pick({ 0: 0, 1: 1, 2: 3 });

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'a bucket holds objects', 3: 'what one object is made of', 4: 'a bucket holds objects', 6: 'what S3 is and is not for' })}>S3: Simple Storage Service</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={90} label="your app" tone="ink" show={main} />
      <Swimlane x={460} y={150} w={500} h={300} title="bucket: my-pics" sub="lives in one Region, name unique in AWS" tone="info" show={main} active={s === 0} />

      {KEYS.map((k, i) => {
        const replaced = s === 5 && i === 2;
        return (
          <Box
            key={`${k}-${replaced}`}
            x={OX + 70}
            y={OBJ_Y[i]! + 20}
            w={330}
            h={52}
            label={k}
            labelSize="sm"
            mono
            tone={replaced ? 'success' : (s === 1 && i === 0) || (s === 4 && i === 1) ? 'accent' : 'ink'}
            fill={replaced ? 'soft' : 'surface'}
            glow={replaced}
            glowTone="success"
            show={main && i < nObj}
            delay={s === 1 ? 1.4 : s === 2 ? 1.2 + (i - 1) * 0.5 : replaced ? 1.6 : 0}
            from="scale"
          />
        );
      })}

      {s === 1 && <Travel key="put1" path={toBucket(OBJ_Y[0]! + 20)} label="PUT cat.jpg" delay={0.3} duration={1.1} absorb />}
      {s === 2 && <Travel key="put2" path={toBucket(OBJ_Y[1]! + 20)} label="PUT" delay={0.2} duration={1} absorb />}
      {s === 2 && <Travel key="put3" path={toBucket(OBJ_Y[2]! + 20)} label="PUT" delay={0.7} duration={1} absorb />}
      <Label x={710} y={490} size="sm" tone="muted" wrap={480} show={s === 2} delay={1.8}>
        The slashes are just characters in the name.
      </Label>

      {s === 4 && <Travel key="get1" path={toBucket(OBJ_Y[1]! + 20)} label="GET by key" delay={0.2} duration={1} absorb />}
      {s === 4 && <Travel key="get2" path={fromBucket(OBJ_Y[1]! + 20)} label="dog.jpg" tone="warning" delay={1.4} duration={1} absorb />}

      {/* step 5: overwrite means a whole new object */}
      {s === 5 && <Travel key="put4" path={toBucket(OBJ_Y[2]! + 20)} label="PUT whole 1 GB" delay={0.3} duration={1.2} absorb />}
      <Label x={710} y={490} size="sm" tone="danger" wrap={480} show={s === 5} delay={1.8}>
        old app.log replaced as a whole: no in-place edit
      </Label>

      <CodeBlock x={60} y={540} w={880} code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [2], 4: [3], 5: [2] })} focus={s >= 1} show={main} />

      {/* step 3: anatomy of an object */}
      <Table
        x={80}
        y={180}
        columns={['part', 'example for photos/2026/dog.jpg']}
        colW={[220, 620]}
        rowH={78}
        rows={[
          ['key', 'photos/2026/dog.jpg (its full name)'],
          ['data', "the file's bytes, up to 5 TB"],
          ['metadata', 'type image/jpeg, size, date modified'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 3}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.8}>
        Bucket name + key finds exactly one object.
      </Label>

      {/* step 6: good for / not for */}
      <Table
        x={80}
        y={180}
        columns={['good fit', 'poor fit']}
        colW={[420, 420]}
        rowH={70}
        rows={[
          ['images, video, downloads', 'a database disk (edits bytes)'],
          ['backups and logs', 'a folder you mount (use EFS)'],
          ['data-lake files', 'tiny records updated often'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        Storage is effectively unlimited; you pay for what you store and the requests you make.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Buckets hold whole objects found by key, read and written over HTTP.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Whole objects, found by key',
  steps: [
    { caption: '**S3** (Simple Storage Service) stores files for you. You start by creating a **bucket**: a named container in one Region. Its name must be unique across all of AWS.', duration: 9000 },
    { caption: 'Your app sends a **PUT** request over HTTP with the file and a **key**, its full name: `cat.jpg`. S3 stores it as an **object**.', duration: 9000 },
    { caption: 'Two more uploads: `photos/2026/dog.jpg` and `logs/app.log`. The slashes look like folders, but they are only characters in the key; the bucket is one flat list of names.', duration: 11000 },
    { caption: 'One object has three parts: the **key**, the **data** (the file\'s bytes, up to 5 TB) and **metadata**, facts about the object such as its type and size.', duration: 10000 },
    { caption: 'To read, the app sends a **GET** with the bucket and key, and S3 returns the whole object. After a successful write, every later read sees the new data.', duration: 9000 },
    {
      caption: 'S3 has **no in-place edit**. To add one line to a 1 GB log, the app uploads the whole object again, and the new object replaces the old one.',
      duration: 11000,
      checkpoint: {
        prompt: 'You need to add one line to `logs/app.log`, a 1 GB object. What does your app send to S3?',
        options: ['Just the new line (append)', 'The whole updated 1 GB object', 'A small patch of the changed bytes'],
        answer: 1,
        explanation: 'S3 stores whole objects. Any change is a new PUT of the full object, which replaces the old one.',
      },
    },
    { caption: 'So S3 fits files written once and read many times: media, backups, logs, data-lake files. It is a poor disk for a database and is not a folder you mount.', duration: 10000 },
    { caption: 'The interview answer: S3 is object storage. Buckets in a Region hold objects, each a whole file plus metadata addressed by a unique key; you PUT and GET whole objects over HTTP, and storage scales without limit.', duration: 10000 },
  ],
  Scene,
});
