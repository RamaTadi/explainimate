'use client';
import { Box, CodeBlock, Label, Pipeline, SceneTitle, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   models waiting muted · model being built accent · model built success
 *   ref() and the compiled name accent / info · hardcoded name danger
 */

const PX = 40;
const PY = 230;
const COL = 340;
const W = 260;
const ROW = 120;

const MODELS = [
  { id: 'stg_orders', col: 0, row: 0 },
  { id: 'stg_customers', col: 0, row: 1 },
  { id: 'daily_revenue', col: 1, row: 0 },
  { id: 'customer_orders', col: 1, row: 1 },
];
const EDGES = [
  ['stg_orders', 'daily_revenue'],
  ['stg_orders', 'customer_orders'],
  ['stg_customers', 'customer_orders'],
] as const;

const I: StageStatus = 'idle';
const R: StageStatus = 'running';
const D: StageStatus = 'done';
const STATUS: Record<number, StageStatus[]> = {
  0: [I, I, I, I],
  4: [R, R, I, I],
  5: [D, D, R, R],
  6: [D, D, D, D],
  7: [I, I, I, I],
};

const SRC = `-- models/customer_orders.sql
select c.name, count(*) as orders
from {{ ref('stg_orders') }} as o
join {{ ref('stg_customers') }} as c
  on o.customer_id = c.id
group by c.name`;
const COMPILED = `-- compiled: what the warehouse receives
select c.name, count(*) as orders
from analytics.stg_orders as o
join analytics.stg_customers as c
  on o.customer_id = c.id
group by c.name`;
const HARD = `from analytics.stg_orders as o      -- typed by hand
join analytics.stg_customers as c   -- dbt sees no link`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATUS);
  const stages: PipelineStage[] = MODELS.map((m, i) => ({ id: m.id, label: m.id, sub: st[i] === 'done' ? 'built' : st[i] === 'running' ? 'building' : '.sql file', col: m.col, row: m.row, status: s >= 1 && s <= 2 && m.id === 'customer_orders' ? 'running' : st[i] }));
  const graph = s <= 6;

  return (
    <>
      <SceneTitle sub="one SELECT per file; ref() links them">Models and ref()</SceneTitle>

      <Pipeline stages={stages} edges={s >= 3 && s <= 6 ? EDGES : []} x={PX} y={PY} colGap={COL} w={W} h={70} rowGap={ROW} show={graph} />
      <Label x={845} y={PY + ROW / 2} size="sm" tone="muted" wrap={200} show={s === 0} delay={0.6}>
        four models: each becomes one table or view
      </Label>

      {/* ref in the source, real names after compiling */}
      <CodeBlock x={40} y={440} w={920} lineH={38} lang="sql" code={s === 2 ? COMPILED : SRC} highlight={[3, 4]} highlightTone={s === 2 ? 'info' : 'accent'} show={s >= 1 && s <= 2} />
      <Label x={845} y={PY + ROW / 2} size="sm" tone={s === 2 ? 'info' : 'accent'} wrap={200} show={s >= 1 && s <= 2} delay={0.8}>
        {s === 2 ? 'ref() became the real table name' : '{{ }} is filled in by dbt'}
      </Label>

      {/* the graph and the run */}
      <Label x={500} y={510} size="sm" tone="accent" wrap={880} show={s === 3} delay={0.6}>
        each ref() is an arrow: built from the refs alone
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 3} delay={1.1}>
        a DAG: one-way arrows, no loops
      </Label>
      <Label x={500} y={520} size="sm" tone="accent" wrap={880} show={s >= 4 && s <= 6}>
        {['', '', '', '', 'wave 1: nothing upstream, both staging models in parallel', 'wave 2: both inputs built, so both start', 'every model built after its inputs, nobody wrote the order'][s] ?? ''}
      </Label>

      {/* hardcoding */}
      <CodeBlock x={40} y={440} w={920} lineH={40} lang="sql" code={HARD} highlight={[1, 2]} highlightTone="danger" show={s === 7} delay={0.3} />
      <Box x={500} y={250} w={860} h={150} tone="danger" fill="soft" show={s === 7}>
        <Label y={-35} size="sm">no ref(): no arrow, so no guaranteed order</Label>
        <Label y={5} size="sm" tone="muted">customer_orders may run before stg_orders refreshes</Label>
        <Label y={42} size="sm" tone="muted">and the name never switches to your dev schema</Label>
      </Box>

      {/* summary */}
      <Box x={500} y={420} w={880} h={260} tone="accent" fill="soft" show={s === 8}>
        <Label y={-80} size="md">model = one SELECT file = one table or view</Label>
        <Label y={-25} size="sm" tone="info">ref() compiles to the real table name per environment</Label>
        <Label y={20} size="sm" tone="accent">and records a dependency</Label>
        <Label y={65} size="sm" tone="success">all refs form a DAG; dbt runs it in order</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'ref() builds the graph',
  steps: [
    { caption: 'A dbt project of four **models**. Each model is one `SELECT` in one `.sql` file and becomes one table or view, named after the file.', duration: 8500 },
    { caption: '`customer_orders` needs the two staging models. Instead of table names it writes `{{ ref(\'stg_orders\') }}`. The `{{ }}` markers are filled in by dbt before any SQL reaches the warehouse.', duration: 11000 },
    { caption: 'Job one of `ref()`: when compiling, dbt swaps in the **real table name**, here `analytics.stg_orders`. In a developer\'s own schema it would compile to their copy instead.', duration: 10500 },
    { caption: 'Job two: dbt **records a dependency** for every `ref()`. All of them together form a **DAG**, a directed acyclic graph: one-way arrows and no loops.', duration: 10000 },
    {
      caption: 'On `dbt run`, models with nothing upstream start first. Both staging models ref nothing, so they build **in parallel**.',
      duration: 9000,
      checkpoint: {
        prompt: 'dbt run starts. Which models are built first?',
        options: ['customer_orders, because it is the final result', 'stg_orders and stg_customers, together', 'All four at once'],
        answer: 1,
        explanation: 'The staging models ref no other model, so nothing has to finish before them; the others wait for their inputs.',
      },
    },
    { caption: '`daily_revenue` needs only `stg_orders`; `customer_orders` needs both. Both inputs are built now, so the two start together.', duration: 9000 },
    { caption: 'Every model was built after its inputs, and nobody wrote that order down: dbt read it from the `ref()` calls.', duration: 8000 },
    { caption: 'Typing `analytics.stg_orders` by hand gives the same SQL but **no arrow**. dbt may build `customer_orders` before `stg_orders` refreshes, reading stale data, and the name never switches to dev.', duration: 11500 },
    { caption: 'The interview answer: a model is a SELECT file built into a table or view. `ref()` compiles to the right table name and records the dependency; together the refs form a DAG that dbt runs in order.', duration: 10500 },
  ],
  Scene,
});
