'use client';
import { Box, Cells, CodeBlock, Label, Pipeline, SceneTitle, Swimlane, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { PipelineStage, StageStatus, Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the job accent · stage 1 info · stage 2 success · the shuffle boundary warning
 *   tasks waiting muted → running warning → done success
 */

const CODE = 'df = spark.read.parquet("sales")\nclean = df.filter(df.amount > 0)\nby_city = clean.groupBy("city").sum("amount")\nby_city.write.parquet("totals")';
const DAG_Y = 495;
const X0 = 55;
const GAP = 235;
const W = 180;
const nodeX = (col: number) => X0 + col * GAP + W / 2;
const TASK_Y = 672;
const T1_X = 70;
const T2_X = 560;
const CELL = 78;
const TG = 16;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stagesOn = s >= 3;
  const st1: StageStatus = s === 5 ? 'running' : s >= 6 ? 'done' : 'idle';
  const st2: StageStatus = s === 6 ? 'running' : s >= 7 ? 'done' : 'idle';
  const dag: PipelineStage[] = [
    { id: 'read', label: 'read', sub: 'sales', col: 0, status: st1 },
    { id: 'filter', label: 'filter', sub: 'amount > 0', col: 1, status: st1 },
    { id: 'sum', label: 'sum', sub: 'per city', col: 2, status: st2 },
    { id: 'write', label: 'write', sub: 'totals', col: 3, status: st2 },
  ];
  const t1: Tone = s === 5 ? 'warning' : s >= 6 ? 'success' : 'muted';
  const t2: Tone = s === 6 ? 'warning' : s >= 7 ? 'success' : 'muted';
  const all = (n: number, t: Tone) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, t])) as Record<number, Tone>;

  return (
    <>
      <SceneTitle sub="one action → one job → stages cut at shuffles → one task per partition">Jobs, stages and tasks</SceneTitle>

      <CodeBlock x={40} y={140} w={920} code={CODE} lineH={40} highlight={c.pick({ 0: [4], 1: [], 3: [3], 4: [] })} highlightTone={s === 3 ? 'warning' : 'accent'} show={s <= 7} />

      {/* the job */}
      <Box x={500} y={DAG_Y - 10} w={940} h={190} tone="accent" fill="none" dashed tag="job 1, started by write" show={s >= 2 && s <= 7} />

      {/* stages */}
      <Swimlane x={45} y={DAG_Y - 85} w={435} h={140} title="stage 1" tone="info" active={s === 5} show={stagesOn && s <= 7} />
      <Swimlane x={520} y={DAG_Y - 85} w={435} h={140} title="stage 2" tone="success" active={s === 6} show={stagesOn && s <= 7} />
      <Label x={500} y={DAG_Y + 70} size="sm" tone="warning" show={stagesOn && s <= 7} delay={s === 3 ? 0.6 : 0}>
        shuffle
      </Label>

      {/* the DAG */}
      <Pipeline x={X0} y={DAG_Y} stages={dag} edges={[['read', 'filter'], ['filter', 'sum'], ['sum', 'write']]} colGap={GAP} w={W} h={66} show={s >= 1 && s <= 7} />

      {/* tasks */}
      <Label x={T1_X} y={TASK_Y - 70} size="sm" tone="info" anchor="start" show={s >= 4 && s <= 7}>
        4 partitions → 4 tasks
      </Label>
      <Cells values={['t1', 't2', 't3', 't4']} x={T1_X} y={TASK_Y} cell={CELL} gap={TG} indices={false} highlight={all(4, t1)} show={s >= 4 && s <= 7} stagger={0.12} />
      <Label x={T2_X} y={TASK_Y - 70} size="sm" tone={s === 5 ? 'muted' : 'success'} anchor="start" show={s >= 4 && s <= 7}>
        {s === 5 ? 'waiting for all of stage 1' : '3 shuffle partitions → 3 tasks'}
      </Label>
      <Cells values={['t5', 't6', 't7']} x={T2_X} y={TASK_Y} cell={CELL} gap={TG} indices={false} highlight={all(3, t2)} show={s >= 4 && s <= 7} stagger={0.12} />

      {/* rows crossing the shuffle */}
      {s === 6 &&
        [0, 1, 2, 3].map((i) => (
          <Travel key={i} path={[[cellX(T1_X, i, CELL, TG), TASK_Y - 40], [cellX(T1_X, i, CELL, TG), TASK_Y - 52], [cellX(T2_X, i % 3, CELL, TG), TASK_Y - 52], [cellX(T2_X, i % 3, CELL, TG), TASK_Y - 40]]} label="rows" tone="warning" duration={1.1} delay={0.1 + i * 0.15} absorb />
        ))}

      {/* the hierarchy */}
      <Label x={500} y={250} size="md" tone="accent" show={s === 8} delay={0.2}>
        action → 1 job
      </Label>
      <Label x={500} y={340} size="md" tone="warning" show={s === 8} delay={0.5}>
        job → stages, cut at every shuffle
      </Label>
      <Label x={500} y={430} size="md" tone="success" show={s === 8} delay={0.8}>
        stage → 1 task per partition, in parallel
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 8} delay={1.1}>
        a stage starts only after the stage before it has finished
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From code to tasks',
  steps: [
    { caption: 'Four lines: read sales, filter, sum per city, write. The first three only build a plan. `write` is the action that makes Spark run it.', duration: 8000 },
    { caption: 'Spark draws the plan as a **DAG**, a directed acyclic graph: steps joined by arrows that only point forward and never loop back.', duration: 8500 },
    { caption: 'Every action starts one **job**. This `write` is job 1, and the whole DAG belongs to it.', duration: 7000 },
    {
      caption: 'Spark cuts the job into **stages** where rows must be regrouped across machines by a key: a **shuffle**. To sum per city, all Pune rows must meet in one place, so `groupBy` splits the job in two.',
      duration: 12000,
      checkpoint: {
        prompt: 'Where will Spark cut this job into stages?',
        options: ['After every line of code', 'At the groupBy, where rows must move between machines by city', 'At the write, because it touches storage'],
        answer: 1,
        explanation: 'Read and filter work row by row inside each partition, so they chain together. Grouping by city needs a shuffle, and a shuffle is a stage boundary.',
      },
    },
    { caption: 'Each stage runs as **one task per partition**. The sales data has 4 partitions, so stage 1 has 4 tasks. Stage 2 gets one task per partition after the shuffle; that count is a setting, 3 here.', duration: 11500 },
    { caption: 'Stage 1 runs: its 4 tasks run in parallel, one per executor core. Each task reads, filters and writes its results out grouped by city, back to back. Stage 2 waits.', duration: 10000 },
    { caption: 'Only when **every** stage 1 task is done can stage 2 start, because any of them may hold Pune rows. The rows cross the shuffle, and 3 tasks sum per city and write.', duration: 11000 },
    { caption: 'So more partitions mean more parallel tasks, and every shuffle adds a stage boundary and a wait. The Spark UI shows exactly these jobs, stages and task counts.', duration: 9500 },
    { caption: 'Interview answer: each action starts a job. Spark cuts the job\'s DAG into stages at every shuffle and runs each stage as one task per partition, in parallel on executor cores. A stage starts only when the stages it depends on have finished.', duration: 12000 },
  ],
  Scene,
});
