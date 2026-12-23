'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   writer success · replicas info · storage copies accent (confirmed copies glow)
 *   a failed AZ or instance danger · classic RDS copying warning
 */

const INST: { x: number; role: 'writer' | 'replica' }[] = [
  { x: 250, role: 'writer' },
  { x: 500, role: 'replica' },
  { x: 750, role: 'replica' },
];
const IY = 230;
const AZX = [230, 500, 770];
const CY = 540;
const copyPos = (az: number, k: number): Point => [AZX[az]! + (k === 0 ? -55 : 55), CY];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  const classic = s === 0;
  const volume = s >= 1 && diagram;
  const azDown = s === 4;
  const writerDown = s >= 6 && diagram;
  const promoted = s >= 6 && diagram;
  const confirmed = (az: number, k: number) => s === 3 && az * 2 + k < 4;

  const instTone = (i: number): Tone => {
    if (i === 0) return writerDown ? 'danger' : 'success';
    if (i === 1 && promoted) return 'success';
    return 'info';
  };
  const instLabel = (i: number) => {
    if (i === 0) return writerDown ? 'failed' : 'writer';
    if (i === 1 && promoted) return 'new writer';
    return 'replica';
  };

  return (
    <>
      <SceneTitle sub="compute on top, one shared storage volume below">Aurora</SceneTitle>

      {/* instances */}
      {INST.map((n, i) => (
        <NetNode key={`i${i}`} kind="server" x={n.x} y={IY} size={80} label={classic ? ['primary', 'standby', 'read replica'][i] : instLabel(i)} tone={classic ? (i === 0 ? 'success' : 'info') : instTone(i)} glow={(s === 6 && i === 1) || (s === 5 && i > 0)} show={diagram} />
      ))}

      {/* step 0: classic RDS, every instance owns a full copy */}
      {INST.map((n, i) => (
        <Box key={`d${i}`} x={n.x} y={IY + 150} w={150} h={50} label="own full copy" labelSize="xs" tone={i === 0 ? 'success' : 'info'} fill="soft" show={classic} />
      ))}
      <Arrow from={[325, IY + 150]} to={[425, IY + 150]} tone="warning" label="copy" labelSize="xs" show={classic} delay={0.5} />
      <Arrow from={[340, IY + 170]} to={[675, IY + 170]} tone="warning" bend={0.15} show={classic} delay={0.9} />
      <Label x={500} y={520} size="sm" tone="warning" wrap={760} show={classic} delay={1.2}>
        plain RDS: each instance keeps its own disk, filled by copying over the network
      </Label>

      {/* the shared cluster volume */}
      <Box x={500} y={530} w={860} h={250} tone="accent" fill="none" tag="shared cluster volume" glow={s === 1} show={volume} />
      {INST.map((n, i) => (
        <Arrow key={`v${i}`} from={[n.x, IY + 84]} to={[n.x, 405]} head="both" tone={instTone(i)} dashed={i === 0 && writerDown} show={volume} delay={s === 1 ? 0.4 : 0} />
      ))}
      {AZX.map((x, az) => (
        <g key={`az${az}`}>
          <Box x={x} y={CY + 10} w={240} h={170} tone={azDown && az === 2 ? 'danger' : 'faint'} fill={azDown && az === 2 ? 'soft' : 'none'} dashed show={volume && s >= 2} />
          <Label x={x} y={CY - 55} size="xs" tone={azDown && az === 2 ? 'danger' : 'muted'} weight={650} show={volume && s >= 2}>{azDown && az === 2 ? `AZ ${'abc'[az]} down` : `AZ ${'abc'[az]}`}</Label>
          {[0, 1].map((k) => (
            <Box
              key={k}
              x={copyPos(az, k)[0]}
              y={copyPos(az, k)[1] + 15}
              w={90}
              h={50}
              label="copy"
              labelSize="xs"
              tone={azDown && az === 2 ? 'danger' : 'accent'}
              fill={confirmed(az, k) || (azDown && az < 2) ? 'soft' : 'surface'}
              glow={confirmed(az, k)}
              show={volume && s >= 2}
              delay={s === 2 ? (az * 2 + k) * 0.2 : 0}
            />
          ))}
        </g>
      ))}
      <Label x={500} y={CY + 162} size="xs" tone="accent" show={s === 2} delay={1.4}>6 copies · 2 per AZ · grows automatically</Label>

      {/* step 3: quorum write */}
      {s === 3 &&
        [0, 1, 2].flatMap((az) =>
          [0, 1].map((k) => (
            <Travel key={`w${az}${k}`} path={[[250, 410], copyPos(az, k)]} tone="success" size="xs" duration={az * 2 + k < 4 ? 0.9 : 1.8} delay={0.3} absorb />
          )),
        )}
      <Label x={500} y={CY + 162} size="sm" tone="success" weight={650} show={s === 3} delay={1.4}>4 of 6 confirmed → committed</Label>
      <Label x={500} y={CY + 162} size="sm" tone="success" weight={650} show={azDown} delay={0.6}>4 copies left → writes carry on</Label>

      {/* step 5: replicas read the same storage */}
      {s === 5 && [1, 2].map((i) => <Travel key={`r${i}`} path={[[INST[i]!.x, 405], [INST[i]!.x, IY + 84]]} tone="info" size="xs" duration={0.8} delay={0.4} absorb />)}
      <Label x={625} y={IY - 75} size="xs" tone="info" show={s === 5} delay={0.6}>reader endpoint: spreads reads · nothing copied to replicas</Label>

      {/* step 6: failover */}
      <Label x={500} y={IY - 75} size="xs" tone="success" show={s === 6} delay={0.8}>cluster endpoint → new writer · usually well under a minute</Label>
      <Label x={500} y={CY + 162} size="xs" tone="success" show={s === 6} delay={0.4}>it already sees every committed change: nothing to catch up</Label>
      <Label x={500} y={CY + 162} size="xs" tone="warning" show={s === 7} wrap={800}>MySQL/PostgreSQL compatible, not identical · costs more than plain RDS for small loads</Label>

      <Label x={500} y={420} size="md" wrap={860} show={s >= 8}>
        Compute separate from storage: six copies in three AZs, four-of-six writes, replicas on the same volume, fast failover.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One shared volume',
  steps: [
    { caption: 'In plain RDS each instance owns its own disk. The Multi-AZ standby and every read replica keep a full copy, filled by copying changes over the network.', duration: 10000 },
    { caption: '**Aurora** separates **compute from storage**. The instances still run the database, MySQL- or PostgreSQL-compatible, but they all use one shared **cluster volume** underneath.', duration: 11000 },
    { caption: 'That volume keeps **six copies** of the data, two in each of three Availability Zones, and it grows automatically as the data grows.', duration: 9500 },
    { caption: 'The one **writer** sends each change to all six copies. As soon as **four of six** confirm, the write is committed. A slow copy does not hold anyone up.', duration: 11500 },
    { caption: 'AZ c fails and takes two copies with it. Four remain, still enough for a quorum, so writes carry on. Aurora repairs the missing copies later.', duration: 10500 },
    { caption: 'Add **Aurora replicas** for reads, up to 15. They read the same volume, so nothing is copied to them and their lag is small. A **reader endpoint** spreads read connections across them.', duration: 12000 },
    {
      caption: 'The writer fails. Aurora promotes a replica, which already sees every committed change on the shared volume: nothing to catch up. The **cluster endpoint** follows the new writer.',
      duration: 12000,
      checkpoint: {
        prompt: 'The Aurora writer fails. Why can a replica take over much faster than a plain RDS read replica could?',
        options: ['It was receiving a faster network copy', 'It reads the same shared storage, so it already has all the data', 'Aurora skips checking for committed data'],
        answer: 1,
        explanation: 'Aurora replicas do not hold their own copy; they read the shared volume, so promotion needs no data catch-up.',
      },
    },
    { caption: 'The trade-offs: Aurora is compatible with MySQL or PostgreSQL but not identical, and it usually costs more than a plain RDS instance, which matters for small, steady workloads.', duration: 10000 },
    { caption: 'The interview answer: Aurora separates compute from storage. One shared volume keeps six copies across three AZs and commits on four of six. Replicas read that volume, so lag is small and failover is fast.', duration: 12000 },
  ],
  Scene,
});
