'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   processing steps ink · disk hand-offs danger · memory info
 *   data in flight warning · total time: MapReduce danger, Spark success · key point accent
 */

const MR_Y = 265;
const SP_Y = 525;
const MR_DISK = [90, 360, 630, 900];
const MR_STEP = [225, 495, 765];
const SP_STEP = [300, 500, 700];
const STEPS = ['clean', 'join', 'aggregate'];

const mrPath: Point[] = [
  [90, MR_Y], [225, MR_Y], [360, MR_Y], [495, MR_Y], [630, MR_Y], [765, MR_Y], [900, MR_Y],
];
const spPath: Point[] = [
  [90, SP_Y], [300, SP_Y], [500, SP_Y], [700, SP_Y], [900, SP_Y],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const mrOn = s >= 1;
  const spOn = s >= 2;

  return (
    <>
      <SceneTitle sub="same three-step job; what happens between the steps?">Spark vs MapReduce</SceneTitle>

      {/* MapReduce lane */}
      <Swimlane x={30} y={140} w={940} h={230} title="Hadoop MapReduce: a chain of 3 jobs" tone="danger" active={s === 1} dim={s === 2} show={lanes} />
      {MR_DISK.map((x, i) => (
        <NetNode key={`d${i}`} kind="storage" x={x} y={MR_Y} size={62} tone="danger" glow={s === 1 && i > 0 && i < 3} show={lanes} />
      ))}
      {MR_STEP.map((x, i) => (
        <Box key={`m${i}`} x={x} y={MR_Y} w={140} h={58} label={STEPS[i]} labelSize="sm" tone="ink" show={lanes} tag={`job ${i + 1}`} />
      ))}
      <Label x={495} y={340} size="sm" tone="danger" show={s === 1} delay={1}>
        every hand-off: full write to replicated disk, then a full read
      </Label>
      {s === 1 && <Travel path={mrPath} label="rows" tone="warning" duration={5} delay={0.3} />}

      {/* Spark lane */}
      <Swimlane x={30} y={400} w={940} h={230} title="Spark: one planned job" tone="info" active={s === 2} dim={s === 1} show={lanes} />
      <Box x={500} y={SP_Y} w={560} h={110} tone="info" fill="soft" dashed show={lanes} />
      <Label x={500} y={SP_Y + 75} size="sm" tone="info" show={lanes}>
        in memory
      </Label>
      <NetNode kind="storage" x={90} y={SP_Y} size={62} tone="danger" show={lanes} />
      <NetNode kind="storage" x={900} y={SP_Y} size={62} tone="danger" show={lanes} />
      {SP_STEP.map((x, i) => (
        <Box key={`s${i}`} x={x} y={SP_Y} w={140} h={58} label={STEPS[i]} labelSize="sm" tone="ink" show={lanes} />
      ))}
      {s === 2 && <Travel path={spPath} label="rows" tone="warning" duration={2.2} delay={0.3} />}

      {/* repeated passes */}
      <Label x={495} y={340} size="sm" tone="danger" show={s === 3} delay={0.3}>
        10 passes over the same data = 10 full reads from disk
      </Label>
      <Label x={680} y={434} size="sm" tone="success" show={s === 3} delay={0.8}>
        cache once, then 10 passes from memory
      </Label>

      {/* not magic */}
      <Label x={495} y={340} size="sm" tone="muted" show={s === 4} delay={0.3}>
        single pass, simple job: the gap is small
      </Label>
      <Label x={670} y={434} size="sm" tone="danger" show={s === 4} delay={0.3}>
        shuffle files, spills when memory runs out
      </Label>

      {/* time */}
      <Meter x={150} y={685} w={700} h={14} value={mrOn ? 1 : 0} duration={5.3} delay={0.3} tone="danger" label="MapReduce time (illustrative)" show={s >= 1 && s <= 3} />
      <Meter x={150} y={735} w={700 * 0.35} h={14} value={spOn ? 1 : 0} duration={2.5} delay={0.3} tone="success" label="Spark" show={s >= 2 && s <= 3} />

      {/* other differences */}
      <Table
        x={35}
        y={180}
        columns={['', 'MapReduce', 'Spark']}
        colW={[230, 340, 360]}
        rowH={62}
        rows={[
          ['between steps', 'replicated disk', 'memory'],
          ['you write', 'map + reduce code', 'DataFrames, SQL'],
          ['workloads', 'batch', 'batch, SQL, streams, ML'],
          ['lost data', 'rerun from disk copies', 'recompute from lineage'],
        ]}
        highlightCols={{ 2: 'accent' }}
        highlightRows={s === 5 ? { 0: 'accent' } : {}}
        show={s >= 5}
      />
      <Label x={500} y={540} size="md" tone="ink" wrap={880} show={s === 6} delay={0.4}>
        Fewer full disk round trips between steps, and caching for repeated passes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Disk or memory between steps',
  steps: [
    { caption: 'One job with three steps: **clean** the sales, **join** them to customers, **aggregate** per city. Both engines split the work over many machines; the difference is what happens **between** the steps.', duration: 10000 },
    { caption: '**MapReduce** allows one map and one reduce phase per job, so three steps become a **chain of three jobs**. Each writes its full output to HDFS, the cluster file system that copies every block to several machines, and the next job reads it all back.', duration: 12500 },
    { caption: '**Spark** sees the whole program first and plans it as **one job**. Rows flow from clean to join to aggregate **in memory**: read the input once, write the result once. Same work, far fewer disk trips.', duration: 11000 },
    {
      caption: 'The gap is biggest for **repeated passes**. A machine learning algorithm that scans the same data 10 times rereads it from disk 10 times in MapReduce. Spark can **cache** it: keep it in memory after the first read.',
      duration: 12000,
      checkpoint: {
        prompt: 'An algorithm scans the same data 10 times. Where does Spark gain the most over MapReduce?',
        options: ['Nowhere: both read the disk 10 times', 'Spark reads once, caches in memory, and the next 9 passes skip the disk', 'MapReduce is faster because disk is safer'],
        answer: 1,
        explanation: 'MapReduce has no way to keep data in memory between jobs, so every pass reads from disk; Spark can cache after the first read.',
      },
    },
    { caption: 'Not magic. Spark still writes local files when rows must be regrouped across machines (a **shuffle**), and spills to disk when memory runs out. A simple one-pass job gains little.', duration: 10000 },
    { caption: 'Other differences: Spark gives you DataFrames and SQL instead of hand-written map and reduce code, runs SQL, streaming and machine learning in one engine, and recovers lost data by **recomputing it from its recipe** (lineage) instead of from disk copies.', duration: 12000 },
    { caption: 'Interview answer: MapReduce runs a multi-step pipeline as a chain of jobs that each write their full output to replicated disk for the next to read back. Spark plans the whole chain as one job and passes data in memory, so multi-step and iterative jobs run much faster.', duration: 12000 },
  ],
  Scene,
});
