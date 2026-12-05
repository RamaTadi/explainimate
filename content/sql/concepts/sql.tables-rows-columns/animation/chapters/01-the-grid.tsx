'use client';
import { Box, Brace, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CUST_COLS = ['id', 'name', 'city'];
const CUST = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
];
const ORD_COLS = ['id', 'customer_id', 'amount', 'ordered_on'];
const ORD = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
];

const TX = 120;
const TY = 210;
const W = [120, 200, 200];
const RH = 56;
const colCenter = (i: number) => TX + W.slice(0, i).reduce((a, b) => a + b, 0) + (W[i] ?? 0) / 2;

const TYPES = ['number', 'text', 'text'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cust = s !== 6;
  const rows = s >= 2 ? CUST : [];
  const colHl = c.pick<Record<number, Tone>>({ 0: {}, 1: { 0: 'info', 1: 'info', 2: 'info' }, 2: {} });
  return (
    <>
      <SceneTitle sub="one table per kind of thing">Tables, rows and columns</SceneTitle>

      <Table x={TX} y={TY} colW={W} rowH={RH} columns={CUST_COLS} rows={rows} rowKeys={rows.map((r) => r[0] as number)} label="customers" highlightCols={colHl} highlightRows={s === 3 ? { 1: 'accent' } : {}} stagger={0.12} show={cust} />

      {/* step 1: each column is an attribute with a type */}
      {TYPES.map((t, i) => (
        <Label key={i} x={colCenter(i) - (W[i] ?? 0) / 2 + 14} y={TY + RH + 40} anchor="start" size="xs" tone="info" show={s === 1}>
          {t}
        </Label>
      ))}
      <Label x={TX + 260} y={TY + RH + 130} size="sm" tone="info" wrap={520} show={s === 1}>
        column = one attribute, with a name and a data type
      </Label>

      {/* step 3: a row is a record */}
      <Label x={TX + 540} y={TY + RH * 2.5} anchor="start" size="sm" weight={620} tone="accent" wrap={300} show={s === 3}>
        row = one record: Ben
      </Label>

      {/* step 4: a cell is one value */}
      <Box x={colCenter(2)} y={TY + RH * 2.5} w={W[2]! - 6} h={RH - 6} fill="none" tone="accent" glow show={s === 4} />
      <Label x={TX + 540} y={TY + RH * 2.5} anchor="start" size="sm" weight={620} tone="accent" wrap={300} show={s === 4}>
        cell = one value: Ben&apos;s city
      </Label>

      {/* step 5: count */}
      <Label x={TX + 260} y={TY + RH * 5 + 60} size="sm" tone="muted" show={s === 5}>
        4 rows (customers) × 3 columns (attributes)
      </Label>

      {/* step 6: another table, same idea */}
      <Table x={150} y={TY} colW={[110, 210, 160, 220]} rowH={RH} columns={ORD_COLS} rows={ORD} rowKeys={ORD.map((r) => r[0] as number)} label="orders" highlightRows={{ 0: 'accent' }} show={s === 6} />
      <Label x={500} y={TY + RH * 5 + 60} size="sm" weight={620} tone="accent" show={s === 6}>
        here, one row = one order
      </Label>

      {/* step 7: structure vs data */}
      <Label x={TX + 540} y={TY + RH / 2} anchor="start" size="sm" tone="info" wrap={300} show={s >= 7}>
        structure (schema): rarely changes
      </Label>
      <Brace x1={TX} x2={TX + 520} y={TY + RH * 5 + 14} tone="success" label="data: rows are added and removed" show={s >= 7} />
      <Label x={TX + 260} y={TY + RH * 5 + 120} size="sm" tone="muted" show={s >= 7}>
        rows have no built-in order
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The grid that holds your data',
  steps: [
    { caption: 'A database keeps its data in **tables**. Each table holds one kind of thing. This one, `customers`, holds the customers of a small shop.' },
    { caption: 'Across the top are the **columns**: `id`, `name` and `city`. Each column is one attribute recorded for every customer, and it has a **data type**, the kind of value it may hold.' },
    { caption: 'Then the data arrives as **rows**. Each row is one customer, with exactly one value for every column.' },
    { caption: 'One row is one **record**. This record *is* Ben: id 2, name Ben, city London. Adding a customer adds a row; the columns stay the same.' },
    { caption: 'Where a row meets a column is a **cell**, holding one value: Ben\'s city, London. That single value is also called a **field** of the record.' },
    { caption: 'So this table has 4 rows, one per customer, and 3 columns, one per attribute. The same idea works for anything a shop records.' },
    {
      caption: 'In `orders`, each row is one **order**: its id, the customer who placed it, the amount and the date. Same grid, different kind of thing.',
      checkpoint: {
        prompt: 'The shop also has an orders table with columns id, customer_id, amount and ordered_on. What does one row of it represent?',
        options: ['One customer', 'One order', 'One column of data', 'All orders of one day'],
        answer: 1,
        explanation: 'A table holds one kind of thing, so each row of orders is one order: its id, who placed it, how much and when.',
      },
    },
    { caption: 'The column list is the table\'s **structure**, or **schema**, and it rarely changes. The rows are the **data**, and they change all the time. Rows also have no built-in order.', duration: 8000 },
  ],
  Scene,
});
