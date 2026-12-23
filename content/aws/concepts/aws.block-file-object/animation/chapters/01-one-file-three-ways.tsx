'use client';
import { Arrow, Box, Cells, Dim, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   block lane info · file lane success · object lane warning (the bucket) · servers/clients ink
 *   the file's pieces accent · data in flight warning · a costly whole re-upload danger
 * Steps: 0 one file, three shapes · 1 block · 2 edit one block · 3 file · 4 object
 *        5 checkpoint: change one byte · 6 whole re-upload · 7 pick one · 8 summary
 */

const BX = 190;
const FX = 500;
const OX = 810;
const DISK0 = ['', 'q1', 'q2', ''];
const DISK1 = ['', '', 'q3', ''];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7;
  const focus = c.pick<string>({ 0: 'all', 1: 'block', 3: 'file', 4: 'object', 7: 'all' });
  const dimOf = (k: string) => focus !== 'all' && focus !== k;
  const edited = s >= 2;

  return (
    <>
      <SceneTitle sub="who can reach it, how you change it, how far it scales">Block vs file vs object</SceneTitle>

      {/* block */}
      <Swimlane x={40} y={150} w={300} h={530} title="block" sub="AWS: EBS" tone="info" active={focus === 'block'} dim={dimOf('block')} show={main} />
      <Dim when={dimOf('block')}>
        <NetNode kind="server" x={BX} y={300} size={80} label="one server" tone="ink" show={main} />
        <Arrow from={[BX, 375]} to={[BX, 410]} tone="muted" show={main} />
        <Cells x={BX - 110} y={450} cell={52} gap={4} values={DISK0} highlight={{ 1: 'accent', 2: 'accent' }} indices={false} show={main} />
        <Cells key={edited ? 'e' : 'o'} x={BX - 110} y={510} cell={52} gap={4} values={edited ? ['', '', 'q3*', ''] : DISK1} highlight={{ 2: s === 2 ? 'success' : 'accent' }} indices={false} show={main} />
        <Label x={BX} y={575} size="xs" tone="faint" show={main}>
          numbered blocks on a disk
        </Label>
        <Label x={BX} y={610} size="xs" tone="success" show={s === 2} delay={0.6}>
          rewrite just one block
        </Label>
      </Dim>

      {/* file */}
      <Swimlane x={350} y={150} w={300} h={530} title="file" sub="AWS: EFS" tone="success" active={focus === 'file'} dim={dimOf('file')} show={main} />
      <Dim when={dimOf('file')}>
        {[-85, 0, 85].map((dx) => (
          <NetNode key={`fs${dx}`} kind="server" x={FX + dx} y={290} size={60} tone="ink" show={main} />
        ))}
        {[-85, 0, 85].map((dx) => (
          <Arrow key={`fa${dx}`} from={[FX + dx, 330]} to={[FX + dx * 0.4, 395]} tone="muted" show={main} />
        ))}
        <Label x={FX} y={600} size="xs" tone="faint" show={main}>
          many servers mount it at once
        </Label>
        <Box x={FX} y={490} w={260} h={110} tag="shared folder" label="/reports/q3.pdf" mono labelSize="sm" tone="success" fill="soft" glow={s === 3} glowTone="success" show={main} />
        {s === 3 && [-85, 0, 85].map((dx, k) => <Travel key={`fr${k}`} path={[[FX + dx * 0.4, 395], [FX + dx, 335]]} label="read" size="xs" tone="warning" absorb duration={0.8} delay={0.5 + k * 0.3} />)}
      </Dim>

      {/* object */}
      <Swimlane x={660} y={150} w={300} h={530} title="object" sub="AWS: S3" tone="warning" active={focus === 'object'} dim={dimOf('object')} show={main} />
      <Dim when={dimOf('object')}>
        <NetNode kind="client" x={OX} y={265} size={70} label="any app" sub="over HTTP" tone="ink" show={main} />
        <Box x={OX} y={530} w={270} h={180} tag="bucket (flat)" tone="warning" fill="soft" glow={s === 4} glowTone="warning" show={main} />
        <Label x={OX} y={485} size="xs" mono tone="ink" show={main}>
          key: reports/q3.pdf
        </Label>
        <Box x={OX} y={535} w={220} h={44} label={s === 6 ? 'whole file (new)' : 'whole file'} labelSize="sm" tone={s === 6 ? 'danger' : 'accent'} fill="soft" glow={s === 6} glowTone="danger" show={main} />
        <Label x={OX} y={590} size="xs" tone="faint" show={main}>
          metadata: type=pdf
        </Label>
        {s === 4 && <Travel key="put" path={[[OX, 340], [OX, 430]]} label="PUT" size="xs" tone="warning" absorb duration={0.8} delay={0.4} />}
        {s === 4 && <Travel key="get" path={[[OX, 430], [OX, 340]]} label="GET" size="xs" tone="warning" absorb duration={0.8} delay={1.5} />}
        {s === 6 && <Travel key="re" path={[[OX + 90, 300], [OX + 90, 500]]} label="1 GB again" size="xs" tone="danger" absorb duration={1.6} delay={0.4} />}
        <Label x={OX} y={650} size="xs" tone="danger" show={s === 6} delay={1.8} wrap={280}>
          no in-place edits: replace it whole
        </Label>
      </Dim>

      <Label x={500} y={712} size="sm" wrap={900} show={s === 0} delay={0.4}>
        the same file q3.pdf, stored in three different shapes
      </Label>
      <Label x={500} y={712} size="sm" wrap={900} tone="muted" show={s === 7}>
        database files: block · shared folder: file · uploads, backups, logs: object
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 8} delay={0.2}>
        Block: a raw disk for one server, edited block by block (EBS). File: a shared folder tree many servers mount (EFS). Object: whole objects under keys in a flat bucket, over HTTP, replaced whole (S3).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One file, stored three ways',
  steps: [
    { caption: 'One report, `q3.pdf`, can be stored in three shapes: **block**, **file** and **object**. The shape decides who can reach it, how you change it, and how far it scales.', duration: 10000 },
    { caption: '**Block storage** is a raw disk split into numbered **blocks**. The file is chopped into pieces (`q1`, `q2`, `q3`) that sit in some of them, and the server\'s file system remembers which. The disk is attached to **one server**. On AWS: **EBS**.', duration: 14000 },
    { caption: 'To change the end of the file, the server rewrites **just one block**. Small updates in the middle of a file are fast, which is exactly what databases need.', duration: 10000 },
    { caption: '**File storage** is a shared folder tree, reached by a path such as `/reports/q3.pdf`. **Many servers** mount it over the network at once and see the same files. On AWS: **EFS**.', duration: 12000 },
    { caption: '**Object storage** keeps the file **whole**, with metadata, under a unique **key** in a flat container called a **bucket**. Any app reads and writes it with web requests (HTTP), from anywhere. On AWS: **S3**.', duration: 13000 },
    {
      caption: 'Now imagine the object is a 1 GB video, and you need to change one byte of it.',
      duration: 7000,
      checkpoint: {
        prompt: 'How do you change one byte of an object in S3?',
        options: ['Rewrite just the block holding that byte', 'Upload the whole object again', 'Edit it through a mounted folder'],
        answer: 1,
        explanation: 'Objects are replaced whole: there are no in-place edits. That is the price of their simple, endlessly scalable design.',
      },
    },
    { caption: 'Objects have **no in-place edits**: you upload the whole 1 GB object again. In return, object storage scales almost without limit, is cheap, and is reachable from anywhere.', duration: 11500 },
    { caption: 'So pick by access pattern. A database\'s data files: **block**. A folder several servers share: **file**. Uploads, backups and logs, written once and read many times: **object**.', duration: 11500 },
    { caption: 'The interview answer: block storage is a raw disk attached to one server and edited block by block (EBS). File storage is a shared folder tree many servers mount (EFS). Object storage keeps whole objects under keys in a flat bucket, reached over HTTP and replaced whole (S3).', duration: 15000 },
  ],
  Scene,
});
