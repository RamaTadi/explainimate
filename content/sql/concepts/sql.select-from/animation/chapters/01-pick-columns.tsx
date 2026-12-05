'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type Cust = { id: number; name: string; city: string; email: string };
const CUST: Cust[] = [
  { id: 1, name: 'Asha', city: 'Pune', email: 'asha@mail.com' },
  { id: 2, name: 'Ben', city: 'London', email: 'ben@mail.com' },
  { id: 3, name: 'Chen', city: 'Pune', email: 'chen@mail.com' },
  { id: 4, name: 'Dana', city: 'Austin', email: 'dana@mail.com' },
];
const WIDTH: Record<string, number> = { id: 70, name: 100, city: 120, email: 220, '?column?': 160 };

const SX = 475;
const SY = 170;
const RX = 40;
const RY = 470;
const RH = 46;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const srcCols = s >= 5 ? ['id', 'name', 'city', 'email'] : ['id', 'name', 'city'];
  const query = c.pick({
    0: 'SELECT name, city\nFROM customers;',
    3: 'SELECT city, name\nFROM customers;',
    4: 'SELECT *\nFROM customers;',
    6: 'SELECT id, amount * 2\nFROM orders;',
  });
  const resCols = c.pick<string[]>({ 0: [], 2: ['name', 'city'], 3: ['city', 'name'], 4: ['id', 'name', 'city'], 5: ['id', 'name', 'city', 'email'], 6: ['id', '?column?'] });
  const codeHl = c.pick<number[]>({ 0: [2], 1: [1], 2: [], 3: [1], 4: [1], 5: [], 6: [1] });
  const srcHl: Record<number, Tone> = {};
  const selCols = s === 1 ? ['name', 'city'] : resCols;
  if (s >= 1 && s <= 5) selCols.forEach((col) => (srcHl[srcCols.indexOf(col)] = s === 5 && col === 'email' ? 'danger' : 'accent'));
  const resRows = s === 6
    ? [[101, '60.00'], [102, '25.00'], [103, '16.00'], [104, '90.00']]
    : CUST.map((r) => resCols.map((col) => r[col as keyof Cust]));
  return (
    <>
      <SceneTitle sub="FROM picks the table, SELECT picks the columns">SELECT and FROM</SceneTitle>
      <CodeBlock x={40} y={150} w={420} lang="sql" code={query} highlight={codeHl} title="query" />

      <Table x={SX} y={SY} colW={srcCols.map((col) => WIDTH[col]!)} rowH={RH} columns={srcCols} rows={CUST.map((r) => srcCols.map((col) => r[col as keyof Cust]))} rowKeys={CUST.map((r) => r.id)} label="customers (stored table)" highlightCols={srcHl} show={s <= 5} />
      <Label x={RX + 230} y={RY - 70} size="sm" tone="muted" wrap={420} show={s === 0}>
        the database starts with FROM: which table?
      </Label>

      <Arrow from={[SX + 120, SY + RH * 5 + 14]} to={[RX + 330, RY - 30]} tone="accent" bend={-0.1} show={s >= 2 && s <= 5} />
      <Table key={`r${s === 6 ? 'o' : 'c'}`} x={RX} y={RY} colW={resCols.map((col) => (s === 6 && col === 'id' ? 90 : WIDTH[col]!))} rowH={RH} columns={resCols} rows={resRows} rowKeys={s === 6 ? [101, 102, 103, 104] : CUST.map((r) => r.id)} label="result (temporary)" highlightCols={s === 5 ? { 3: 'danger' } : s === 6 ? { 1: 'warning' } : {}} show={s >= 2} />

      <Label x={740} y={560} size="sm" tone="success" wrap={420} show={s === 2}>
        a new, temporary table; customers is unchanged
      </Label>
      <Label x={740} y={560} size="sm" tone="muted" wrap={420} show={s === 3}>
        columns come back in the order you list them
      </Label>
      <Label x={800} y={600} size="sm" tone="danger" wrap={360} show={s === 5}>
        someone added email: every SELECT * now returns it too
      </Label>
      <Label x={720} y={560} size="sm" tone="warning" wrap={440} show={s === 6}>
        a calculated column gets no real name; AS fixes that next
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pick the columns you need',
  steps: [
    { caption: 'A query that reads data names a table with **`FROM`**. Although `SELECT` is written first, the database starts here: it must know which table it is reading.' },
    { caption: '**`SELECT`** then lists the columns you want: `name` and `city`. Every row of the table is read, but only those two columns are kept.' },
    { caption: 'The answer is a brand-new, **temporary result table**. It is sent back to you and thrown away. The stored `customers` table is not changed at all.', duration: 8000 },
    { caption: 'Columns come back in the order you list them. Write `SELECT city, name` and `city` comes first.' },
    {
      caption: '**`SELECT *`** means every column, in the table\'s own order. It is the quickest way to look at a table you are exploring.',
      checkpoint: {
        prompt: 'customers has the columns id, name and city. Which columns does SELECT * FROM customers return?',
        options: ['Only id', 'id, name and city', 'name and city', 'None: you must list columns'],
        answer: 1,
        explanation: 'The star means every column, in the order the table defines them: id, name, city.',
      },
    },
    { caption: 'Why avoid `*` in real code? Months later someone adds an `email` column. Every `SELECT *` now fetches it, whether the code needs it or not, and code expecting three columns can break.', duration: 9000 },
    { caption: 'A column can also be **calculated**: `amount * 2` doubles each order\'s amount. The result needs a name, though; it shows up as `?column?`. The next lesson gives it one with `AS`.' },
  ],
  Scene,
});
