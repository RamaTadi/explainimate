'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source tables muted · incremental model info · snapshot success
 *   rows selected by the filter warning · a closed version danger · new version accent
 */

const INC_SQL = `{{ config(materialized='incremental',
          unique_key='order_id') }}
select * from {{ ref('stg_orders') }}
{% if is_incremental() %}
  where updated_at > (select max(updated_at) from {{ this }})
{% endif %}`;

const SNAP_SQL = `{% snapshot customers_snapshot %}
{{ config(unique_key='customer_id', strategy='timestamp',
          updated_at='updated_at') }}
select * from {{ source('crm', 'customers') }}
{% endsnapshot %}`;

const ORD_COLS = ['order_id', 'status', 'updated_at'];
const ORD_W = [130, 150, 150];
const DAY1 = [
  ['1', 'paid', '06-01'],
  ['2', 'paid', '06-02'],
  ['3', 'paid', '06-03'],
  ['4', 'paid', '06-04'],
];
const DAY2 = [
  ['1', 'paid', '06-01'],
  ['2', 'refunded', '06-06'],
  ['3', 'paid', '06-03'],
  ['4', 'paid', '06-04'],
  ['5', 'paid', '06-05'],
  ['6', 'paid', '06-06'],
];
const KEYS = ['1', '2', '3', '4', '5', '6'];

const SNAP_COLS = ['id', 'city', 'dbt_valid_from', 'dbt_valid_to'];
const SNAP_W = [70, 120, 190, 180];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const inc = s <= 2;
  const snap = s >= 3 && s <= 5;
  const changed = s >= 4;

  const target = s >= 2 ? DAY2 : DAY1;
  const source = s >= 1 ? DAY2 : DAY1;
  const picked = { 1: 'warning' as const, 4: 'warning' as const, 5: 'warning' as const };

  return (
    <>
      <SceneTitle sub="process only new rows, or keep every version">Incremental models and snapshots</SceneTitle>

      {/* incremental */}
      <CodeBlock code={INC_SQL} lang="sql" x={30} y={140} w={940} lineH={32} lineNumbers={false} highlight={s === 0 ? [1, 2] : s === 1 ? [4, 5, 6] : []} highlightTone={s === 1 ? 'warning' : 'info'} show={inc} />
      <Table x={30} y={410} label="stg_orders (source)" columns={ORD_COLS} colW={ORD_W} rowH={42} rows={source} rowKeys={KEYS.slice(0, source.length)} highlightRows={s === 1 ? picked : {}} dimRows={s === 1 ? [0, 2, 3] : []} show={inc} />
      <Arrow from={[470, 470]} to={[530, 470]} tone={s === 1 ? 'warning' : 'info'} show={inc} delay={0.3} />
      <Table
        x={540}
        y={410}
        label="fct_orders (incremental)"
        columns={ORD_COLS}
        colW={ORD_W}
        rowH={42}
        rows={target}
        rowKeys={KEYS.slice(0, target.length)}
        highlightRows={s === 2 ? { 1: 'accent', 4: 'accent', 5: 'accent' } : s === 0 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info' } : {}}
        show={inc}
        delay={s === 0 ? 0.5 : 0.2}
      />
      <Label x={735} y={665} size="sm" tone="warning" wrap={480} show={s === 1} delay={0.6}>
        max(updated_at) in the table is 06-04
      </Label>
      <Label x={500} y={730} size="sm" tone="danger" wrap={900} show={s === 2} delay={1}>
        order 2 updated in place: "paid" is gone
      </Label>

      {/* snapshot */}
      <CodeBlock code={SNAP_SQL} lang="sql" x={30} y={140} w={940} lineH={34} lineNumbers={false} show={snap} />
      <Table
        x={30}
        y={420}
        label="crm.customers"
        columns={['id', 'city', 'updated_at']}
        colW={[70, 130, 150]}
        rowH={50}
        rows={[['C1', changed ? 'Mumbai' : 'Pune', changed ? '06-10' : '03-01']]}
        highlightRows={s === 4 ? { 0: 'warning' } : {}}
        show={snap}
      />
      <Table
        x={410}
        y={420}
        label="customers_snapshot"
        columns={SNAP_COLS}
        colW={SNAP_W}
        rowH={50}
        rows={changed ? [['C1', 'Pune', '03-01', '06-10'], ['C1', 'Mumbai', '06-10', null]] : [['C1', 'Pune', '03-01', null]]}
        rowKeys={changed ? ['v1', 'v2'] : ['v1']}
        highlightRows={s === 4 ? { 0: 'danger', 1: 'accent' } : {}}
        show={snap}
        delay={0.2}
      />
      <Label x={690} y={620} size="sm" tone="success" wrap={540} show={s === 3} delay={0.6}>
        empty dbt_valid_to (NULL) marks the current version
      </Label>
      <Label x={690} y={640} size="sm" tone="accent" wrap={540} show={s === 4} delay={0.8}>
        old version closed, new version opened: SCD Type 2
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={900} show={s === 5}>
        snapshot sources early: history you never captured cannot be rebuilt
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={200}
        columns={['aspect', 'incremental model', 'snapshot']}
        colW={[240, 310, 350]}
        rowH={66}
        rows={[
          ['goal', 'cheap updates', 'keep history'],
          ['a changed row', 'updated in place', 'closed + new version'],
          ['table holds', 'latest state', 'every version (SCD2)'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Latest state, or full history',
  steps: [
    { caption: 'An **incremental model**. On its first run there is no table yet, so dbt builds it from every source row: four orders, the latest updated on 06-04.', duration: 10000 },
    { caption: 'Next day the source has two new orders and order 2 was refunded. Now `is_incremental()` is true, so the filter keeps only rows with `updated_at` after the table\'s own maximum, 06-04. Three rows are read, not six.', duration: 12500 },
    { caption: 'Because of `unique_key`, order 2 is **updated** in place and orders 5 and 6 are **inserted**. Cheap and correct, but the table holds only the **latest state**: that order 2 was once "paid" is no longer recorded.', duration: 12000 },
    { caption: 'For history, use a **snapshot**. It watches a source whose rows get overwritten. On its first run it copies Asha\'s row and stamps `dbt_valid_from`; an empty `dbt_valid_to` means "current".', duration: 11500 },
    {
      caption: 'Asha moves and the source row is overwritten. The snapshot sees `updated_at` changed, so it **closes** the Pune version (`dbt_valid_to` = 06-10) and **inserts** a Mumbai version that is now current.',
      duration: 12500,
      checkpoint: {
        prompt: 'The source row now says Mumbai, updated 06-10. What does the next snapshot run do?',
        options: ['Overwrites Pune with Mumbai', 'Closes the Pune version and inserts a new current Mumbai version', 'Nothing until a full refresh'],
        answer: 1,
        explanation: 'A snapshot never overwrites. It sets dbt_valid_to on the old version and inserts a new one with dbt_valid_from set: an SCD Type 2 history.',
      },
    },
    { caption: 'A snapshot only sees the source at each run: two moves between runs show up as one. And if you start late, the earlier history is simply gone, so snapshot sources early.', duration: 10500 },
    { caption: 'The interview answer: incremental models process only new rows and merge by key, keeping the latest state cheaply. Snapshots compare each run with the last copy and close and insert versions, which is SCD Type 2.', duration: 11000 },
  ],
  Scene,
});
