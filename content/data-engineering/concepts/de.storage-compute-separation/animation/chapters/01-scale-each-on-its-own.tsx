'use client';
import { Box, Flow, Label, Meter, NetNode, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data / storage info · compute (CPUs, clusters) accent · data being copied warning
 *   cost danger · a second, independent cluster success
 */

const PARTS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

/* Coupled: each machine = CPU + its own disk holding a slice of the data. */
const NODE_X = [170, 390, 610, 830];
const NODE_Y = 420;
/** Which machine holds each part, before and after adding two machines. */
const HOME_2 = [0, 0, 0, 1, 1, 1];
const HOME_4 = [0, 0, 2, 1, 1, 3];
const slotY = (k: number) => NODE_Y + 10 + k * 46;

/* Separated: one storage lane at the bottom, clusters above. */
const STORE_Y = 650;
const partX = (i: number) => 175 + i * 130;

function chipPos(s: number, i: number): [number, number] {
  if (s <= 1) {
    const home = s === 0 ? HOME_2 : HOME_4;
    const m = home[i]!;
    const k = home.slice(0, i).filter((h) => h === m).length;
    return [NODE_X[m]!, slotY(k)];
  }
  return [partX(i), STORE_Y];
}

function Cluster({ x, title, cpus, tone, show, delay = 0, off }: { x: number; title: string; cpus: number; tone: Tone; show: boolean; delay?: number; off?: boolean }) {
  const w = 120 + cpus * 80;
  return (
    <Box x={x} y={330} w={w} h={190} tone={off ? 'faint' : tone} fill={off ? 'none' : 'soft'} dashed={off} show={show} delay={delay}>
      <Label y={-70} size="sm" weight={650} tone={off ? 'muted' : tone}>
        {title}
      </Label>
      <Label y={15} size="sm" tone="muted" show={!!off}>
        stopped
      </Label>
      {!off &&
        Array.from({ length: cpus }, (_, k) => (
          <NetNode key={k} kind="cpu" x={(k - (cpus - 1) / 2) * 90} y={20} size={62} tone={tone} delay={delay + 0.2 + k * 0.12} />
        ))}
    </Box>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const coupled = s <= 1;
  const separated = s >= 2 && s <= 6;
  const machines = s === 0 ? 2 : 4;

  return (
    <>
      <SceneTitle sub="one shared copy of the data, compute that comes and goes">Storage and compute</SceneTitle>

      {/* coupled machines: CPU + local disk in one box */}
      {NODE_X.map((x, m) => (
        <Box key={m} x={x} y={NODE_Y} w={190} h={360} tone={m >= 2 ? 'warning' : 'ink'} fill="surface" show={coupled && m < machines} delay={s === 1 ? 0.2 + (m - 2) * 0.2 : 0}>
          <Label y={-152} size="sm" weight={650} tone="muted">{`machine ${m + 1}`}</Label>
          <NetNode kind="cpu" x={0} y={-88} size={64} tone="accent" />
          <Box x={0} y={70} w={160} h={180} tone="info" fill="none" dashed />
          <Label y={140} size="xs" tone="info">own disk</Label>
        </Box>
      ))}
      <Label x={500} y={655} size="sm" tone="warning" wrap={860} show={s === 1} delay={1.6}>
        new machines must receive a copy of the data first: hours of copying
      </Label>

      {/* the data parts: one keyed set, so they visibly move */}
      {PARTS.map((p, i) => {
        const [x, y] = chipPos(s, i);
        const moved = s === 1 && HOME_4[i] !== HOME_2[i];
        const cached = s === 6 && i < 2;
        return (
          <Box key={p} x={x} y={y} w={110} h={40} label={p} labelSize="sm" mono tone={moved ? 'warning' : 'info'} fill="soft" glow={moved || cached} glowTone={moved ? 'warning' : 'info'} show={s <= 6} delay={moved ? 0.9 : s === 2 ? 0.2 + i * 0.06 : 0} />
        );
      })}

      {/* shared object storage */}
      <Swimlane x={40} y={560} w={920} h={140} title="object storage · the only copy of the data" tone="info" show={separated} />

      {/* clusters */}
      <Cluster x={s === 4 ? 290 : 500} title={s === 6 ? 'cluster + local cache' : s >= 3 ? 'report cluster' : 'small cluster'} cpus={s === 3 || s === 4 ? 4 : 2} tone="accent" show={separated} off={s === 5} delay={s === 3 ? 0.3 : 0} />
      <Cluster x={790} title="loading cluster" cpus={2} tone="success" show={s === 4 || s === 5} off={s === 5} delay={s === 4 ? 0.4 : 0} />
      <Flow from={[s === 4 ? 290 : 500, 560]} to={[s === 4 ? 290 : 500, 435]} tone="accent" show={separated && s !== 5} delay={0.5} />
      <Flow from={[790, 560]} to={[790, 435]} tone="success" show={s === 4} delay={0.8} />
      <Label x={500} y={150} size="sm" tone="accent" show={s === 3} delay={1.2}>
        bigger cluster in seconds · no data moved
      </Label>
      <Label x={500} y={150} size="sm" tone="success" show={s === 4} delay={1.2}>
        two clusters, same data, no waiting on each other
      </Label>

      {/* local cache on the compute side */}
      <Box x={790} y={330} w={240} h={150} tone="accent" fill="none" dashed show={s === 6} delay={0.3}>
        <Label y={-45} size="sm" weight={650} tone="accent">local cache</Label>
        <Label y={0} size="sm" mono tone="info">p1 · p2</Label>
        <Label y={40} size="xs" tone="muted">recent files, kept close</Label>
      </Box>
      <Label x={500} y={150} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        network reads are slower, so hot files are cached nearby
      </Label>

      {/* cost at night */}
      <Meter x={260} y={470} w={480} value={0.04} tone="danger" label="compute cost tonight" valueLabel="0" show={s === 5} delay={0.4} />
      <Meter x={260} y={525} w={480} value={0.35} tone="info" label="storage cost tonight" valueLabel="small" show={s === 5} delay={0.6} />

      {/* summary */}
      <Table
        x={40}
        y={190}
        columns={['', 'coupled', 'separated']}
        colW={[250, 360, 310]}
        rowH={64}
        rows={[
          ['more power', 'add machines + copy data', 'start a bigger cluster'],
          ['two workloads', 'share the same machines', 'one cluster each'],
          ['idle at night', 'still paying', 'pay for storage only'],
          ['read speed', 'local disk', 'network + local cache'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'Scale each on its own',
  steps: [
    { caption: 'A classic warehouse cluster is **coupled**: each machine has its own CPU (the compute) and its own disk holding a slice of the data (the storage). Here two machines hold three parts each.', duration: 10000 },
    { caption: 'Month-end reports need more power, so we add two machines. But compute and storage come as one bundle: parts p3 and p6 must be **copied** onto the new disks before they help. On real data volumes that takes hours.', duration: 11000 },
    { caption: 'Now **separate** them. All the data sits once in shared **object storage**. A cluster of compute machines reads it over the network and keeps nothing of its own.', duration: 9500 },
    {
      caption: 'Month-end again: start a cluster twice as big. It reads the same parts from storage straight away. Nothing was copied, because nothing lived on the old machines.',
      duration: 10000,
      checkpoint: {
        prompt: 'With storage separated, the report needs twice the compute. What has to be copied before the bigger cluster can work?',
        options: ['Every data part, onto the new machines', 'Nothing: it reads the shared storage', 'Only the newest data'],
        answer: 1,
        explanation: 'Compute holds no data of its own, so a new or bigger cluster just starts reading the one shared copy in storage.',
      },
    },
    { caption: 'Two jobs at once: a loading cluster writes new data while a report cluster runs dashboards. Each has its own machines, so neither slows the other, yet both see the same data.', duration: 10000 },
    { caption: 'At night nobody queries, so both clusters **stop**. Compute cost drops to zero; you keep paying only for storage, which is cheap. A coupled cluster cannot stop without taking the data offline.', duration: 10000 },
    { caption: 'The trade-off: reading over the network is slower than a local disk. So compute machines keep a **local cache**, copies of recently used files like p1 and p2. Storage stays the single source of truth.', duration: 10500 },
    { caption: 'The interview answer: data lives once in shared storage, compute is separate. You resize, add or stop compute without moving data, isolate workloads, and pay for each side on its own; caching hides the network cost.', duration: 10000 },
  ],
  Scene,
});
