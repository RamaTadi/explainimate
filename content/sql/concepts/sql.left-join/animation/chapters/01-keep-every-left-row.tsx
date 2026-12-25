'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const CUST = { x: 640, y: 180, w: [50, 90, 120] };
const ORD = { x: 40, y: 420, w: [80, 160, 100] };
const RES = { x: 640, y: 440, w: [90, 90, 100] };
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
] as const;
const MATCHED: (string | number | null)[][] = [
  ['Asha', 101, '30.00'],
  ['Asha', 103, '8.00'],
  ['Ben', 104, '45.00'],
  ['Chen', 102, '12.50'],
];
const DANA: (string | number | null)[] = ['Dana', null, null];

const Q_INNER = 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nINNER JOIN orders AS o\n  ON o.customer_id = c.id;';
const Q_LEFT = 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id;';
const Q_RIGHT = 'SELECT c.name, o.id, o.amount\nFROM orders AS o\nRIGHT JOIN customers AS c\n  ON o.customer_id = c.id;';

const rowY = (top: number, i: number) => top + RH * (i + 1) + RH / 2;
const ordIndex = (oid: number) => ORDERS.findIndex((r) => r[0] === oid);
const custIndex = (name: string) => CUSTOMERS.findIndex((r) => r[1] === name);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_INNER, 1: Q_LEFT, 4: Q_RIGHT });
  const withDana = s >= 3;
  const rows = s === 1 ? [] : withDana ? [...MATCHED, DANA] : MATCHED;
  const resTint: Record<number, Tone> = withDana && s <= 4 ? { 4: 'warning' } : {};
  const custTint: Record<number, Tone> = {};
  if (s === 0) custTint[3] = 'danger';
  if (s === 1) Object.assign(custTint, { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' });
  if (s === 3) custTint[3] = 'warning';
  return (
    <>
      <SceneTitle sub="every row of the left table stays">LEFT JOIN</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={38} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [3], 2: [4], 3: [3], 4: [2, 3], 5: [] })} highlightTone={s === 0 ? 'danger' : 'accent'} />

      <Table x={CUST.x} y={CUST.y} columns={['id', 'name', 'city']} colW={CUST.w} rowH={RH} rows={CUSTOMERS} label={s === 1 ? 'customers (left table)' : 'customers (stored table)'} highlightRows={custTint} dimRows={s === 0 ? [3] : []} />
      <Table x={ORD.x} y={ORD.y} columns={['id', 'customer_id', 'amount']} colW={ORD.w} rowH={RH} rows={ORDERS} label={s === 1 ? 'orders (right table)' : 'orders (stored table)'} />

      {MATCHED.map((r, k) => (
        <Arrow key={String(r[1])} from={[CUST.x, rowY(CUST.y, custIndex(String(r[0])))]} to={[ORD.x + 340, rowY(ORD.y, ordIndex(Number(r[1])))]} tone="success" show={s === 2} delay={0.2 + k * 0.15} draw />
      ))}

      <Table x={RES.x} y={RES.y} columns={['name', 'id', 'amount']} colW={RES.w} rowH={RH} rows={rows} rowKeys={rows.map((r) => String(r[1] ?? r[0]))} label="result (temporary)" highlightRows={resTint} stagger={0.15} show={s !== 1} />

      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 0}>
        INNER JOIN: Dana has no orders, so she is missing
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 1}>
        left = written before LEFT JOIN; right = written after it
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 2}>
        matched pairs: exactly the inner join rows
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 3}>
        unmatched left row kept once; NULL = no value from orders
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 4}>
        RIGHT JOIN keeps every row of the table after it: same 5 rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep every left row',
  steps: [
    { caption: 'We want **every customer** with their orders, including customers who never ordered. The inner join drops Dana: she has no orders, so she has no partner.', duration: 8000 },
    { caption: 'Change one word: `LEFT JOIN`. The table written **before** it, `customers`, is the **left** table; `orders`, written after it, is the right table. Every left row will be kept.', duration: 8500 },
    { caption: 'First the matching pairs are found exactly as in an inner join: Asha with 101 and 103, Ben with 104, Chen with 102.' },
    {
      caption: 'Then every left row with **no partner** is added **once**. Dana gets a row, and the columns that would come from `orders` are **NULL**: SQL\'s marker for "no value here".',
      checkpoint: {
        prompt: 'Dana has no orders. What does the LEFT JOIN do with her?',
        options: ['Drops her, like the inner join', 'Keeps her once, with NULL in the order columns', 'Pairs her with every order'],
        answer: 1,
        explanation: 'LEFT JOIN keeps every row of the left table. With no match, the right table\'s columns are filled with NULL.',
      },
      duration: 9000,
    },
    { caption: '**RIGHT JOIN** is the mirror: it keeps every row of the table written **after** it. `orders RIGHT JOIN customers` returns the same five rows. Most people write LEFT JOIN and put the must-keep table first.', duration: 9000 },
    { caption: 'The interview line: an inner join keeps only matched pairs; a **LEFT JOIN** also keeps every unmatched left row, filling the right side with **NULL**. A customer with three orders still appears three times.', duration: 8500 },
  ],
  Scene,
});
