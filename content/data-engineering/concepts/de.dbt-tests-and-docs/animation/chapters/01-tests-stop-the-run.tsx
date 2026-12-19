'use client';
import { Box, CodeBlock, Label, Pipeline, SceneTitle, Table, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   waiting muted · running accent · passed success · failed danger · skipped faint
 *   the YAML file and docs info
 */

const SRC_YML = `sources:
  - name: shop
    tables:
      - name: orders`;
const SRC_SQL = `select order_id, status, amount
from {{ source('shop', 'orders') }}`;
const TESTS = `models:
  - name: stg_orders
    description: "One row per order"
    columns:
      - name: order_id
        tests: [unique, not_null]
      - name: status
        tests:
          - accepted_values: {values: [placed, shipped]}`;
const UNIQUE_SQL = `-- test: unique(order_id) on stg_orders
select order_id, count(*)
from analytics.stg_orders
group by order_id
having count(*) > 1`;

const I: StageStatus = 'idle';
const R: StageStatus = 'running';
const D: StageStatus = 'done';
const F: StageStatus = 'failed';
const K: StageStatus = 'skipped';
const NODES = [
  { id: 'src', label: 'shop.orders', sub: 'source', col: 0, row: 0.5 },
  { id: 'stg', label: 'stg_orders', sub: 'model', col: 1, row: 0.5 },
  { id: 'test', label: 'tests', sub: 'on stg_orders', col: 2, row: 0.5 },
  { id: 'rev', label: 'daily_revenue', sub: 'model', col: 3, row: 0 },
  { id: 'top', label: 'top_customers', sub: 'model', col: 3, row: 1 },
];
const EDGES = [
  ['src', 'stg'],
  ['stg', 'test'],
  ['test', 'rev'],
  ['test', 'top'],
] as const;
const STATUS: Record<number, StageStatus[]> = {
  3: [D, D, R, I, I],
  4: [D, D, F, K, K],
};
const SUB: Record<number, Record<string, string>> = {
  3: { test: '3 tests running' },
  4: { test: 'unique failed', rev: 'skipped', top: 'skipped' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const run = s === 3 || s === 4;
  const st = STATUS[s] ?? [I, I, I, I, I];
  const subs = SUB[s] ?? {};
  const stages: PipelineStage[] = NODES.map((n, i) => ({ id: n.id, label: n.label, sub: subs[n.id] ?? n.sub, col: n.col, row: n.row, status: st[i] }));

  return (
    <>
      <SceneTitle sub="sources in, tests between models, docs out">dbt tests and docs</SceneTitle>

      {/* sources */}
      <CodeBlock x={40} y={150} w={920} lineH={34} lang="bash" title="sources.yml" code={SRC_YML} show={s === 0} />
      <CodeBlock x={40} y={385} w={920} lineH={38} lang="sql" title="models/stg_orders.sql" code={SRC_SQL} highlight={[2]} show={s === 0} delay={0.8} />
      <Label x={500} y={600} size="sm" tone="accent" wrap={880} show={s === 0} delay={1.6}>
        source() is ref() for raw tables other tools loaded
      </Label>
      <Label x={500} y={645} size="sm" tone="muted" wrap={880} show={s === 0} delay={2}>
        now they are in the graph, and can be tested
      </Label>

      {/* declaring tests */}
      <CodeBlock x={40} y={150} w={920} lineH={34} size="xs" lang="bash" title="models/schema.yml" code={TESTS} highlight={c.pick({ 1: [6, 9] })} highlightTone="info" show={s === 1} />
      <Label x={500} y={560} size="sm" tone="info" wrap={880} show={s === 1} delay={0.8}>
        built in: unique, not_null, accepted_values, relationships
      </Label>
      <Label x={500} y={605} size="sm" tone="muted" wrap={880} show={s === 1} delay={1.2}>
        or write your own test as a SQL file
      </Label>

      {/* a test is a query */}
      <CodeBlock x={40} y={150} w={920} lineH={38} lang="sql" code={UNIQUE_SQL} highlight={[5]} show={s === 2} />
      <Box x={500} y={530} w={760} h={110} tone="success" fill="soft" show={s === 2} delay={0.8}>
        <Label y={-20} size="sm">a test returns the rows that break the rule</Label>
        <Label y={20} size="sm" tone="muted">0 rows: pass · any rows: fail</Label>
      </Box>

      {/* dbt build */}
      <Pipeline stages={stages} edges={EDGES} x={30} y={260} colGap={240} w={210} h={72} rowGap={130} show={run} />
      <Label x={500} y={480} size="sm" tone="accent" wrap={880} show={s === 3} delay={0.4}>
        dbt build: each model, then its tests, then what depends on it
      </Label>
      <Table x={290} y={510} label="unique test returned 1 row" columns={['order_id', 'count(*)']} colW={[200, 220]} rowH={46} rows={[['7', '2']]} highlightRows={{ 0: 'danger' }} show={s === 4} delay={0.6} />
      <Label x={500} y={670} size="sm" tone="danger" wrap={880} show={s === 4} delay={1.2}>
        downstream skipped: the duplicate never reaches a dashboard
      </Label>

      {/* docs site */}
      <Box x={500} y={430} w={900} h={470} tone="info" fill="surface" show={s === 5}>
        <Label x={-420} y={-200} anchor="start" size="xs" tone="faint" mono>dbt docs generate · docs website</Label>
        <Label x={-420} y={-150} anchor="start" size="lg">stg_orders</Label>
        <Label x={-420} y={-105} anchor="start" size="sm" tone="muted">One row per order</Label>
        <Label x={-420} y={-50} anchor="start" size="sm" mono>order_id</Label>
        <Label x={-220} y={-50} anchor="start" size="sm" tone="muted" mono>unique, not_null</Label>
        <Label x={-420} y={-10} anchor="start" size="sm" mono>status</Label>
        <Label x={-220} y={-10} anchor="start" size="sm" tone="muted" mono>accepted_values</Label>
        <Label x={-420} y={45} anchor="start" size="xs" tone="faint">lineage</Label>
      </Box>
      <Pipeline
        stages={[
          { id: 'a', label: 'shop.orders', col: 0, status: 'idle' },
          { id: 'b', label: 'stg_orders', col: 1, status: 'running' },
          { id: 'c', label: 'daily_revenue', col: 2, status: 'idle' },
        ]}
        edges={[['a', 'b'], ['b', 'c']]}
        x={80}
        y={560}
        colGap={290}
        w={220}
        h={56}
        show={s === 5}
        delay={0.6}
      />

      {/* summary */}
      <Box x={500} y={420} w={880} h={260} tone="accent" fill="soft" show={s === 6}>
        <Label y={-85} size="md">sources, tests and docs live in YAML</Label>
        <Label y={-30} size="sm" tone="muted">source(): raw inputs, in the graph</Label>
        <Label y={10} size="sm" tone="muted">a test is a query returning bad rows</Label>
        <Label y={50} size="sm" tone="danger">dbt build: a failed test skips everything downstream</Label>
        <Label y={90} size="sm" tone="info">descriptions become a docs site with lineage</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Tests stop the run',
  steps: [
    { caption: 'Raw tables are loaded by other tools, so dbt does not build them. You declare them as **sources** in a YAML file and use `source()` in SQL, just as `ref()` points at a model.', duration: 11000 },
    { caption: '**Tests** go in a YAML file next to the models: for each column, the rules it must pass. Here `order_id` must be `unique` and `not_null`, and `status` may only be `placed` or `shipped`.', duration: 12000 },
    { caption: 'Each test compiles to a query that **returns the bad rows**. `unique` groups by `order_id` and keeps groups seen more than once. Zero rows means pass.', duration: 10500 },
    { caption: '`dbt build` walks the graph: it builds `stg_orders`, then runs its tests, and only then the models that depend on it.', duration: 9000 },
    {
      caption: 'Today `order_id 7` arrived twice. The `unique` test returns one row, so it **fails**, and every model downstream is **skipped**. The duplicate never reaches a dashboard.',
      duration: 11500,
      checkpoint: {
        prompt: 'The unique test on stg_orders returns one row. What happens to daily_revenue and top_customers?',
        options: ['They build anyway, with a warning', 'They are skipped', 'dbt deletes the duplicate and continues'],
        answer: 1,
        explanation: 'A failing test stops everything downstream of the tested model in dbt build, so bad data does not spread. dbt does not fix the data for you.',
      },
    },
    { caption: 'The `description` lines are not just comments. `dbt docs generate` builds a documentation website: each model, its columns, their tests and a **lineage** graph of what it is built from.', duration: 10500 },
    { caption: 'The interview answer: declare sources and tests in YAML; each test is a query returning failing rows; `dbt build` runs models then tests and skips downstream on failure; descriptions become docs.', duration: 10500 },
  ],
  Scene,
});
