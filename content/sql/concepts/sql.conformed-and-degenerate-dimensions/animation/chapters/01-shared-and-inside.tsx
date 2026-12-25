'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const SALES: [number, number] = [190, 430];
const RETURNS: [number, number] = [810, 430];
const DATE: [number, number] = [500, 260];
const BOTTOM = 728;

const LINES = [
  [20260105, 101, 10, '8.00'],
  [20260105, 101, 11, '22.00'],
  [20260107, 102, 12, '12.50'],
  [20260211, 103, 10, '8.00'],
  [20260214, 104, 11, '45.00'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const star = s <= 2;
  const conformed = s <= 1;

  const lineHl: Record<number, Tone> = s === 4 ? { 0: 'accent', 1: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="shared by many facts, kept inside one, or bundled">Conformed, degenerate, junk</SceneTitle>

      {/* steps 0-2: two facts and their date dimension */}
      <Box x={SALES[0]} y={SALES[1]} w={300} h={76} label="fact_sales" sub="one row per item sold" labelSize="sm" tone="accent" show={star} />
      <Box x={RETURNS[0]} y={RETURNS[1]} w={300} h={76} label="fact_returns" sub="one row per item returned" labelSize="sm" tone="accent" show={star} />

      <Box x={DATE[0]} y={DATE[1]} w={280} h={76} label="dim_date" sub="same keys, same months" labelSize="sm" tone="success" fill="soft" glow={s === 0} show={conformed} />
      <Arrow from={SALES} to={DATE} trim={[44, 62]} tone="success" show={conformed} />
      <Arrow from={RETURNS} to={DATE} trim={[44, 62]} tone="success" show={conformed} />
      <Label x={DATE[0]} y={DATE[1] - 62} size="sm" tone="success" show={s === 0}>
        one shared dimension: conformed
      </Label>

      <Table
        label="by month (result)"
        columns={['month', 'sales', 'returns']}
        colW={[130, 120, 130]}
        x={310}
        y={530}
        rows={[
          ['2026-01', '42.50', '12.50'],
          ['2026-02', '53.00', '8.00'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={s === 1}
      />

      {/* step 2: not conformed */}
      <Box x={SALES[0]} y={270} w={260} h={76} label="dim_date" sub="calendar months" labelSize="sm" tone="danger" show={s === 2} />
      <Box x={RETURNS[0]} y={270} w={260} h={76} label="dim_date_finance" sub="financial months" labelSize="sm" tone="danger" show={s === 2} />
      <Arrow from={SALES} to={[SALES[0], 270]} trim={[40, 40]} tone="danger" show={s === 2} />
      <Arrow from={RETURNS} to={[RETURNS[0], 270]} trim={[40, 40]} tone="danger" show={s === 2} />
      <Label x={500} y={360} size="xl" weight={650} tone="danger" show={s === 2}>
        ≠
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={700} show={s === 2}>
        &quot;January&quot; means different days: the totals cannot be lined up
      </Label>

      {/* steps 3-4: degenerate dimension */}
      <Table
        label="fact_sales"
        columns={['date_key', 'order_number', 'product_key', 'amount']}
        colW={[150, 190, 170, 120]}
        rowH={44}
        x={40}
        y={220}
        rows={LINES}
        rowKeys={LINES.map((l, i) => `${l[1]}-${i}`)}
        highlightCols={{ 1: 'accent' }}
        highlightRows={lineHl}
        show={s === 3 || s === 4}
      />
      <Box x={840} y={300} w={240} h={100} label="dim_order ?" sub="nothing to put in it" labelSize="sm" tone="faint" dashed fill="none" show={s === 3} />
      <Label x={840} y={400} size="sm" tone="accent" wrap={260} show={s === 3}>
        the key stays in the fact
      </Label>
      <Label x={40} y={560} anchor="start" size="sm" mono tone="muted" show={s === 4}>
        COUNT(*)                     → 5 item rows
      </Label>
      <Label x={40} y={605} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 4}>
        COUNT(DISTINCT order_number) → 4 orders
      </Label>

      {/* step 5: junk dimension */}
      <Table
        label="dim_order_flags (junk dimension)"
        columns={['flags_key', 'payment', 'gift_wrap']}
        colW={[160, 150, 160]}
        rowH={46}
        x={40}
        y={230}
        rows={[
          [1, 'card', 'no'],
          [2, 'card', 'yes'],
          [3, 'cash', 'no'],
          [4, 'cash', 'yes'],
        ]}
        highlightRows={{ 1: 'info' }}
        show={s === 5}
      />
      <Box x={790} y={330} w={300} h={80} label="fact_sales" sub="… flags_key = 2 …" labelSize="sm" tone="info" show={s === 5} />
      <Arrow from={[640, 330]} to={[510, 345]} trim={[4, 4]} tone="info" show={s === 5} label="one key" labelSize="xs" />
      <Label x={40} y={540} anchor="start" size="sm" tone="muted" wrap={900} show={s === 5}>
        every combination of the small flags, once; the fact keeps one key
      </Label>

      {/* summary */}
      <Table
        show={s === 6}
        label="three kinds of dimension"
        columns={['kind', 'where it lives', 'example']}
        colW={[180, 490, 250]}
        rowH={64}
        x={40}
        y={210}
        rows={[
          ['conformed', 'one table, shared by many facts', 'dim_date'],
          ['degenerate', 'a key in the fact, no table', 'order_number'],
          ['junk', 'small flags bundled in one table', 'payment + gift'],
        ]}
      />
      <Label x={40} y={520} anchor="start" size="sm" tone="success" wrap={920} show={s === 6}>
        build date, customer, product once; reuse them in every fact
      </Label>
      <Label x={40} y={580} anchor="start" size="sm" tone="accent" wrap={920} show={s === 6}>
        no attributes to describe? keep the key in the fact
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 0}>
        two fact tables point at the same dim_date
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 1}>
        total each fact by month, then line them up: drilling across
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 2}>
        not conformed: two date tables, two meanings of a month
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 3}>
        degenerate dimension: a key in the fact with no table behind it
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 4}>
        it still groups item rows back into orders
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 5}>
        junk dimension: leftover flags bundled into one small table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shared, kept inside, or bundled',
  steps: [
    { caption: 'The shop has two fact tables: `fact_sales` (one row per item sold) and `fact_returns` (one row per item returned). Both point at the **same** `dim_date`, with the same keys and the same months. A dimension shared like this is **conformed**.', duration: 10500 },
    { caption: 'Because "2026-01" means the same thing for both, you can total sales by month and returns by month separately, then **line them up**: January 42.50 sold, 12.50 returned. Comparing facts through shared dimensions is called **drilling across**.', duration: 10500 },
    { caption: 'Without conforming, each fact gets its own date table: calendar months for sales, the company\'s financial months for returns. "January" now covers different days, so the totals cannot be compared. Shared dimensions are what make many star schemas one warehouse.', duration: 11000 },
    {
      caption: '`fact_sales` stores `order_number`. Date, customer and product already have their own dimensions, so an order has nothing left to describe. Instead of an empty `dim_order` table, the number stays in the fact: a **degenerate dimension**.',
      checkpoint: {
        prompt: 'order_number has no attributes beyond the number itself. Where should it go?',
        options: ['Its own dim_order table with one column', 'Kept in the fact table, with no dimension table', 'Dropped: facts only hold measures'],
        answer: 1,
        explanation: 'A dimension table with nothing but the key adds a join and no information. Keep the key in the fact: a degenerate dimension.',
      },
      duration: 11000,
    },
    { caption: 'It still earns its place. The two rows of order 101 group back into one order: `COUNT(*)` gives 5 item rows, `COUNT(DISTINCT order_number)` gives 4 orders, and average order value follows.', duration: 9500 },
    { caption: 'Small flags such as payment type and gift wrap would clutter the fact or become tiny tables. A **junk dimension** lists every combination once, and the fact holds a single `flags_key`.', duration: 9000 },
    { caption: 'Interview answer: a **conformed** dimension is one table shared by many facts so their numbers line up; a **degenerate** dimension is a key like an order number kept in the fact; a **junk** dimension bundles small flags. Build shared dimensions once.', duration: 11000 },
  ],
  Scene,
});
