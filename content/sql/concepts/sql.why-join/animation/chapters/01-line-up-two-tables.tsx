'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const CUST = { x: 640, y: 180, w: [50, 90, 120] };
const ORD = { x: 40, y: 420, w: [80, 160, 100] };
const RES = { x: 640, y: 455, w: [80, 90, 100] };

const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
] as const;
const CUSTOMERS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
] as const;
const RESULT = [
  [101, 'Asha', '30.00'],
  [102, 'Chen', '12.50'],
  [103, 'Asha', '8.00'],
  [104, 'Ben', '45.00'],
] as const;
const ONE_BIG = [
  [101, 'Asha', 'Pune', '30.00'],
  [102, 'Chen', 'Pune', '12.50'],
  [103, 'Asha', 'Mumbai', '8.00'],
  [104, 'Ben', 'London', '45.00'],
] as const;

const JOIN_Q = 'SELECT o.id, c.name, o.amount\nFROM orders AS o\nJOIN customers AS c\n  ON o.customer_id = c.id;';

const rowY = (top: number, i: number) => top + RH * (i + 1) + RH / 2;
const custIndex = (cid: number) => CUSTOMERS.findIndex((r) => r[0] === cid);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = s >= 2;
  const moved = s >= 4;
  const customers = CUSTOMERS.map((r) => (moved && r[0] === 1 ? [1, 'Asha', 'Mumbai'] : r));
  const custTint: Record<number, Tone> = moved ? { 0: 'warning' } : {};
  return (
    <>
      <SceneTitle sub="related data lives in separate tables">Why we join</SceneTitle>

      {/* step 0: the question */}
      <Label x={40} y={200} anchor="start" size="md" weight={650} show={s === 0}>
        Question: who placed each order, and how much was it?
      </Label>
      <Label x={420} y={ORD.y + RH * 2.5} anchor="start" size="sm" tone="accent" wrap={500} show={s === 0}>
        orders only stores customer_id, a number. No names here.
      </Label>

      {/* step 1: the one-big-table alternative */}
      <Table x={40} y={190} columns={['id', 'name', 'city', 'amount']} colW={[80, 90, 120, 100]} rowH={RH} rows={ONE_BIG} highlightRows={{ 0: 'danger', 2: 'danger' }} label="orders with copied names (one big table)" show={s === 1} />
      <Label x={500} y={300} anchor="start" size="sm" tone="danger" wrap={460} show={s === 1}>
        Asha is copied into two rows. She moved, one copy was updated, one was missed: Pune or Mumbai?
      </Label>

      {/* stored tables */}
      <Table x={ORD.x} y={ORD.y} columns={['id', 'customer_id', 'amount']} colW={ORD.w} rowH={RH} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0])} label="orders (stored table)" highlightCols={s === 0 || s === 2 ? { 1: 'accent' } : {}} show={s !== 1} />
      <Table x={CUST.x} y={CUST.y} columns={['id', 'name', 'city']} colW={CUST.w} rowH={RH} rows={customers} rowKeys={CUSTOMERS.map((r) => r[0])} label="customers (stored table)" highlightCols={s === 2 ? { 0: 'accent' } : {}} highlightRows={custTint} show={split} />

      {/* links: customer_id points at a customer's id */}
      {ORDERS.map((o, i) => (
        <Arrow key={o[0]} from={[ORD.x + 340, rowY(ORD.y, i)]} to={[CUST.x, rowY(CUST.y, custIndex(o[1]))]} tone={s === 3 ? 'success' : 'accent'} show={s === 2 || s === 3} delay={0.2 + i * 0.15} draw />
      ))}

      {/* the join */}
      <CodeBlock x={40} y={130} w={560} lineH={38} lang="sql" code={JOIN_Q} highlight={s === 3 ? [3, 4] : []} show={s >= 3} />
      <Table x={RES.x} y={RES.y} columns={['id', 'name', 'amount']} colW={RES.w} rowH={RH} rows={RESULT} rowKeys={RESULT.map((r) => r[0])} label="result (temporary)" stagger={0.2} show={s >= 3} delay={0.6} />
      <Label x={CUST.x + 270} y={rowY(CUST.y, 0)} anchor="start" size="sm" weight={650} tone="warning" show={moved}>
        1 row
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 4}>
        Change it once; every joined result reads the new value
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 5}>
        stored tables stay split; the join builds a temporary result each time
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One question, two tables',
  steps: [
    { caption: 'The question: **who placed each order**, and how much was it? The `orders` table has the amounts, but instead of a name each order stores only `customer_id`, a number.' },
    { caption: 'Why not copy the name and city into every order? Then Asha is written twice. When she moves, every copy must change; miss one and the table **contradicts itself**.', duration: 8000 },
    { caption: 'So the shop stores each customer **once**, in `customers`. An order points at its customer by value: `customer_id` 2 means "the customer whose `id` is 2", which is Ben.', duration: 8500 },
    { caption: 'A **join** lines the two tables up. `ON o.customer_id = c.id` is the matching rule: each order goes next to the customer whose `id` matches. The combined rows form a temporary result.', duration: 9500 },
    {
      caption: 'Asha moves to Mumbai. Only her **one** `customers` row changes, and every joined result picks up the new city the next time the query runs.',
      checkpoint: {
        prompt: 'With the split tables, Asha moves to Mumbai. How many stored rows must be updated?',
        options: ['1: her customers row', '2: one per order she placed', '3: her customer row and both orders'],
        answer: 0,
        explanation: 'Her city is stored once, in customers. Orders only hold her id, so they need no change; joins read the current city.',
      },
      duration: 8000,
    },
    { caption: 'The interview line: tables store each fact once, so related data ends up in separate tables. A join **recombines** them at query time by matching key values, without changing the stored tables.' },
  ],
  Scene,
});
