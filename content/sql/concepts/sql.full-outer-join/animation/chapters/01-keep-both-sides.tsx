'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 38;
const CUST = { x: 640, y: 180, w: [50, 90, 120] };
const ORD = { x: 40, y: 420, w: [80, 160, 100] };
const RES = { x: 640, y: 420, w: [90, 90, 100] };
const BOTTOM = 724;

const CUSTOMERS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
] as const;
const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
  [105, null, '20.00'],
] as const;
type Row = (string | number | null)[];
const MATCHED: Row[] = [
  ['Asha', 101, '30.00'],
  ['Asha', 103, '8.00'],
  ['Ben', 104, '45.00'],
  ['Chen', 102, '12.50'],
];
const DANA: Row = ['Dana', null, null];
const GUEST: Row = [null, 105, '20.00'];

const q = (join: string) => `SELECT c.name, o.id, o.amount\nFROM customers AS c\n${join} orders AS o\n  ON o.customer_id = c.id;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: q('FULL OUTER JOIN'), 1: q('LEFT JOIN'), 2: q('FULL OUTER JOIN') });
  const rows: Row[] = c.pick<Row[]>({ 0: [], 1: [...MATCHED, DANA], 2: MATCHED, 3: [...MATCHED, DANA, GUEST] });
  const loners = s === 0 || s === 3;
  const resTint: Record<number, Tone> = {};
  if (s === 1) resTint[4] = 'warning';
  if (s >= 3 && s <= 4) Object.assign(resTint, { 4: 'warning', 5: 'info' });
  return (
    <>
      <SceneTitle sub="keep every row from both tables">FULL OUTER JOIN</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={38} lang="sql" code={code} highlight={s >= 1 && s <= 3 ? [3] : []} show={s >= 1} />
      <Label x={40} y={200} anchor="start" size="sm" tone="muted" wrap={560} show={s === 0}>
        Two kinds of loner: a customer with no order, and an order with no customer.
      </Label>

      <Table x={CUST.x} y={CUST.y} columns={['id', 'name', 'city']} colW={CUST.w} rowH={RH} rows={CUSTOMERS} label="customers (stored table)" highlightRows={loners ? { 3: 'warning' } : {}} />
      <Table x={ORD.x} y={ORD.y} columns={['id', 'customer_id', 'amount']} colW={ORD.w} rowH={RH} rows={ORDERS} label="orders (stored table)" highlightRows={loners || s === 1 ? { 4: s === 1 ? 'danger' : 'info' } : {}} />
      <Label x={ORD.x + 350} y={ORD.y + RH * 5.5} anchor="start" size="sm" tone="info" wrap={230} show={s === 0}>
        guest order: no customer
      </Label>

      <Table x={RES.x} y={RES.y} columns={['name', 'id', 'amount']} colW={RES.w} rowH={RH} rows={rows} rowKeys={rows.map((r) => String(r[1] ?? r[0]))} label="result (temporary)" highlightRows={resTint} stagger={0.15} show={s >= 1} />

      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 1}>
        LEFT JOIN keeps Dana but loses order 105 (RIGHT JOIN: the opposite)
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 2}>
        part 1: the matched pairs, as in an inner join
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 3}>
        4 matched + Dana (NULL order) + order 105 (NULL name) = 6 rows
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 4}>
        NULL on one side = the row exists only in the other table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the loners from both sides',
  steps: [
    { caption: 'The shop now has two kinds of loner. **Dana** is a customer with no orders. Order **105** is a guest checkout: its `customer_id` is NULL, so it belongs to no customer.', duration: 8500 },
    { caption: 'A **LEFT JOIN** from `customers` keeps Dana, with NULL order columns, but order 105 is lost: it is a right-table row with no partner. A RIGHT JOIN would do the opposite.', duration: 9000 },
    { caption: '**FULL OUTER JOIN** keeps loners from **both** sides. It starts like an inner join: the four matched pairs.' },
    {
      caption: 'Then every unmatched row from either table is added once. Dana gets NULL in the order columns; order 105 gets NULL in the customer columns. **6 rows** in total.',
      checkpoint: {
        prompt: 'There are 4 matched pairs, Dana has no orders, and order 105 has no customer. How many rows does the FULL OUTER JOIN return?',
        options: ['4', '5', '6'],
        answer: 2,
        explanation: '4 matched rows, plus Dana with NULL order columns, plus order 105 with a NULL name: 6.',
      },
      duration: 9000,
    },
    { caption: 'Where it helps: **comparing two lists**. Join yesterday\'s and today\'s customer lists: NULL on the left means "only today" (new), NULL on the right means "only yesterday" (removed).', duration: 9000 },
    { caption: 'The interview line: a full outer join returns the matched pairs **plus every unmatched row from both tables**, with NULLs on the missing side. It is LEFT and RIGHT JOIN combined.' },
  ],
  Scene,
});
