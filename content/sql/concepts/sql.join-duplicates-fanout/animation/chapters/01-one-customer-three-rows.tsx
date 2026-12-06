'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 40;
const CUST = { x: 640, y: 180, w: [50, 90, 120] };
const ORD = { x: 40, y: 420, w: [80, 160, 100] };
const JOIN = { x: 640, y: 430, w: [90, 100, 90] };
const BOTTOM = 722;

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
  [105, 1, '15.00'],
] as const;
const JOINED = [
  ['Asha', 'Pune', 101],
  ['Asha', 'Pune', 103],
  ['Asha', 'Pune', 105],
  ['Chen', 'Pune', 102],
] as const;

const q = (agg: string) => `SELECT ${agg}\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id\nWHERE c.city = 'Pune';`;

const rowY = (top: number, i: number) => top + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: q('COUNT(*)'), 3: q('SUM(o.amount)'), 4: q('COUNT(DISTINCT c.id)') });
  const joinTint: Record<number, Tone> = {};
  if (s >= 1 && s <= 2) Object.assign(joinTint, { 0: 'warning', 1: 'warning', 2: 'warning' });
  const ordTint: Record<number, Tone> = s === 0 || s === 1 ? { 0: 'accent', 2: 'accent', 4: 'accent' } : {};
  return (
    <>
      <SceneTitle sub="one row per matching pair">Join fan-out</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={36} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [5], 1: [3, 4], 2: [1], 4: [1], 5: [] })} highlightTone={s === 2 ? 'danger' : s === 4 ? 'success' : 'accent'} />

      <Table x={CUST.x} y={CUST.y} columns={['id', 'name', 'city']} colW={CUST.w} rowH={RH} rows={CUSTOMERS} label="customers (stored table)" highlightRows={s === 0 ? { 0: 'accent', 2: 'accent' } : {}} dimRows={s >= 1 ? [1, 3] : []} />
      <Table x={ORD.x} y={ORD.y} columns={['id', 'customer_id', 'amount']} colW={ORD.w} rowH={RH} rows={ORDERS} label="orders (stored table)" highlightRows={ordTint} highlightCols={s === 3 ? { 2: 'success' } : {}} />

      <Label x={CUST.x} y={CUST.y + RH * 5 + 30} anchor="start" size="sm" weight={650} tone="accent" show={s === 0}>
        Pune customers: 2
      </Label>
      <Label x={ORD.x + 360} y={rowY(ORD.y, 2)} anchor="start" size="sm" tone="accent" wrap={210} show={s === 0}>
        Asha has 3 orders
      </Label>

      {/* the rows the join builds, before counting */}
      <Table x={JOIN.x} y={JOIN.y} columns={['name', 'city', 'o.id']} colW={JOIN.w} rowH={RH} rows={JOINED} rowKeys={JOINED.map((r) => r[2])} label="rows after JOIN + WHERE" highlightRows={joinTint} stagger={0.2} show={s >= 1} />
      {[0, 1, 2].map((k) => (
        <Arrow key={k} from={[CUST.x, rowY(CUST.y, 0)]} to={[JOIN.x, rowY(JOIN.y, k)]} bend={0.25} tone="warning" show={s === 1} delay={0.3 + k * 0.2} draw />
      ))}

      <Label x={CUST.x + 150} y={JOIN.y + RH * 5 + 36} size="sm" mono weight={650} tone="danger" show={s === 2}>
        COUNT(*) = 4
      </Label>
      <Label x={CUST.x + 150} y={JOIN.y + RH * 5 + 36} size="sm" mono weight={650} tone="success" show={s === 3}>
        SUM = 65.50 (correct)
      </Label>
      <Label x={CUST.x + 150} y={JOIN.y + RH * 5 + 36} size="sm" mono weight={650} tone="success" show={s === 4}>
        COUNT(DISTINCT c.id) = 2
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 1}>
        one customer, many orders: Asha&apos;s row is repeated once per order
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 2}>
        COUNT(*) counts rows, and each row is now an order
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 3}>
        each order still appears once: the many side stays correct
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        what does one row mean now? compare row counts before and after
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One customer, three rows',
  steps: [
    { caption: 'Question: how many **Pune customers** have placed an order? By eye: two, Asha and Chen. But Asha has placed **three** orders. Customers to orders is **one-to-many**.', duration: 8000 },
    { caption: 'A join returns **one row per matching pair**. Asha\'s single row matches three orders, so it is copied three times. This is **fan-out**: the "one" side repeats once per match.', duration: 8500 },
    {
      caption: '`COUNT(*)` counts **rows**, and there are four. Each row is now an order, so the query answers "how many orders?", not "how many customers?". No error, just a wrong number.',
      checkpoint: {
        prompt: 'Asha has 3 orders, Chen has 1. What does COUNT(*) over the joined Pune rows return?',
        options: ['2', '4', '5'],
        answer: 1,
        explanation: 'The join made one row per matching pair: 3 for Asha and 1 for Chen. COUNT(*) counts those 4 rows.',
      },
      duration: 9000,
    },
    { caption: 'Values from the **many** side are still right: each order appears exactly once, so `SUM(o.amount)` is a correct 65.50. What gets inflated is anything taken from the **one** side.', duration: 8500 },
    { caption: 'Fix: count distinct keys, `COUNT(DISTINCT c.id)`, which gives **2**. Or don\'t join at all when the question is only about customers (a subquery can filter them, coming up next).', duration: 8500 },
    { caption: 'The habit that catches it: ask **what one row means** after a join, and compare row counts before and after. Interview line: a one-to-many join repeats the "one" side once per match, inflating its counts and sums.', duration: 9500 },
  ],
  Scene,
});
