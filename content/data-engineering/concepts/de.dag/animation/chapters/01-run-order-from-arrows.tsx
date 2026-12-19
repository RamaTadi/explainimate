'use client';
import { Arrow, Box, CodeBlock, Label, Pipeline, SceneTitle, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   task waiting ink · task running accent · task done success
 *   the cycle and the rejection danger
 */

const PX = 50;
const PY = 250;
const COL = 230;
const W = 180;
const ROW = 150;

const TASKS = [
  { id: 'orders', label: 'orders', sub: 'extract', col: 0, row: 0 },
  { id: 'customers', label: 'customers', sub: 'extract', col: 0, row: 1 },
  { id: 'join', label: 'join', sub: '', col: 1, row: 0.5 },
  { id: 'aggregate', label: 'aggregate', sub: '', col: 2, row: 0.5 },
  { id: 'load', label: 'load', sub: 'warehouse', col: 3, row: 0 },
  { id: 'report', label: 'report', sub: 'email', col: 3, row: 1 },
];
const EDGES = [
  ['orders', 'join'],
  ['customers', 'join'],
  ['join', 'aggregate'],
  ['aggregate', 'load'],
  ['aggregate', 'report'],
] as const;

const I: StageStatus = 'idle';
const R: StageStatus = 'running';
const D: StageStatus = 'done';
/** Status per task (in TASKS order), per step. */
const STATUS: Record<number, StageStatus[]> = {
  0: [I, I, I, I, I, I],
  2: [R, R, I, I, I, I],
  3: [D, D, D, R, I, I],
  4: [D, D, D, D, R, R],
  5: [I, I, I, I, I, I],
};
const WAVE: Record<number, string> = { 2: 'wave 1: nothing upstream, both start together', 3: 'wave 2, 3: join once both extracts succeed, then aggregate', 4: 'wave 4: load and report in parallel' };

const CODE = `[extract_orders, extract_customers] >> join
join >> aggregate >> [load_warehouse, send_report]`;

const cx = (col: number) => PX + col * COL + W / 2;
const cy = (row: number) => PY + row * ROW;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATUS);
  const stages: PipelineStage[] = TASKS.map((t, i) => ({ id: t.id, label: t.label, sub: s === 4 && i < 4 ? 'done' : t.sub || undefined, col: t.col, row: t.row, status: st[i] }));
  const graph = s <= 5;

  return (
    <>
      <SceneTitle sub="directed acyclic graph: tasks and what they wait for">DAGs</SceneTitle>

      <Pipeline stages={stages} edges={s >= 1 ? EDGES : []} x={PX} y={PY} colGap={COL} w={W} h={70} rowGap={ROW} show={graph} />

      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={s === 0} delay={0.5}>
        each box is a task: one unit of work
      </Label>
      <CodeBlock x={40} y={500} w={920} lineH={40} code={CODE} highlight={c.pick({ 0: [], 1: [1, 2], 2: [] })} show={s === 1} delay={0.6} />
      <Label x={cx(0.5)} y={cy(0) - 60} size="xs" tone="muted" show={s === 1} delay={1}>A &gt;&gt; B: B runs after A succeeds</Label>

      <Label x={500} y={560} size="sm" tone="accent" wrap={880} show={s >= 2 && s <= 4}>{WAVE[s] ?? ''}</Label>
      <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 4} delay={1}>
        the run order came from the arrows alone: a topological order
      </Label>

      {/* the cycle */}
      <Arrow from={[cx(3), cy(0) - 36]} to={[cx(0), cy(0) - 36]} bend={0.1} tone="danger" dashed width="bold" label="load >> orders" labelSize="xs" show={s === 5} delay={0.3} />
      <Box x={500} y={600} w={860} h={110} tone="danger" fill="soft" show={s === 5} delay={1.4}>
        <Label y={-18} size="sm">orders waits for load, which waits for orders:</Label>
        <Label y={18} size="sm" tone="muted">nothing can start, so the DAG is refused</Label>
      </Box>

      <Box x={500} y={420} w={880} h={180} tone="accent" fill="soft" show={s === 6}>
        <Label y={-50} size="sm">tasks are nodes, arrows mean "runs after this succeeds"</Label>
        <Label y={-10} size="sm" tone="muted">start every task whose upstream is done:</Label>
        <Label y={22} size="sm" tone="muted">independent tasks run in parallel</Label>
        <Label y={60} size="sm" tone="danger">no cycles, or nothing can ever start</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Run order from arrows',
  steps: [
    { caption: 'A daily sales pipeline has six **tasks**: two extracts, a join, an aggregate, a load and a report. On their own they say nothing about order.', duration: 8000 },
    { caption: 'Arrows add the order. `A >> B` means B runs only after A succeeds. Arrows point one way, so the graph is **directed**. A is **upstream** of B.', duration: 10000 },
    { caption: 'The orchestrator starts every task whose upstream tasks are all done. The two extracts have nothing upstream, so they start **together**.', duration: 9500 },
    { caption: 'When both extracts succeed, `join` can start; when it finishes, `aggregate` starts. Each task waits only for its own arrows.', duration: 9000 },
    { caption: '`load` and `report` both depend only on `aggregate`, so they run in parallel. Nobody wrote the order down: it fell out of the arrows. Such an order is called a **topological order**.', duration: 10500 },
    {
      caption: 'Now someone adds `load >> orders`. Follow the arrows: orders, join, aggregate, load, and back to orders. Every task in the loop waits for another, so none can start. Airflow refuses to load a DAG with a cycle.',
      duration: 12500,
      checkpoint: {
        prompt: 'Someone adds an arrow from load back to orders. What happens when the pipeline runs?',
        options: ['It runs forever in a loop', 'Nothing can start: the DAG is rejected', 'Load simply runs first'],
        answer: 1,
        explanation: 'A cycle means each task in it waits for another one in it. No task can go first, so there is no valid order, and the orchestrator refuses the DAG.',
      },
    },
    { caption: 'The interview answer: a DAG is a directed acyclic graph of tasks. The orchestrator runs each task once its upstream tasks succeed, so independent ones run in parallel. It must have no cycles; repeats come from scheduling new runs.', duration: 11000 },
  ],
  Scene,
});
