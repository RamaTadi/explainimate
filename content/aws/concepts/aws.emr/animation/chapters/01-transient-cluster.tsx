'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   S3 (input and output data) success · primary node accent · core nodes info · task nodes (Spot) warning
 *   data in flight warning · reclaimed node and lost cluster storage danger
 * Node counts are illustrative.
 */

const S3_IN: Point = [110, 420];
const S3_OUT: Point = [890, 420];
const PRIMARY: Point = [500, 230];
const CORE = [[380, 380], [380, 520]] as const;
const TASK = [[620, 360], [620, 470], [620, 580]] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const up = s >= 1 && s <= 4;
  const gone = s === 5;
  const reclaimed = s >= 3 && s <= 4;
  const workers = [...CORE, ...TASK.filter((_, i) => !(reclaimed && i === 2))];

  return (
    <>
      <SceneTitle sub="launch, run one Spark job, shut down">EMR: a cluster for one job</SceneTitle>

      <NetNode kind="storage" x={S3_IN[0]} y={S3_IN[1]} size={96} tone="success" label="S3: raw" sub="input" show={s <= 5} />
      <NetNode kind="storage" x={S3_OUT[0]} y={S3_OUT[1]} size={96} tone="success" label="S3: results" sub="output" glow={s === 4 || gone} show={s <= 5} />
      <Label x={500} y={420} size="md" tone="muted" show={s === 0} delay={0.6} wrap={420}>
        too much data for one machine, and no cluster yet
      </Label>

      {/* the cluster */}
      <Swimlane x={250} y={170} w={500} h={500} title={gone ? 'cluster terminated' : 'EMR cluster (EC2 + Spark)'} tone={gone ? 'danger' : 'muted'} dim={gone} show={s >= 1 && s <= 5} />
      <NetNode kind="server" x={PRIMARY[0]} y={PRIMARY[1] + 20} size={70} tone="accent" label="primary" sub="coordinates" show={up} delay={s === 1 ? 0.4 : 0} />
      {CORE.map(([x, y], i) => (
        <NetNode key={`core${i}`} kind="server" x={x} y={y} size={66} tone="info" label="core" sub={i === 1 ? 'work + HDFS disk' : undefined} show={up} delay={s === 1 ? 0.9 + i * 0.2 : 0} />
      ))}
      {TASK.map(([x, y], i) => (
        <NetNode key={`task${i}`} kind="cpu" x={x} y={y} size={60} tone={reclaimed && i === 2 ? 'danger' : 'warning'} glow={s === 3 && i === 2} show={up && !(s === 4 && i === 2)} delay={s === 1 ? 1.4 + i * 0.2 : 0} />
      ))}
      <Label x={620} y={305} size="sm" tone="warning" show={up} delay={s === 1 ? 1.4 : 0}>
        task (Spot)
      </Label>
      <Label x={620} y={640} size="xs" tone="danger" show={s === 3} delay={0.8}>
        Spot node taken back by AWS
      </Label>

      {/* read, process, write */}
      {s === 2 && workers.map(([x, y], i) => <Travel key={`rd${i}`} path={[[S3_IN[0] + 50, S3_IN[1]], [x - 35, y]]} size="xs" tone="warning" absorb delay={0.6 + i * 0.2} duration={1} />)}
      {s === 2 && <Travel key="step" path={[[PRIMARY[0], 120], [PRIMARY[0], PRIMARY[1] - 15]]} label="Spark step" size="xs" tone="accent" absorb delay={0.1} duration={0.6} />}
      {s === 3 && <Travel key="redo" path={[[TASK[2][0], TASK[2][1]], [TASK[1][0], TASK[1][1] + 30]]} label="redo its piece" size="xs" tone="warning" absorb delay={1.4} duration={0.9} />}
      {s === 4 && workers.map(([x, y], i) => <Travel key={`wr${i}`} path={[[x + 35, y], [S3_OUT[0] - 50, S3_OUT[1]]]} size="xs" tone="warning" absorb delay={0.3 + i * 0.2} duration={1} />)}

      {/* terminated */}
      <Box x={500} y={430} w={400} h={120} tone="danger" fill="soft" label="cluster disks (HDFS) gone" sub="only S3 keeps data" labelSize="sm" show={gone} delay={0.6} />
      <Label x={500} y={600} size="sm" tone="success" show={gone} delay={1.4} wrap={440}>
        input and output are safe in S3; billing for the machines stops
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'Glue', 'EMR']}
        colW={[220, 300, 360]}
        rowH={66}
        rows={[
          ['servers', 'none (serverless)', 'a cluster you size'],
          ['control', 'little', 'full: versions, tools'],
          ['best for', 'routine ETL', 'big, custom jobs'],
          ['cost lever', 'worker-seconds', 'Spot, right-sizing'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        Managed Spark cluster on EC2: primary coordinates, core computes and stores, task computes on Spot. Data in S3, so clusters can be short-lived.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A cluster for one job',
  steps: [
    { caption: 'Every night, a Spark job must process far more data than one machine can handle. The data sits in S3, and there is no cluster yet.', duration: 8500 },
    { caption: '**EMR** launches a cluster of EC2 instances with Spark installed. A **primary node** coordinates. **Core nodes** do work and hold the cluster\'s own disk storage, **HDFS**. **Task nodes** only compute.', duration: 12500 },
    { caption: 'The job is submitted as a **step**. Spark splits the input in S3 into pieces, and every core and task node reads and processes its own piece in parallel.', duration: 10500 },
    { caption: 'Task nodes are often **Spot instances**: spare EC2 capacity, sold cheaply, that AWS can take back. One is reclaimed mid-job. It stored nothing, so Spark just reruns its piece on another node.', duration: 12500 },
    { caption: 'When the work is done, every node writes its results back to **S3**, not to the cluster\'s own disks.', duration: 8000 },
    {
      caption: 'Then the cluster **terminates** itself, and billing for the machines stops. Its own disks vanish with it, but the input and output are safe in S3, because **storage is separate from compute**.',
      duration: 12000,
      checkpoint: {
        prompt: 'The job wrote its results to S3, then the cluster terminated. What happens to the results?',
        options: ['They are lost with the cluster', 'They stay in S3, ready to query', 'They are copied into Glue automatically'],
        answer: 1,
        explanation: 'S3 is independent of the cluster. Only data kept on the cluster\'s own disks (HDFS) disappears when it shuts down.',
      },
    },
    { caption: '**Glue or EMR?** Glue is serverless Spark with little to manage, good for routine ETL. EMR is a cluster you size and tune: full control, other tools, and Spot savings for big, steady workloads, at the cost of more work.', duration: 12500 },
    { caption: 'The interview answer: EMR is a managed cluster of EC2 instances running Spark and other big-data tools. Primary coordinates, core nodes compute and store, task nodes compute and suit Spot. Keep data in S3 so clusters can be transient.', duration: 13000 },
  ],
  Scene,
});
