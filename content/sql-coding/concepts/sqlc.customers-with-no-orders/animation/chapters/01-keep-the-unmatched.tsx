'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = an order that finds its customer, accent = a gap filled with NULL, success = kept, danger = dropped or wrong.
const QUERY = `SELECT c.customer_id
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id;`;
const WRONG = QUERY.replace('o.order_id IS', 'o.coupon IS');

const CUSTOMERS = [
  [1, 'Ana'],
  [2, 'Ben'],
  [3, 'Cara'],
  [4, 'Dev'],
] as const;
const ORDERS = [
  [101, 1, 'NEW10'],
  [102, 3, null],
  [103, 1, 'NEW10'],
] as const;
/** LEFT JOIN result: [customer_id, name, order_id, coupon]. */
const JOINED = [
  [1, 'Ana', 101, 'NEW10'],
  [1, 'Ana', 103, 'NEW10'],
  [2, 'Ben', null, null],
  [3, 'Cara', 102, null],
  [4, 'Dev', null, null],
] as const;

const TY = 365;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const OX = 615;
const OY = 122;
const OH = 40;
const orderY = (i: number) => OY + OH * (i + 1) + OH / 2;
const JX = 330;
const JW = [150, 85, 115, 110];
const ORDER_CELL = JX + 235 + 36;
const cust = (i: number, j: number): Point[] => [[110, rowY(i)], [JX + 40, rowY(j)]];
const order = (i: number, j: number): Point[] => [[OX + 40, orderY(i)], [ORDER_CELL, rowY(j)]];
/** What flies into the joined table at each step. */
const FLIGHTS: Record<number, { label: string; tone: Tone; path: Point[] }[]> = {
  1: [
    { label: 'Ana', tone: 'muted', path: cust(0, 0) },
    { label: 'Ana', tone: 'muted', path: cust(0, 1) },
    { label: '101', tone: 'info', path: order(0, 0) },
    { label: '103', tone: 'info', path: order(2, 1) },
  ],
  2: [{ label: 'Ben', tone: 'accent', path: cust(1, 2) }],
  3: [
    { label: 'Cara', tone: 'muted', path: cust(2, 3) },
    { label: '102', tone: 'info', path: order(1, 3) },
    { label: 'Dev', tone: 'accent', path: cust(3, 4) },
  ],
};

const RESULT: Point[][] = [
  [[JX + 40, rowY(2)], [850, rowY(0)]],
  [[JX + 40, rowY(4)], [850, rowY(1)]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = c.pick({ 0: 0, 1: 2, 2: 3, 3: 5 });

  const custTint: Record<number, Tone> = s === 1 ? { 0: 'info' } : s === 2 ? { 1: 'accent' } : s === 3 ? { 2: 'info', 3: 'accent' } : {};
  const orderTint: Record<number, Tone> = s === 1 ? { 0: 'info', 2: 'info' } : s === 3 ? { 1: 'info' } : {};
  const tint: Record<number, Tone> = {};
  if (s === 2) tint[2] = 'accent';
  if (s === 3) tint[4] = 'accent';
  if (s === 4 || s === 6) JOINED.forEach((r, i) => (tint[i] = r[2] === null ? 'success' : 'danger'));
  if (s === 5) JOINED.forEach((r, i) => r[3] === null && (tint[i] = i === 3 ? 'danger' : 'success'));

  return (
    <>
      <SceneTitle>Customers who never ordered</SceneTitle>
      <CodeBlock x={40} y={86} w={560} lineH={32} lang="sql" code={s === 5 ? WRONG : QUERY} focus highlightTone={s === 5 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 4: [5], 6: [1] })} />
      <Table label="orders o" columns={['order_id', 'customer_id', 'coupon']} rows={ORDERS} x={OX} y={OY} rowH={OH} colW={[115, 150, 105]} highlightRows={orderTint} />
      <Table label="customers c" columns={['customer_id', 'name']} rows={CUSTOMERS} x={40} y={TY} rowH={RH} colW={[150, 85]} highlightRows={custTint} />

      <Table
        label="customers LEFT JOIN orders"
        columns={['customer_id', 'name', 'order_id', 'coupon']}
        rows={JOINED.slice(0, shown)}
        x={JX}
        y={TY}
        rowH={RH}
        colW={JW}
        highlightRows={tint}
        dimRows={s === 6 ? [0, 1, 3] : s === 5 ? [0, 1] : []}
        show={c.at(1)}
        delay={c.during(1, 3) ? 1.3 : 0}
      />
      {(FLIGHTS[s] ?? []).map((f, i) => (
        <Travel key={`${s}-${i}`} path={f.path} label={f.label} tone={f.tone} delay={0.3} duration={1.1} absorb />
      ))}

      <Label x={330} y={460} anchor="start" weight={650} tone="accent" wrap={560} show={s === 0}>
        Goal: the customers whose id never appears in orders
      </Label>
      <Label x={330} y={695} anchor="start" size="sm" weight={650} tone="accent" wrap={620} show={s === 2} delay={1.9}>
        No order to add, so the order columns are filled with NULL
      </Label>
      <Label x={330} y={695} anchor="start" size="sm" weight={650} tone="success" wrap={620} show={s === 4} delay={0.6}>
        order_id is NULL only where no order was found
      </Label>
      <Label x={330} y={695} anchor="start" size="sm" weight={650} tone="danger" wrap={640} show={s === 5} delay={0.6}>
        Cara did order, just without a coupon
      </Label>

      <Table label="result" columns={['customer_id']} rows={[[2], [4]]} x={825} y={TY} rowH={RH} colW={[155]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 6} delay={1.2} />
      {s === 6 && <Travel path={RESULT[0]!} label="2" tone="success" delay={0.3} duration={0.9} absorb />}
      {s === 6 && <Travel path={RESULT[1]!} label="4" tone="success" delay={0.3} duration={0.9} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Find customers who never placed an order',
  steps: [
    { caption: 'Four customers and three orders. We want the ids of customers with **no order at all**. How do you search for something that is not there?' },
    { caption: 'A `LEFT JOIN` keeps every row of the left table, `customers`, and adds the matching orders. Ana has two orders, so Ana appears twice.' },
    { caption: 'Ben has no order. A `LEFT JOIN` still keeps Ben and writes `NULL`, meaning "no value", in the order columns.' },
    { caption: 'Cara matches order 102. Dev matches nothing and gets NULLs, like Ben. The missing orders are now **visible**.' },
    { caption: '`WHERE o.order_id IS NULL` keeps only the rows where no order was found: Ben and Dev.' },
    {
      caption: 'Test the right column. `coupon` can be NULL in a **real** order, so `o.coupon IS NULL` would wrongly list Cara. An order id is never empty in a real order.',
      duration: 10500,
      checkpoint: {
        prompt: 'What if we test `o.coupon IS NULL` instead? Who is listed?',
        options: ['Ben and Dev', 'Ben, Cara and Dev', 'Nobody'],
        answer: 1,
        explanation: "Cara's order has no coupon, so that column is NULL even though the order exists.",
      },
    },
    { caption: 'The answer is customers 2 and 4. Say it as: *left join the orders, then keep the customers where the order id is NULL*.', duration: 8000 },
  ],
  Scene,
});
