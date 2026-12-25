'use client';
import { Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const TX = 40;
const TY = 260;
const BOTTOM = 728;

const SALES = [
  ['20260105', 10, 2],
  ['20260107', 10, 1],
];
const STOCK = [
  ['20260105', 10, 48],
  ['20260106', 10, 48],
  ['20260107', 10, 47],
];
const ORDER_NEW = [[101, '2026-01-05', null, null, null]];
const ORDER_DONE = [[101, '2026-01-05', '2026-01-07', '2026-01-09', 2]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const heading = c.pick<string>({ 0: 'One shop, three questions', 1: '1. Transaction fact: one row per event', 2: '2. Periodic snapshot: one row per product per day', 4: '3. Accumulating snapshot: one row per order', 6: '' });
  const headTone: Tone = s === 1 ? 'accent' : s === 2 || s === 3 ? 'info' : s === 4 || s === 5 ? 'success' : 'ink';
  const stockHl: Record<number, Tone> = s === 2 ? { 1: 'info' } : s === 3 ? { 0: 'danger', 1: 'danger', 2: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="the grain decides the kind of fact table">Fact table types</SceneTitle>
      <Label x={TX} y={180} anchor="start" size="md" weight={650} tone={headTone} show={s <= 5}>
        {heading}
      </Label>

      {/* step 0: three questions */}
      <Label x={TX} y={280} anchor="start" size="md" tone="accent" show={s === 0}>
        What sold, and when?
      </Label>
      <Label x={TX} y={360} anchor="start" size="md" tone="info" show={s === 0} delay={0.2}>
        How much stock was left at the end of each day?
      </Label>
      <Label x={TX} y={440} anchor="start" size="md" tone="success" show={s === 0} delay={0.4}>
        How many days do orders take to ship?
      </Label>
      <Label x={TX} y={540} anchor="start" size="sm" tone="muted" wrap={900} show={s === 0} delay={0.6}>
        an event, a level at a point in time, a process with a start and a finish
      </Label>

      {/* 1: transaction */}
      <Table label="fact_sales" columns={['date_key', 'product_key', 'quantity']} colW={[160, 180, 140]} x={TX} y={TY} rows={SALES} rowKeys={['s5', 's7']} highlightRows={{ 0: 'accent', 1: 'accent' }} show={s === 1} />
      <Label x={TX} y={TY + 190} anchor="start" size="sm" tone="accent" wrap={900} show={s === 1}>
        a sale happens: insert a row, never change it
      </Label>
      <Label x={TX} y={TY + 240} anchor="start" size="sm" tone="muted" wrap={900} show={s === 1}>
        no sale on 20260106: no row at all
      </Label>
      <Label x={TX} y={TY + 290} anchor="start" size="sm" tone="success" wrap={900} show={s === 1}>
        quantities add up in every direction
      </Label>

      {/* 2: periodic snapshot */}
      <Table label="fact_stock_daily" columns={['date_key', 'product_key', 'units_on_hand']} colW={[160, 180, 200]} x={TX} y={TY} rows={STOCK} rowKeys={['d5', 'd6', 'd7']} highlightRows={stockHl} show={s === 2 || s === 3} />
      <Label x={TX} y={TY + 240} anchor="start" size="sm" tone="info" wrap={900} show={s === 2}>
        nothing sold, still a row: a picture every day
      </Label>
      <Label x={TX} y={TY + 240} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 3}>
        48 + 48 + 47 = 143 ?
      </Label>
      <Label x={TX} y={TY + 290} anchor="start" size="sm" tone="danger" wrap={900} show={s === 3}>
        meaningless: stock is a level, not a flow
      </Label>
      <Label x={TX} y={TY + 340} anchor="start" size="sm" tone="success" wrap={900} show={s === 3}>
        use the last day (47) or an average
      </Label>

      {/* 3: accumulating snapshot */}
      <Table
        label="fact_order_fulfilment"
        columns={['order_id', 'ordered_on', 'shipped_on', 'delivered_on', 'days_to_ship']}
        colW={[140, 170, 170, 190, 200]}
        x={TX}
        y={TY}
        rows={s === 5 ? ORDER_DONE : ORDER_NEW}
        rowKeys={['o101']}
        highlightCols={s === 5 ? { 2: 'success', 3: 'success', 4: 'success' } : {}}
        show={s === 4 || s === 5}
      />
      <Label x={TX} y={TY + 160} anchor="start" size="sm" tone="muted" wrap={900} show={s === 4}>
        inserted when the order is placed; later milestones are still NULL
      </Label>
      <Label x={TX} y={TY + 160} anchor="start" size="sm" tone="success" wrap={900} show={s === 5}>
        the same row is updated as each milestone date arrives
      </Label>
      <Label x={TX} y={TY + 210} anchor="start" size="sm" tone="muted" wrap={900} show={s === 5}>
        answers: average days to ship, orders still waiting
      </Label>

      {/* summary */}
      <Table
        show={s === 6}
        label="three fact table types"
        columns={['type', 'one row per', 'row changes?', 'example']}
        colW={[270, 250, 200, 220]}
        rowH={64}
        x={30}
        y={200}
        rows={[
          ['transaction', 'event', 'never', 'a sale'],
          ['periodic snapshot', 'thing per period', 'never', 'daily stock'],
          ['accumulating', 'process', 'yes, updated', 'order shipping'],
        ]}
      />
      <Label x={40} y={520} anchor="start" size="sm" tone="warning" wrap={920} show={s === 6}>
        snapshot levels (stock, balances): never sum across time
      </Label>
      <Label x={40} y={580} anchor="start" size="sm" tone="accent" wrap={920} show={s === 6}>
        one grain per table: different types live in different tables
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        each question needs a different kind of fact table
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 1}>
        transaction: one row per event, insert-only
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 2}>
        periodic snapshot: one row per product per day, even on quiet days
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={940} show={s === 3}>
        a level cannot be summed over time
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 4 || s === 5}>
        accumulating snapshot: one row per order, filled in over time
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three fact tables for one shop',
  steps: [
    { caption: 'The shop asks three questions about the same business. What sold? How much stock was left each day? How long do orders take to ship? Each needs a different **grain**, so a different kind of fact table.', duration: 9500 },
    { caption: 'A **transaction fact table** has one row per event. Each sale of tea (product 10) is inserted once and **never changed**. On 20260106 nothing sold, so there is no row. Quantities can be summed any way you like.', duration: 10000 },
    { caption: 'A **periodic snapshot** takes a picture at the end of every period: one row per product per day holding `units_on_hand`. There is a row for 20260106 too, even though **nothing happened**.', duration: 9500 },
    {
      caption: 'So what is the stock over these three days? Adding 48 + 48 + 47 = 143 is **meaningless**: stock is a level, not a flow. Take the last day\'s value (47) or an average. Summing across products on one day is fine.',
      checkpoint: {
        prompt: 'Can you SUM units_on_hand across the three days to get the stock for the period?',
        options: ['Yes: 143 units', 'No: a level must not be summed over time; use the last value or an average', 'Only if you also GROUP BY product_key'],
        answer: 1,
        explanation: 'Each row repeats the same stock at a new moment. Adding moments counts the same units again; take the closing value or an average.',
      },
      duration: 11500,
    },
    { caption: 'An **accumulating snapshot** has one row per **process**, here one per order. It is inserted when the order is placed, with a column for each milestone date; the ones not reached yet are `NULL`.', duration: 9500 },
    { caption: 'As the order ships and is delivered, the **same row is updated**: shipped 2026-01-07, delivered 2026-01-09, `days_to_ship` = 2. It is the one fact type routinely updated, and it answers pipeline questions like average days to ship.', duration: 11000 },
    { caption: 'Interview answer: something that **happened** goes in a transaction fact; a **level at a point in time** in a periodic snapshot; a **process with milestones** in an accumulating snapshot. Never sum snapshot levels across time.', duration: 10500 },
  ],
  Scene,
});
