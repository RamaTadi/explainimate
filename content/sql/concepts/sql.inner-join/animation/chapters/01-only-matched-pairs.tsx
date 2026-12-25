'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const CUST = { x: 640, y: 180, w: [50, 90, 120] };
const ORD = { x: 40, y: 420, w: [80, 160, 100] };
const RES = { x: 640, y: 455, w: [90, 90, 100] };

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
// result rows in the order the matches are explained
const RESULT = [
  ['Asha', 101, '30.00'],
  ['Asha', 103, '8.00'],
  ['Ben', 104, '45.00'],
  ['Chen', 102, '12.50'],
] as const;

const Q = 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nINNER JOIN orders AS o\n  ON o.customer_id = c.id;';
const Q_SWAP = 'SELECT c.name, o.id, o.amount\nFROM orders AS o\nJOIN customers AS c\n  ON o.customer_id = c.id;';

const rowY = (top: number, i: number) => top + RH * (i + 1) + RH / 2;
const ordIndex = (oid: number) => ORDERS.findIndex((r) => r[0] === oid);
const custIndex = (cid: number) => CUSTOMERS.findIndex((r) => r[0] === cid);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // how many result rows are visible at each step
  const shown = c.pick<number>({ 0: 0, 1: 2, 2: 4 });
  const result = RESULT.slice(0, shown);
  const linkVisible = (k: number) => (k < 2 ? s >= 1 && s <= 3 : s >= 2 && s <= 3);
  const custTint: Record<number, Tone> = {};
  if (s === 1) custTint[0] = 'accent';
  if (s === 2) Object.assign(custTint, { 1: 'accent', 2: 'accent' });
  if (s === 3) custTint[3] = 'danger';
  return (
    <>
      <SceneTitle sub="keep a pair only when ON is true">INNER JOIN</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={38} lang="sql" code={s >= 4 ? Q_SWAP : Q} highlight={c.pick<number[]>({ 0: [3, 4], 1: [4], 3: [], 4: [2, 3] })} />

      <Table x={CUST.x} y={CUST.y} columns={['id', 'name', 'city']} colW={CUST.w} rowH={RH} rows={CUSTOMERS} label="customers (stored table)" highlightRows={custTint} dimRows={s >= 3 ? [3] : []} />
      <Table x={ORD.x} y={ORD.y} columns={['id', 'customer_id', 'amount']} colW={ORD.w} rowH={RH} rows={ORDERS} label="orders (stored table)" highlightCols={s === 0 ? { 1: 'accent' } : {}} />
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 0}>
        every customer is paired with every order, and ON tests each pair
      </Label>

      {RESULT.map((r, k) => {
        const ci = custIndex(CUSTOMERS.find((cu) => cu[1] === r[0])![0]);
        return (
          <Arrow key={r[1]} from={[CUST.x, rowY(CUST.y, ci)]} to={[ORD.x + 340, rowY(ORD.y, ordIndex(r[1]))]} tone="success" show={linkVisible(k)} delay={0.2 + (k % 2) * 0.25} draw />
        );
      })}

      <Table x={RES.x} y={RES.y} columns={['name', 'id', 'amount']} colW={RES.w} rowH={RH} rows={result} rowKeys={result.map((r) => r[1])} label="result (temporary)" stagger={0.25} show={s >= 1} />

      <Label x={500} y={712} size="sm" tone="danger" wrap={900} show={s === 3}>
        Dana has no orders, so she is silently left out
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 4}>
        tables swapped, JOIN written without INNER: the same 4 rows
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 5}>
        INNER JOIN = only rows with a partner in both tables
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only matched pairs survive',
  steps: [
    { caption: 'Picture the database pairing **every customer** with **every order** and testing the `ON` condition on each pair: is the order\'s `customer_id` equal to the customer\'s `id`?', duration: 8500 },
    { caption: 'Asha has id 1. Orders 101 and 103 have `customer_id` 1, so both pairs pass and Asha produces **two** result rows.', duration: 7000 },
    {
      caption: 'Ben (id 2) matches order 104 and Chen (id 3) matches order 102: one row each. The finished result has **four** rows.',
      checkpoint: {
        prompt: 'Ben and Chen have one order each; Dana has none. How many rows will the finished INNER JOIN result have?',
        options: ['4', '5: Dana gets a row with empty order columns', 'The query fails because Dana has no orders'],
        answer: 0,
        explanation: 'An inner join keeps only pairs where ON is true. Dana has no such pair, so she adds no row: 2 + 1 + 1 = 4.',
      },
      duration: 7000,
    },
    {
      caption: 'Dana (id 4) matches **no** order. None of her pairs pass the test, so she is **left out**, silently, with no error. Only rows with a partner survive.',
      duration: 8000,
    },
    { caption: 'The rule works from both sides: an order matching no customer would vanish too. So swapping the tables gives the same rows, and plain `JOIN` means `INNER JOIN`.', duration: 8000 },
    { caption: 'The interview line: an inner join returns only the pairs where `ON` is true, so rows **without a match** in the other table are dropped. The engine uses faster methods, but the result always matches this picture.', duration: 8500 },
  ],
  Scene,
});
