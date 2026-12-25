'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the config line accent · stored rows info · new rows success
 *   costs that hurt warning · nothing stored muted
 */

const kind = (k: string) => `{{ config(materialized='${k}') }}
select order_id, order_date, amount
from {{ ref('stg_orders') }}
where amount > 0`;
const INCR = `${kind('incremental')}
{% if is_incremental() %}
  and order_date > (select max(order_date) from {{ this }})
{% endif %}`;

const CODE: Record<number, string> = { 0: kind('view'), 1: kind('view'), 2: kind('table'), 3: INCR, 4: kind('ephemeral') };

const ROWS = [
  ['1', 'Mon', '30'],
  ['2', 'Mon', '12'],
  ['3', 'Tue', '45'],
];
const NEW_ROW = ['4', 'Wed', '20'];

/** Illustrative relative costs (0..1), not measurements. */
type Cost = { stored: number; run: number; read: number; runLabel: string; readLabel: string };
const COST: Record<number, Cost> = {
  1: { stored: 0.03, run: 0.04, read: 0.9, runLabel: 'instant', readLabel: 're-runs query' },
  2: { stored: 0.8, run: 0.85, read: 0.12, runLabel: 'rebuild all', readLabel: 'fast' },
  3: { stored: 0.8, run: 0.15, read: 0.12, runLabel: 'new rows', readLabel: 'fast' },
};

const MX = 600;
const MW = 350;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s <= 4;
  const cost = COST[s];
  const meterTone = (v: number): Tone => (v > 0.5 ? 'warning' : 'success');

  return (
    <>
      <SceneTitle sub="one model, four ways to save its result">Materializations</SceneTitle>

      <CodeBlock x={40} y={150} w={920} lineH={s === 3 ? 30 : 36} size={s === 3 ? 'xs' : 'sm'} lang="sql" code={c.pick(CODE)} highlight={s === 3 ? [1, 5, 6, 7] : [1]} show={code} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={880} show={s === 0} delay={0.6}>
        same SELECT every time; only the config line changes
      </Label>

      {/* what the warehouse stores */}
      <Box x={290} y={520} w={480} h={120} tone="info" fill="soft" show={s === 1} delay={0.3}>
        <Label y={-22} size="md" mono>view: the SELECT text</Label>
        <Label y={22} size="sm" tone="muted">no rows stored</Label>
      </Box>
      <Table
        x={70}
        y={s === 3 ? 470 : 450}
        label="analytics.orders_clean"
        columns={['order_id', 'date', 'amount']}
        colW={[160, 140, 140]}
        rowH={44}
        rowKeys={s === 3 ? ['1', '2', '3', '4'] : ['1', '2', '3']}
        rows={s === 3 ? [...ROWS, NEW_ROW] : ROWS}
        highlightRows={s === 3 ? { 3: 'success' } : {}}
        dimRows={s === 3 ? [0, 1, 2] : []}
        show={s === 2 || s === 3}
      />
      <Label x={290} y={s === 3 ? 715 : 690} size="sm" tone={s === 3 ? 'success' : 'info'} show={s === 2 || s === 3} delay={0.8}>
        {s === 3 ? 'tonight: only the Wed row is added' : 'all rows rebuilt from scratch each run'}
      </Label>

      {/* costs */}
      {cost && (
        <>
          <Meter x={MX} y={470} w={MW} h={18} value={cost.stored} tone={cost.stored > 0.5 ? 'info' : 'muted'} label="rows stored" valueLabel={cost.stored > 0.5 ? 'all rows' : 'none'} delay={0.4} />
          <Meter x={MX} y={570} w={MW} h={18} value={cost.run} tone={meterTone(cost.run)} label="work per dbt run" valueLabel={cost.runLabel} delay={0.8} />
          <Meter x={MX} y={670} w={MW} h={18} value={cost.read} tone={meterTone(cost.read)} label="work per read" valueLabel={cost.readLabel} delay={1.2} />
        </>
      )}
      <Label x={MX + MW / 2} y={430} size="xs" tone="faint" show={!!cost}>
        illustrative, relative
      </Label>

      {/* ephemeral */}
      <Box x={290} y={540} w={480} h={140} tone="muted" fill="none" dashed show={s === 4} delay={0.3}>
        <Label y={-25} size="md">nothing in the warehouse</Label>
        <Label y={20} size="sm" tone="muted">no view, no table</Label>
      </Box>
      <Box x={765} y={540} w={390} h={140} tone="accent" fill="soft" show={s === 4} delay={1}>
        <Label y={-30} size="sm">pasted into each model</Label>
        <Label y={0} size="sm">that refs it, as a CTE:</Label>
        <Label y={35} size="xs" tone="muted" mono>with orders_clean as (...)</Label>
      </Box>

      {/* comparison */}
      <Table
        x={40}
        y={190}
        columns={['type', 'stores', 'each dbt run', 'each read']}
        colW={[190, 200, 250, 280]}
        rowH={70}
        rows={[
          ['view', 'query only', 'instant', 're-runs query'],
          ['table', 'all rows', 'rebuild all', 'fast'],
          ['incremental', 'all rows', 'new rows only', 'fast'],
          ['ephemeral', 'nothing', 'nothing', 'inside others'],
        ]}
        highlightRows={{ 2: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={600} size="sm" tone="accent" wrap={880} show={s === 5} delay={0.8}>
        start with view, then table when reads are slow, then incremental when rebuilds are slow
      </Label>

      {/* summary */}
      <Box x={500} y={420} w={880} h={240} tone="accent" fill="soft" show={s === 6}>
        <Label y={-75} size="md">materialization = how dbt saves a model</Label>
        <Label y={-20} size="sm" tone="muted">view: query, recomputed on read</Label>
        <Label y={15} size="sm" tone="muted">table: rows, rebuilt each run</Label>
        <Label y={50} size="sm" tone="success">incremental: rows, only new ones added</Label>
        <Label y={85} size="sm" tone="muted">ephemeral: nothing, inlined as a CTE</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'One model, four ways to save it',
  steps: [
    { caption: 'One model, `orders_clean`. Its **materialization** decides how dbt saves the result in the warehouse, and it is set by one `config` line at the top.', duration: 9000 },
    {
      caption: '**View**: dbt runs `create view`. Only the query is stored, no rows. `dbt run` is instant, but every time a dashboard reads it, the warehouse re-runs the whole query.',
      duration: 12000,
      checkpoint: {
        prompt: 'The model is saved as a view. What happens each time a dashboard queries it?',
        options: ['It reads rows dbt stored last night', 'The warehouse re-runs the SELECT on stg_orders', 'dbt recomputes it on its own machine'],
        answer: 1,
        explanation: 'A view holds only the query text, so every read runs that query against the underlying tables.',
      },
    },
    { caption: '**Table**: dbt runs `create table`, so the rows are stored and reads are fast. The cost moves to `dbt run`: the whole table is rebuilt from scratch every time.', duration: 11000 },
    { caption: '**Incremental**: after the first full build, later runs only process new rows. The filter runs only then; `{{ this }}` is the model\'s own table. Tonight only Wednesday is added, not years of history.', duration: 13000 },
    { caption: '**Ephemeral**: nothing is created. dbt pastes the SQL into every model that refs it, as a **CTE**: a named subquery in a `WITH` clause.', duration: 10000 },
    { caption: 'Side by side: a trade between storage, run time and read time. A common path: view first, table when reads get slow, incremental when rebuilds get slow.', duration: 11000 },
    { caption: 'The interview answer: a view stores the query and recomputes on read; a table stores rows, rebuilt each run; incremental adds only new rows; ephemeral is inlined as a CTE.', duration: 10000 },
  ],
  Scene,
});
