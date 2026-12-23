'use client';
import { Box, Brace, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   racks muted · instances accent · traffic between instances warning
 *   a failed rack and its lost instances danger · partitions info / success / warning bands
 * Steps: 0 default placement · 1 cluster · 2 checkpoint (risk) · 3 rack fails, all lost
 *        4 spread · 5 rack fails, one lost · 6 partition · 7 summary
 */

const RACK_X = [170, 302, 434, 566, 698, 830];
const RACK_Y = 420;
const RACK_H = 300;
const SLOT_Y = [305, 365, 425, 485];

type Pos = [rack: number, slot: number];
const DEFAULT: Pos[] = [[1, 0], [1, 2], [3, 1], [4, 0]];
const CLUSTER: Pos[] = [[1, 0], [1, 1], [1, 2], [1, 3]];
const SPREAD: Pos[] = [[0, 1], [2, 1], [3, 1], [5, 1]];
const PARTITION: Pos[] = [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2], [3, 1], [4, 0], [4, 2], [5, 1]];
const PART_TONES: Tone[] = ['info', 'success', 'warning'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const layout = c.pick<Pos[]>({ 0: DEFAULT, 1: CLUSTER, 4: SPREAD, 6: PARTITION });
  const failedRack = s === 3 ? 1 : s === 5 ? 2 : -1;
  const lost = (p: Pos) => p[0] === failedRack;
  const mode = c.pick<string>({ 0: 'default: wherever there is room', 1: 'cluster', 4: 'spread', 6: 'partition' });

  return (
    <>
      <SceneTitle sub="close together for speed, apart for safety">Placement groups</SceneTitle>
      <Swimlane x={70} y={150} w={860} h={560} title="one Availability Zone" sub={mode} tone="ink" show={main} />

      {RACK_X.map((x, r) => (
        <Box key={`rack${r}`} x={x} y={RACK_Y} w={112} h={RACK_H} tone={r === failedRack ? 'danger' : 'muted'} fill={r === failedRack ? 'soft' : 'none'} glow={r === failedRack} glowTone="danger" show={main} delay={r === failedRack ? 0.4 : 0} />
      ))}
      {RACK_X.map((x, r) => (
        <Label key={`rl${r}`} x={x} y={RACK_Y + 172} size="xs" tone={r === failedRack ? 'danger' : 'faint'} show={main}>
          {`rack ${r + 1}`}
        </Label>
      ))}

      {layout.map((p, i) => (
        <Box key={`i${i}`} x={RACK_X[p[0]]!} y={SLOT_Y[p[1]]!} w={86} h={48} label={s === 6 ? '' : String.fromCharCode(65 + i)} tone={lost(p) ? 'danger' : s === 6 ? PART_TONES[Math.floor(p[0] / 2)]! : 'accent'} fill="soft" dashed={lost(p)} show={main} delay={lost(p) ? 0.9 : 0} />
      ))}

      {/* cluster: fast chatter inside one rack */}
      {s === 1 &&
        [0, 1, 2].map((k) => (
          <Travel key={`c${k}`} path={[[RACK_X[1]! + 50, SLOT_Y[k]!], [RACK_X[1]! + 70, (SLOT_Y[k]! + SLOT_Y[k + 1]!) / 2], [RACK_X[1]! + 50, SLOT_Y[k + 1]!]]} size="xs" tone="warning" absorb duration={0.5} delay={0.6 + k * 0.4} />
        ))}
      <Meter x={270} y={650} w={460} value={0.12} tone="success" label="latency between instances" valueLabel="lowest" show={s === 1 || s === 2} />
      <Label x={500} y={695} size="sm" wrap={800} show={s === 1} delay={0.8}>
        tightly coupled jobs that exchange data constantly
      </Label>

      <Label x={500} y={660} size="sm" tone="danger" wrap={800} show={s === 3} delay={1.2}>
        all four down at once: they shared the rack
      </Label>
      <Label x={500} y={660} size="sm" tone="faint" wrap={800} show={s === 4} delay={0.8}>
        each on its own rack, own power and network: at most seven per AZ
      </Label>
      <Label x={500} y={660} size="sm" tone="success" wrap={800} show={s === 5} delay={1.2}>
        one rack fails: only instance B is lost, A, C and D keep running
      </Label>

      {/* partitions */}
      {[0, 1, 2].map((k) => (
        <Brace key={`b${k}`} x1={RACK_X[k * 2]! - 56} x2={RACK_X[k * 2 + 1]! + 56} y={612} label={`partition ${k + 1}`} tone={PART_TONES[k]} show={s === 6} delay={0.4 + k * 0.2} />
      ))}

      <Label x={500} y={690} size="sm" tone="faint" wrap={800} show={s === 6} delay={1.2}>
        a rack failure stays inside one partition: keep each data copy in a different one
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Cluster: packed in one AZ for the lowest latency, but they can fail together. Spread: one per rack, one failure hits one instance. Partition: isolated groups of racks for large replicated systems.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Close together or far apart',
  steps: [
    { caption: 'Every instance runs in a **rack**: a cabinet of servers sharing power and a network switch. By default EC2 places your instances wherever it has room. A **placement group** lets you choose how a group is placed.', duration: 12500 },
    { caption: '**Cluster** placement packs the instances onto nearby hardware in one Availability Zone. Traffic between them takes the shortest path: the lowest latency and highest bandwidth, ideal for tightly coupled computing jobs.', duration: 12500 },
    {
      caption: 'All four now share the same hardware.',
      duration: 6000,
      checkpoint: {
        prompt: 'What is the risk of packing all four instances onto the same hardware?',
        options: ['Higher latency between them', 'One rack failure can take them all down at once', 'They cost more per hour'],
        answer: 1,
        explanation: 'Shared hardware means shared failure: a power or switch fault in that rack stops every instance on it.',
      },
    },
    { caption: 'Rack 2 loses power, and **all four instances fail together**. Closeness buys speed but creates a single point of failure. A large cluster can also fail to launch if there is not enough room close together.', duration: 12500 },
    { caption: '**Spread** placement does the opposite: each instance on a **different rack**, with its own power and network. The limit is a small number of instances per AZ, so it suits a handful of critical servers.', duration: 12000 },
    { caption: 'Now rack 3 fails. Only instance B is lost; A, C and D keep running. One hardware failure takes out **at most one** instance.', duration: 10000 },
    { caption: '**Partition** placement is for large fleets: instances are split into partitions, each on its own set of racks. A failure stays inside one partition, so systems like Kafka or Cassandra keep each copy of the data in a different partition.', duration: 13500 },
    { caption: 'The interview answer: a placement group controls how EC2 places instances on hardware. Cluster packs them in one AZ for low latency but they can fail together; spread puts each on a separate rack so one failure hits one instance; partition isolates groups of racks for large replicated systems.', duration: 15000 },
  ],
  Scene,
});
