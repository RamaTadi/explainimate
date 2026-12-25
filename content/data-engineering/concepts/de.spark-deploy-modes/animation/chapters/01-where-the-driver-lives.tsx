'use client';
import { Arrow, Box, Cells, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your machine muted · cluster info · driver accent · executors info
 *   lost driver / failed job danger · job that survives success
 */

const LAPTOP: [number, number] = [180, 300];
const EXX = 820;
const EXY = [290, 410, 530];
const CLIENT_POS: [number, number] = [180, 470];
const CLUSTER_POS: [number, number] = [540, 410];

const CMD: Record<number, string> = {
  1: 'spark-submit --master yarn --deploy-mode client job.py',
  3: 'spark-submit --master yarn --deploy-mode cluster job.py',
  5: 'spark-submit --master "local[4]" job.py',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lidClosed = s === 2 || s === 4;
  const clientDead = s === 2;
  const local = s === 5;
  const modes = s <= 5;
  const driverPos: [number, number] = s >= 3 && s <= 4 ? CLUSTER_POS : local ? [180, 440] : CLIENT_POS;
  const driverTone: Tone = clientDead ? 'danger' : s === 4 ? 'success' : 'accent';
  const laptopTone: Tone = lidClosed ? 'danger' : 'muted';

  return (
    <>
      <SceneTitle sub="the deploy mode decides where the driver process runs">Client, cluster and local mode</SceneTitle>

      <Swimlane x={30} y={170} w={300} h={460} title="your machine" tone="muted" active={s === 1 || local} show={modes} />
      <Swimlane x={360} y={170} w={610} h={460} title="cluster" tone="info" active={s === 3 || s === 4} dim={local || clientDead} show={modes} />
      <NetNode kind="client" x={LAPTOP[0]} y={LAPTOP[1]} size={96} tone={laptopTone} label={lidClosed ? 'lid closed' : 'laptop'} show={modes} glow={lidClosed} />

      {/* executors */}
      {EXY.map((y, i) => (
        <Box key={i} x={EXX} y={y} w={220} h={76} label={`executor ${i + 1}`} labelSize="sm" tone="info" fill="soft" show={modes} opacity={clientDead || local ? 0.3 : 1} />
      ))}

      {/* driver */}
      <Box x={driverPos[0]} y={driverPos[1]} w={200} h={84} label={clientDead ? 'driver: gone' : 'driver'} sub={s >= 3 && s <= 4 ? 'on a cluster machine' : local ? 'one process' : 'on your laptop'} tone={driverTone} fill="soft" strokeWidth="bold" show={s >= 1 && s <= 5} glow={s === 4} glowTone="success" opacity={clientDead ? 0.5 : 1} delay={s === 3 ? 1.1 : 0} />
      {s === 3 && <Travel path={[[LAPTOP[0] + 50, LAPTOP[1]], [CLUSTER_POS[0], LAPTOP[1]], [CLUSTER_POS[0], CLUSTER_POS[1] - 42]]} label="job.py" tone="warning" duration={1} delay={0.1} absorb />}
      {(s === 1 || s === 3 || s === 4) &&
        EXY.map((y, i) => <Arrow key={`${s}-${i}`} from={[driverPos[0] + 100, driverPos[1]]} to={[EXX - 110, y]} tone={s === 4 ? 'success' : 'accent'} trim={6} head="none" delay={(s === 3 ? 1.8 : 0.3) + i * 0.1} />)}
      {clientDead && EXY.map((y, i) => <Arrow key={`d-${i}`} from={[CLIENT_POS[0] + 100, CLIENT_POS[1]]} to={[EXX - 110, y]} tone="danger" dashed trim={6} head="none" />)}

      {/* local threads */}
      <Cells values={['t1', 't2', 't3', 't4']} x={180 - 108} y={565} cell={50} gap={8} indices={false} highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' }} show={local} delay={0.5} />

      {/* captions on stage */}
      <Label x={500} y={685} size="md" tone="accent" show={s === 0} delay={0.3}>
        where does the driver run?
      </Label>
      <Label x={CLIENT_POS[0]} y={560} size="sm" tone="muted" wrap={270} show={s === 1} delay={0.6}>
        output prints on your screen
      </Label>
      <Label x={650} y={680} size="sm" tone="danger" show={clientDead} delay={0.5}>
        no driver → the whole application fails
      </Label>
      <Label x={650} y={680} size="sm" tone="success" show={s === 4} delay={0.5}>
        the job keeps running; logs stay in the cluster
      </Label>
      <Label x={500} y={690} size="sm" mono tone="accent" show={s === 1 || s === 3 || s === 5} delay={0.2}>
        {CMD[s] ?? ''}
      </Label>

      {/* when to use which */}
      <Table
        x={60}
        y={190}
        columns={['mode', 'driver runs', 'use it for']}
        colW={[160, 330, 390]}
        rowH={66}
        rows={[
          ['client', 'where you submitted', 'notebooks, debugging'],
          ['cluster', 'inside the cluster', 'scheduled production jobs'],
          ['local', 'one process, threads', 'development, tests'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="danger" wrap={860} show={s === 7} delay={0.4}>
        A nightly job in client mode dies with the session that started it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where the driver lives',
  steps: [
    { caption: 'A Spark application has one **driver**, the process that runs your program and coordinates the executors. The **deploy mode** answers one question: where does that driver run?', duration: 8500 },
    { caption: '**Client mode**: the driver runs on the machine you submitted from, such as your laptop or a notebook server. The executors are in the cluster. Output and errors print right on your screen: handy for exploring and debugging.', duration: 11000 },
    { caption: 'Now close the laptop lid. The driver lived there, so it is **gone**. Executors have nobody to report to, and the whole application **fails**.', duration: 9000 },
    { caption: '**Cluster mode**: `spark-submit` ships your program to the cluster, and the cluster manager starts the driver on one of the **cluster\'s own machines**. Your laptop only submitted the job.', duration: 10000 },
    {
      caption: 'Close the laptop again. This time the driver is inside the cluster, so the job **keeps running**. You read its logs in the cluster later. This is why scheduled production jobs use cluster mode.',
      duration: 10500,
      checkpoint: {
        prompt: 'The job was submitted in cluster mode. You close the laptop. What happens?',
        options: ['The job fails, like in client mode', 'The job keeps running: the driver is inside the cluster', 'The job pauses until the laptop wakes up'],
        answer: 1,
        explanation: 'In cluster mode the laptop only submitted the job; the driver runs on a cluster machine, so the laptop can disconnect.',
      },
    },
    { caption: '**Local mode**: no cluster at all. The driver and the work run in **one process** on one machine, with threads (parallel lines of work inside the process) standing in for executor cores. `local[4]` uses 4 threads; `local[*]` uses every core.', duration: 11500 },
    { caption: 'Rule of thumb: client mode for notebooks and debugging, cluster mode for scheduled production jobs, local mode for writing and testing code on small data.', duration: 9000 },
    { caption: 'Interview answer: the deploy mode is where the driver runs. Client mode keeps it on the submitting machine, so the job dies if that machine goes away; cluster mode runs it inside the cluster for production; local mode runs everything in one process for development.', duration: 11500 },
  ],
  Scene,
});
