'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the client ink · durability (copies that survive) info · availability warning
 *   a repaired copy / a successful read success · failures and deletes danger
 *   requests in flight accent
 */

const AZ = [
  { k: 'a', x: 40 },
  { k: 'b', x: 355 },
  { k: 'c', x: 670 },
];
const LW = 290;
const cx = (i: number) => AZ[i]!.x + LW / 2;
const CLIENT: Point = [500, 190];
const DISK_Y = 430;
const toDisk = (i: number): Point[] => [[CLIENT[0], CLIENT[1] + 40], [cx(i), DISK_Y - 50]];
const fromDisk = (i: number): Point[] => [[cx(i) + 16, DISK_Y - 50], [CLIENT[0] + 16, CLIENT[1] + 40]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = (s >= 1 && s <= 3) || s === 5 || s === 6;
  const deleted = s === 6;
  const ver = s >= 5 ? 'v2' : 'v1';

  const diskTone = (i: number): Tone => {
    if (deleted) return 'danger';
    if (s === 2 && i === 1) return 'danger';
    if (s === 3 && i === 2) return 'faint';
    return 'info';
  };

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'two different promises', 1: 'durability: copies in three AZs', 3: 'availability: can you reach it now?', 4: 'what the numbers mean', 5: 'consistency', 6: 'what durability does not cover' })}>S3 durability vs availability</SceneTitle>

      {/* step 0: the two promises */}
      <Box x={280} y={360} w={400} h={170} tone="info" fill="soft" label="durability" sub="will my data still exist?" labelSize="lg" show={s === 0} delay={0.2} />
      <Box x={720} y={360} w={400} h={170} tone="warning" fill="soft" label="availability" sub="can I reach it right now?" labelSize="lg" show={s === 0} delay={0.8} />

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={70} tone="ink" show={lanes} />
      {AZ.map((az, i) => (
        <g key={az.k}>
          <Swimlane x={az.x} y={290} w={LW} h={250} title={`AZ ${az.k}`} tone="info" show={lanes} dim={s === 3 && i === 2} active={s === 1} />
          <Box
            key={`d-${az.k}-${s === 2 && i === 1}`}
            x={cx(i)}
            y={DISK_Y}
            w={230}
            h={60}
            label={deleted ? 'deleted' : s === 2 && i === 1 ? 'copy lost' : `photo.jpg ${ver}`}
            labelSize="sm"
            mono
            tone={diskTone(i)}
            fill={deleted ? 'none' : 'soft'}
            dashed={deleted || (s === 3 && i === 2) || (s === 2 && i === 1)}
            show={lanes}
            delay={s === 1 ? 1 + i * 0.2 : deleted ? 1.2 : 0}
            from="scale"
          />
        </g>
      ))}

      {/* step 1: one PUT, copies in every AZ before "success" */}
      {s === 1 && AZ.map((az, i) => <Travel key={`p-${az.k}`} path={toDisk(i)} label="PUT" tone="accent" delay={0.2} duration={0.8} absorb />)}
      <Label x={500} y={600} size="sm" tone="info" wrap={860} show={s === 1} delay={1.6}>
        Copies are stored across at least three AZs before S3 answers "success".
      </Label>

      {/* step 2: a disk dies, S3 repairs it */}
      <Label x={cx(1)} y={DISK_Y + 62} size="sm" tone="danger" weight={650} show={s === 2} delay={0.3}>
        disk failed
      </Label>
      {s === 2 && <Travel key="heal" path={[[cx(0) + 117, DISK_Y], [cx(1) - 117, DISK_Y]]} label="re-copy" tone="success" delay={1.2} duration={1} absorb />}
      <Box x={cx(1)} y={DISK_Y} w={230} h={60} label="photo.jpg v1" labelSize="sm" mono tone="success" fill="surface" glow glowTone="success" show={s === 2} delay={2.3} from="scale" />
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 2} delay={2.6}>
        S3 notices the lost copy and rebuilds it from a healthy one. You never see it happen.
      </Label>

      {/* step 3: an AZ is unreachable */}
      <Label x={cx(2)} y={DISK_Y + 62} size="sm" tone="warning" weight={650} show={s === 3} delay={0.3}>
        unreachable for now
      </Label>
      {s === 3 && <Travel key="g1" path={toDisk(2)} label="GET" tone="accent" until={0.85} delay={0.6} duration={1} />}
      {s === 3 && <Travel key="g2" path={toDisk(0)} label="retry" tone="accent" delay={1.8} duration={0.8} absorb />}
      {s === 3 && <Travel key="g3" path={fromDisk(0)} label="photo.jpg" tone="success" delay={2.7} duration={0.8} absorb />}
      <Label x={500} y={600} size="sm" tone="warning" wrap={860} show={s === 3} delay={1.4}>
        Some requests fail for a while: lower availability. No data is lost: durability is untouched.
      </Label>

      {/* step 4: the numbers */}
      <Box x={280} y={330} w={420} h={120} tone="info" fill="soft" label="11 nines durability" sub="99.999999999% per object per year" labelSize="md" show={s === 4} delay={0.2} />
      <Label x={280} y={470} size="sm" tone="muted" wrap={400} show={s === 4} delay={0.8}>
        10 million objects: expect to lose one about every 10,000 years
      </Label>
      <Box x={720} y={330} w={420} h={120} tone="warning" fill="soft" label="99.99% availability" sub="design target for S3 Standard" labelSize="md" show={s === 4} delay={1.2} />
      <Label x={720} y={470} size="sm" tone="muted" wrap={400} show={s === 4} delay={1.6}>
        still allows about 53 minutes a year of failed requests, so retry
      </Label>

      {/* step 5: strong read-after-write */}
      {s === 5 && <Travel key="w" path={toDisk(1)} label="PUT v2" tone="accent" delay={0.2} duration={0.8} absorb />}
      {s === 5 && <Travel key="r" path={fromDisk(2)} label="GET: v2" tone="success" delay={1.8} duration={0.9} absorb />}
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 5} delay={2.4}>
        Strongly consistent: once a write succeeds, every later read or list sees it.
      </Label>

      {/* step 6: durability keeps your mistakes too */}
      {s === 6 && <Travel key="del" path={toDisk(1)} label="DELETE (a bug)" tone="danger" delay={0.2} duration={0.8} absorb />}
      <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 6} delay={1.6}>
        S3 deletes every copy, exactly as asked. Guard against your own mistakes with versioning, replication and backups.
      </Label>

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Durability: data is not lost. Availability: you can reach it now. Neither undoes your own delete.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Safe vs reachable',
  steps: [
    { caption: 'Two different promises. **Durability**: will my data still exist? **Availability**: can I reach it right now? Interviewers check that you keep them apart.', duration: 9000 },
    { caption: 'When you PUT `photo.jpg` into S3 Standard, S3 stores copies on devices in **at least three Availability Zones** (separate data centres) before it answers "success".', duration: 10000 },
    { caption: 'A disk in AZ b dies. S3 detects the missing copy and **repairs** it from a healthy one, quietly. This constant self-healing is where durability comes from.', duration: 11000 },
    {
      caption: 'Now AZ c has a network problem. A GET that lands there fails, and a retry is served from AZ a. **Availability** dipped for a moment; the data itself was never at risk.',
      duration: 12000,
      checkpoint: {
        prompt: 'AZ c is unreachable for ten minutes. What happens to `photo.jpg`?',
        options: ['It is lost: one of its copies is gone', 'It is safe; some requests may fail until you retry', 'S3 deletes it to stay consistent'],
        answer: 1,
        explanation: 'An outage lowers availability, not durability. The other AZs still hold full copies, and a retry reaches them.',
      },
    },
    { caption: '"11 nines" durability means 99.999999999% per object per year: with 10 million objects, expect to lose one about every 10,000 years. Availability is designed for 99.99%, so clients should retry.', duration: 13000 },
    { caption: 'S3 is also **strongly consistent**: once a PUT of v2 succeeds, every later GET or LIST, from any client, sees v2. No waiting, no stale reads.', duration: 10000 },
    { caption: 'But durability keeps whatever you tell it. A buggy DELETE removes every copy, exactly as asked. Versioning, replication and backups protect against your own mistakes.', duration: 11000 },
    { caption: 'The interview answer: durability is the chance data is never lost; availability is the chance you can reach it now. S3 copies across at least three AZs and self-heals for 11 nines, targets 99.99% availability, and is strongly consistent, but won\'t undo your deletes.', duration: 13000 },
  ],
  Scene,
});
