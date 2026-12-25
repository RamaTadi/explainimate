'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   EC2 instances ink · the EFS file system info · mount targets muted
 *   a file in flight warning · a successful shared read success · failure danger
 *   an EBS volume (the contrast) accent
 * Sizes on the meter are illustrative.
 */

const AZ = [
  { k: 'a', x: 40 },
  { k: 'b', x: 355 },
  { k: 'c', x: 670 },
];
const LW = 290;
const cx = (i: number) => AZ[i]!.x + LW / 2;
const INST_Y = 235;
const MT_Y = 425;
const FS_Y = 640;

const down = (i: number): Point[] => [[cx(i), INST_Y + 100], [cx(i), MT_Y - 26], [cx(i), FS_Y - 50]];
const up = (i: number): Point[] => [[cx(i) + 20, FS_Y - 50], [cx(i) + 20, MT_Y - 26], [cx(i) + 20, INST_Y + 100]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 5;
  const efs = s >= 1 && map;
  const azDown = s === 5;
  const files = c.pick<string[]>({ 0: [], 2: ['report.txt'], 4: ['report.txt', 'photo.jpg', 'notes.md'] });

  return (
    <>
      <SceneTitle sub={s === 0 ? 'three web servers need the same files' : 'one shared folder, mounted everywhere'}>EFS: Elastic File System</SceneTitle>

      {AZ.map((az, i) => (
        <g key={az.k}>
          <Swimlane x={az.x} y={140} w={LW} h={380} title={`AZ ${az.k}`} tone="ink" show={map} dim={azDown && i === 0} />
          <NetNode kind="server" x={cx(i)} y={INST_Y} size={84} label={`web-${az.k}`} sub="EC2" tone={azDown && i === 0 ? 'danger' : 'ink'} show={map} glow={(s === 2 && i === 0) || (s === 3 && i === 2)} />
          <Box x={cx(i)} y={MT_Y} w={200} h={50} label="mount target" labelSize="sm" tone="muted" show={efs} delay={s === 1 ? 0.6 + i * 0.3 : 0} />
          <Arrow from={[cx(i), INST_Y + 100]} to={[cx(i), MT_Y - 26]} tone="faint" head="none" show={efs} delay={s === 1 ? 0.8 + i * 0.3 : 0} />
          <Arrow from={[cx(i), MT_Y + 26]} to={[cx(i), FS_Y - 50]} tone="faint" head="none" show={efs} delay={s === 1 ? 1 + i * 0.3 : 0} />
        </g>
      ))}

      {/* step 0: EBS attaches to one instance in one AZ */}
      <Box x={cx(0)} y={MT_Y} w={200} h={56} label="EBS volume" labelSize="sm" tone="accent" fill="soft" show={s === 0} delay={0.4} />
      <Arrow from={[cx(0), INST_Y + 100]} to={[cx(0), MT_Y - 28]} tone="accent" show={s === 0} delay={0.6} />
      <Arrow from={[cx(1) - 60, INST_Y + 90]} to={[cx(0) + 100, MT_Y - 10]} tone="danger" dashed show={s === 0} delay={1.4} />
      <Label x={cx(1) + 20} y={MT_Y} size="sm" tone="danger" wrap={250} show={s === 0} delay={1.8}>
        cannot attach: one instance, one AZ
      </Label>

      {/* the file system */}
      <Box x={500} y={FS_Y} w={920} h={100} tone="info" fill="soft" show={efs} delay={s === 1 ? 0.2 : 0} glow={s === 5} glowTone="info" />
      <Label x={70} y={FS_Y - 16} anchor="start" size="sm" weight={650} tone="info" show={efs} delay={s === 1 ? 0.3 : 0}>
        EFS file system, mounted at /shared
      </Label>
      <Label x={70} y={FS_Y + 20} anchor="start" size="xs" tone="muted" show={efs} delay={s === 1 ? 0.3 : 0}>
        data kept in several AZs
      </Label>
      {files.map((f, i) => (
        <Box key={f} x={560 + i * 140} y={FS_Y} w={128} h={44} label={f} labelSize="xs" mono tone="warning" fill="surface" show={efs} delay={(s === 2 && i === 0) || (s === 4 && i > 0) ? 1.6 + i * 0.3 : 0} from="scale" />
      ))}

      {/* step 2: web-a writes */}
      {s === 2 && <Travel key="w" path={down(0)} label="report.txt" delay={0.4} duration={1.3} absorb />}
      {/* step 3: web-c reads the same file */}
      {s === 3 && <Travel key="r" path={up(2)} label="report.txt" tone="success" delay={0.4} duration={1.3} absorb />}
      <Label x={AZ[2]!.x + 18} y={MT_Y + 60} anchor="start" size="sm" tone="success" weight={650} show={s === 3} delay={1.8}>
        sees it
      </Label>

      {/* step 4: grows by itself */}
      {s === 4 && <Travel key="w2" path={down(1)} label="photo.jpg" delay={0.3} duration={1.2} absorb />}
      {s === 4 && <Travel key="w3" path={down(2)} label="notes.md" delay={0.7} duration={1.2} absorb />}
      <Meter x={560} y={FS_Y + 64} w={380} value={c.pick({ 0: 0.08, 4: 0.55 })} tone="info" label="stored (illustrative)" delay={1.6} duration={1.4} show={s === 4} />

      {/* step 5: an AZ fails */}
      <Label x={AZ[0]!.x + 18} y={MT_Y + 60} anchor="start" size="sm" tone="danger" weight={650} show={azDown} delay={0.3}>
        AZ down
      </Label>
      {azDown && <Travel key="r2" path={up(1)} label="report.txt" tone="success" delay={1} duration={1.2} absorb />}
      {azDown && <Travel key="r3" path={up(2)} label="report.txt" tone="success" delay={1.3} duration={1.2} absorb />}

      {/* step 6: EBS vs EFS */}
      <Table
        x={70}
        y={170}
        columns={['', 'EBS volume', 'EFS file system']}
        colW={[220, 320, 320]}
        rowH={70}
        rows={[
          ['used by', 'one instance', 'many instances'],
          ['lives in', 'one AZ', 'several AZs'],
          ['size', 'you choose it', 'grows on its own'],
          ['speed', 'lowest latency', 'higher latency'],
          ['good for', 'a database disk', 'shared app files'],
        ]}
        highlightCols={{ 2: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.8}>
        EFS is for Linux (it speaks NFS). If apps fetch files by key over HTTP, S3 is usually cheaper.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        One shared folder for many servers across AZs, growing on its own: choose EFS over EBS when servers must share files.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One folder, many servers',
  steps: [
    { caption: 'Three web servers in three Availability Zones must all read the same uploaded files. An **EBS** volume attaches to one instance in one AZ, so the other two cannot use it.', duration: 10000 },
    { caption: '**EFS** (Elastic File System) is one shared file system for the Region. Each AZ gets a **mount target**, a network address in a subnet, and every server mounts the file system as the folder `/shared` using NFS (Network File System).', duration: 12000 },
    { caption: '`web-a` writes `report.txt` into `/shared`. The write travels through its AZ\'s mount target into the shared file system.', duration: 9000 },
    {
      caption: '`web-c`, in a different AZ, lists `/shared` and finds `report.txt` right away. All servers see one copy of the files.',
      duration: 9000,
      checkpoint: {
        prompt: '`web-a` in AZ a just wrote `/shared/report.txt`. What does `web-c` in AZ c see in `/shared`?',
        options: ['Nothing: files stay in their own AZ', 'report.txt, the same file', 'An error: the folder is locked to web-a'],
        answer: 1,
        explanation: 'Every instance mounts the same file system, so a file written by one is visible to all of them.',
      },
    },
    { caption: 'More files arrive from other servers. There is no disk size to pick: EFS **grows and shrinks on its own**, and you pay for what is stored.', duration: 9000 },
    { caption: 'AZ a goes down. EFS keeps its data in several AZs, so `web-b` and `web-c` keep reading the same files through their own mount targets.', duration: 10000 },
    { caption: 'The trade-off: every read crosses the network to shared storage, so EFS is slower than an EBS disk. EBS suits one server\'s private disk, such as a database; EFS suits files many servers share.', duration: 11000 },
    { caption: 'The interview answer: EFS is a managed NFS file system that many instances across AZs mount at once. It scales automatically and survives an AZ failure; choose it over EBS when servers must share files.', duration: 10000 },
  ],
  Scene,
});
