'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   filter danger (rows removed) · join info (columns from another table)
 *   enrich warning (new derived column) · aggregate success (grouped result)
 *   the step being applied glows; the others are muted
 */

const MOVES: { key: string; label: string; tone: Tone; x: number }[] = [
  { key: 'filter', label: 'filter', tone: 'danger', x: 180 },
  { key: 'join', label: 'join', tone: 'info', x: 390 },
  { key: 'enrich', label: 'enrich', tone: 'warning', x: 600 },
  { key: 'aggregate', label: 'aggregate', tone: 'success', x: 810 },
];
const COUNTS = ['4 → 3 rows', 'still 3 rows', 'still 3 rows', '3 → 2 rows'];

const ORDERS: (string | number)[][] = [
  [1, 'c1', 40, 'paid'],
  [2, 'c2', 25, 'cancelled'],
  [3, 'c1', 10, 'paid'],
  [4, 'c3', 60, 'paid'],
];
const CITY: Record<string, string> = { c1: 'Pune', c2: 'Delhi', c3: 'Delhi' };
const PAID = ORDERS.filter((r) => r[3] === 'paid');

const SQL: Record<number, string> = {
  1: "WHERE status = 'paid'",
  2: 'JOIN customers c ON c.id = o.customer_id',
  3: "CASE WHEN amount >= 50 THEN 'large' ELSE 'small' END AS size",
  4: 'GROUP BY city  -- COUNT(*), SUM(amount), count of large',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rowLevel = s <= 3;
  const tY = 260;

  let columns = ['id', 'customer_id', 'amount', 'status'];
  let colW = [60, 160, 110, 150];
  let rows: (string | number)[][] = s === 0 ? ORDERS : PAID;
  if (s >= 2) {
    columns = [...columns, 'city'];
    colW = [60, 160, 110, 100, 110];
    rows = PAID.map((r) => [...r, CITY[r[1] as string]!]);
  }
  if (s >= 3) {
    columns = [...columns, 'size'];
    colW = [...colW, 100];
    rows = rows.map((r) => [...r, (r[2] as number) >= 50 ? 'large' : 'small']);
  }
  const keys = rows.map((r) => String(r[0]));
  const hlRows: Record<number, Tone> = s === 0 ? { 1: 'danger' } : s === 3 ? { 2: 'warning' } : {};
  const hlCols: Record<number, Tone> = s === 2 ? { 4: 'info' } : s === 3 ? { 5: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="goal: paid orders and revenue per city">Filter, join, enrich, aggregate</SceneTitle>

      {/* the four moves */}
      {MOVES.map((m, i) => {
        const on = s === i + 1;
        const done = s > i + 1 && s <= 4;
        return (
          <Box key={m.key} x={m.x} y={160} w={180} h={64} label={m.label} sub={done || on ? COUNTS[i] : undefined} labelSize="sm" tone={on || done ? m.tone : 'muted'} fill={on ? 'soft' : 'surface'} glow={on} glowTone={m.tone} show={s <= 4} delay={s === 0 ? i * 0.15 : 0} />
        );
      })}

      {/* the working table: keyed rows, so filtered rows leave */}
      <Table x={60} y={tY} label={s === 0 ? 'orders' : 'after each move'} columns={columns} colW={colW} rowH={50} rows={rows} rowKeys={keys} highlightRows={hlRows} highlightCols={hlCols} show={rowLevel} />

      {/* the lookup table for the join */}
      <Table x={740} y={tY} label="customers" columns={['id', 'city']} colW={[80, 130]} rowH={50} rows={[['c1', 'Pune'], ['c2', 'Delhi'], ['c3', 'Delhi']]} highlightCols={{ 1: 'info' }} show={s === 2} />
      {s === 2 && <Travel key="city" path={[[845, 340], [600, 340]]} label="city" tone="info" absorb delay={0.4} />}

      {/* the aggregated result */}
      <Table
        x={60}
        y={tY}
        label="GROUP BY city"
        columns={['city', 'orders', 'revenue', 'large_orders']}
        colW={[130, 110, 120, 180]}
        rowH={50}
        rows={[['Delhi', 1, 60, 1], ['Pune', 2, 50, 0]]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={s === 4}
        delay={0.3}
      />
      <Label x={800} y={340} size="sm" tone="muted" wrap={300} show={s === 4} delay={1}>
        Pune: 40 + 10 = 50 from 2 orders
      </Label>

      {/* the SQL for the current move */}
      {SQL[s] && <CodeBlock key={`sql${s}`} x={40} y={570} w={920} lang="sql" code={SQL[s]!} highlight={[1]} lineNumbers={false} />}

      {/* order matters */}
      {[4, 3, 3, 3, 2].map((n, i) => (
        <Meter key={i} x={300} y={230 + i * 62} w={400} value={n / 4} tone={i === 0 ? 'muted' : MOVES[i - 1]!.tone} label={i === 0 ? 'start' : `after ${MOVES[i - 1]!.label}`} valueLabel={`${n} rows`} show={s === 5} delay={i * 0.3} duration={0.6} />
      ))}
      <Label x={500} y={570} size="sm" tone="danger" wrap={860} show={s === 5} delay={1.6}>
        filter early: fewer rows reach the join
      </Label>
      <Label x={500} y={620} size="sm" tone="success" wrap={860} show={s === 5} delay={2}>
        aggregate last: after grouping, single orders are gone
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['move', 'does', 'SQL']}
        colW={[170, 400, 310]}
        rowH={64}
        rows={[
          ['filter', 'keep only needed rows', 'WHERE'],
          ['join', 'add columns by a key', 'JOIN … ON'],
          ['enrich', 'add derived columns', 'CASE, expressions'],
          ['aggregate', 'group and summarise', 'GROUP BY'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'info', 2: 'warning', 3: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Four moves on one table',
  steps: [
    { caption: 'An `orders` table: four orders, one of them cancelled. The goal is paid orders and revenue **per city**. Four common moves get us there.', duration: 8000 },
    { caption: '**Filter**: keep only the rows you need. `WHERE status = \'paid\'` removes the cancelled order. Four rows become three.', duration: 8000 },
    { caption: '**Join**: add columns from another table by a shared key. Matching `customer_id` to the `customers` table gives every order its `city`. Still three rows.', duration: 9500 },
    { caption: '**Enrich**: add a new column computed from what is already there. Here `size` is `large` when the amount is at least 50. Labels, converted currencies and dates taken from timestamps are all enrichment.', duration: 11000 },
    {
      caption: '**Aggregate**: group rows and summarise each group. `GROUP BY city` turns three orders into two city rows: Delhi has 1 order worth 60, Pune has 2 worth 50.',
      duration: 10500,
      checkpoint: {
        prompt: 'Three paid orders: two from Pune (40 and 10) and one from Delhi (60). How many rows does GROUP BY city return?',
        options: ['3, one per order', '2, one per city', '1, the grand total'],
        answer: 1,
        explanation: 'GROUP BY makes one row per distinct city and summarises the orders inside it: Pune 2 orders, 50; Delhi 1 order, 60.',
      },
    },
    { caption: '**Order matters.** Filter early, so fewer rows flow into the join, usually the most expensive step. Aggregate last, because after grouping the single orders are gone. Check row counts after every move.', duration: 11000 },
    { caption: 'The interview answer: filter keeps the rows you need, join adds columns by a key, enrich adds derived columns, aggregate groups and summarises. Filter early, aggregate last, and watch row counts.', duration: 10000 },
  ],
  Scene,
});
