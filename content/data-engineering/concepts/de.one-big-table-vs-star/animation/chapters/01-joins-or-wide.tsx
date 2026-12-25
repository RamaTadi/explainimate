'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   fact table info · dimension tables warning · wide table success
 *   a join at query time accent · an expensive rewrite danger
 */

const FACT = { x: 500, y: 330 };
const DIMS = [
  { id: 'dim_customer', x: 190, y: 220, used: true },
  { id: 'dim_product', x: 810, y: 220, used: true },
  { id: 'dim_store', x: 190, y: 440, used: false },
  { id: 'dim_date', x: 810, y: 440, used: false },
];

const STAR_SQL = `select c.region, p.category, sum(f.amount)
from fct_sales f
join dim_customer c on f.customer_key = c.customer_key
join dim_product  p on f.product_key  = p.product_key`;

const OBT_COLS = ['sale', 'date', 'customer', 'region', 'category', 'amount'];
const OBT_W = [100, 120, 150, 130, 160, 130];
const OBT_X = 105;
const OBT_ROWS = (region: string) => [
  ['1', '03-01', 'Asha', region, 'Books', '20'],
  ['2', '03-01', 'Ravi', 'North', 'Games', '35'],
  ['3', '03-02', 'Asha', region, 'Games', '15'],
  ['4', '03-04', 'Asha', region, 'Books', '12'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const star = s <= 1;
  const wide = s === 2;
  const update = s === 4;

  return (
    <>
      <SceneTitle sub="join at query time, or join once and store the result">Star schema vs one big table</SceneTitle>

      {/* the star */}
      <Box x={FACT.x} y={FACT.y} w={220} h={80} label="fct_sales" sub="keys + amount" mono labelSize="sm" tone="info" fill="soft" show={star} />
      {DIMS.map((d, i) => {
        const join = s === 1 && d.used;
        return (
          <g key={d.id}>
            <Arrow from={[d.x, d.y]} to={[FACT.x, FACT.y]} trim={[110, 120]} tone={join ? 'accent' : 'faint'} width={join ? 'bold' : 'base'} label={join ? 'join' : undefined} show={star} delay={0.2 + i * 0.1} />
            <Box x={d.x} y={d.y} w={220} h={70} label={d.id} mono labelSize="sm" tone="warning" fill="soft" glow={join} glowTone="accent" show={star} delay={0.2 + i * 0.1} />
          </g>
        );
      })}
      <CodeBlock code={STAR_SQL} lang="sql" x={40} y={560} w={920} lineH={36} lineNumbers={false} show={s === 1} delay={0.3} />

      {/* the wide table */}
      <Table
        x={OBT_X}
        y={220}
        label="obt_sales: facts with dimension attributes copied in"
        columns={OBT_COLS}
        colW={OBT_W}
        rowH={54}
        rows={OBT_ROWS(update ? 'East' : 'West')}
        highlightCols={wide ? { 3: 'accent', 4: 'accent', 5: 'accent' } : {}}
        highlightRows={update ? { 0: 'danger', 2: 'danger', 3: 'danger' } : {}}
        show={wide || update}
        delay={wide ? 0.3 : 0}
      />
      <CodeBlock code={'select region, category, sum(amount) from obt_sales'} lang="sql" x={105} y={540} w={790} lineH={40} lineNumbers={false} show={wide} delay={0.9} />
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={wide} delay={1.4}>
        no joins; a columnar warehouse reads only the 3 lit columns
      </Label>

      {/* compare */}
      <Table
        x={50}
        y={200}
        columns={['aspect', 'star schema', 'one big table']}
        colW={[290, 310, 300]}
        rowH={70}
        rows={[
          ['joins per query', 'one per dimension', 'none'],
          ['repeated values', 'each stored once', 'on every row'],
          ['for BI users', 'must know joins', 'one simple table'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 3}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 3} delay={0.5}>
        Repeated values such as West compress very well in columnar storage.
      </Label>

      {/* the catch: an update */}
      <Box x={500} y={570} w={860} h={70} label="Asha's region is corrected: West → East" labelSize="sm" tone="danger" fill="soft" show={update} />
      <Label x={500} y={665} size="sm" tone="danger" wrap={860} show={update} delay={0.8}>
        star: 1 dimension row · wide table: all her sale rows
      </Label>

      {/* both */}
      <Box x={140} y={330} w={210} h={90} label="staging" sub="clean sources" labelSize="sm" tone="muted" fill="soft" show={s >= 5} />
      <Box x={500} y={330} w={260} h={90} label="star schema" sub="marts: source of truth" labelSize="sm" tone="info" fill="soft" show={s >= 5} delay={0.3} />
      <Box x={860} y={330} w={250} h={90} label="obt_sales" sub="built from the star" labelSize="sm" tone="success" fill="soft" glow={s === 5} glowTone="success" show={s >= 5} delay={0.6} />
      <Arrow from={[245, 330]} to={[370, 330]} tone="faint" show={s >= 5} delay={0.3} />
      <Arrow from={[630, 330]} to={[735, 330]} tone="success" show={s >= 5} delay={0.6} />
      <Label x={682} y={410} size="sm" tone="success" show={s >= 5} delay={0.8}>
        rebuilt each run
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 5} delay={1}>
        Updates happen in the star; the wide table is a fast, disposable copy for busy dashboards.
      </Label>
      <Label x={500} y={540} size="md" tone="ink" wrap={880} show={s === 6}>
        Denormalise for read speed and simplicity; keep the star to stay easy to change.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Join at query time, or join once',
  steps: [
    { caption: 'A **star schema**: the fact table `fct_sales` holds keys and amounts, and four **dimension** tables hold the descriptive attributes, such as a customer\'s region or a product\'s category.', duration: 10000 },
    { caption: 'To get revenue per region and category, every query **joins** the fact table to `dim_customer` and `dim_product` at query time, matching keys row by row.', duration: 9500 },
    { caption: 'A **one big table** does those joins once, when it is built: each sale row already carries its region and category. The same question needs no joins, and a columnar warehouse reads only the three columns it names.', duration: 12000 },
    { caption: 'Side by side: the wide table repeats values on every row, but needs no joins and is one simple table for analysts and BI (business intelligence) tools. Repeated values compress very well, so the width is cheap.', duration: 12000 },
    {
      caption: 'The catch: Asha\'s region is corrected from West to East. The star changes **one** dimension row. The wide table must rewrite **every sale** she ever made, here three rows, in real life thousands.',
      duration: 12000,
      checkpoint: {
        prompt: 'A customer\'s region is corrected. In which design does the fix touch the most rows?',
        options: ['The star schema: the fact table must be rewritten', 'The one big table: every row for that customer', 'Both change exactly one row'],
        answer: 1,
        explanation: 'The wide table copied the region onto every sale row, so each copy must be rewritten. The star stores it once, in the dimension.',
      },
    },
    { caption: 'So teams use **both**: the star schema in the marts layer is the source of truth where updates happen, and wide tables are rebuilt from it on every run for the busiest dashboards.', duration: 11000 },
    { caption: 'The interview answer: a one big table pre-joins facts with their dimension attributes for simple, join-free queries. The price is repeated values that are costly to update, so build it from a star schema.', duration: 10000 },
  ],
  Scene,
});
