'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q = {
  join: 'SELECT c.name\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id;',
  sub: 'SELECT name\nFROM customers\nWHERE id IN (SELECT customer_id\n             FROM orders);',
  joinAmt: 'SELECT c.name, o.amount\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id;',
};

const CUSTOMERS = [
  [1, 'Asha'],
  [2, 'Ben'],
  [3, 'Chen'],
  [4, 'Dana'],
] as const;
const ORDERS = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
] as const;
const NAME: Record<number, string> = { 1: 'Asha', 2: 'Ben', 3: 'Chen' };

const TY = 400;
const CX = 40;
const OX = 250;
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'join', 3: 'sub', 4: 'joinAmt' });

  const joinRows = ORDERS.map((o) => (qk === 'joinAmt' ? [NAME[o[1]]!, o[2]] : [NAME[o[1]]!]));
  const subRows = [['Asha'], ['Ben'], ['Chen']];
  const rows = qk === 'sub' ? subRows : joinRows;
  const keys = qk === 'sub' ? ['s-Asha', 's-Ben', 's-Chen'] : ORDERS.map((o) => `j-${o[0]}`);

  const ashaRows: Record<number, Tone> = s === 2 ? { 0: 'accent', 2: 'accent' } : {};
  const custTint: Record<number, Tone> = s === 2 ? { 0: 'accent' } : s === 3 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="one row per matching pair, or one check per row">JOIN vs subquery</SceneTitle>
      <CodeBlock x={40} y={128} w={920} lineH={38} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [3, 4], 3: [3, 4], 4: [1], 5: [] })} focus={s === 0 || s === 3 || s === 4} />

      <Table x={CX} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightRows={custTint} />
      <Table x={OX} y={TY} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[80, 170, 110]} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0])} highlightRows={ashaRows} dimRows={s === 2 ? [1, 3] : []} />

      <Table
        key={qk}
        x={RX}
        y={TY}
        label={`result: ${rows.length} rows`}
        columns={qk === 'joinAmt' ? ['name', 'amount'] : ['name']}
        colW={qk === 'joinAmt' ? [100, 120] : [200]}
        rows={rows}
        rowKeys={keys}
        highlightRows={s === 2 ? { 0: 'accent', 2: 'accent' } : {}}
        stagger={0.15}
        show={s >= 1}
      />

      <Label x={OX} y={TY + 290} anchor="start" size="sm" weight={650} tone="accent" wrap={740} show={s === 2}>
        Asha + order 101, Asha + order 103: two pairs, two rows
      </Label>
      <Label x={OX} y={TY + 290} anchor="start" size="sm" weight={650} tone="success" wrap={740} show={s === 3}>
        each customer is checked once: is the id in the list?
      </Label>
      <Label x={OX} y={TY + 290} anchor="start" size="sm" weight={650} tone="success" wrap={740} show={s === 4}>
        need a column from orders? then one row per order is right
      </Label>
      <Label x={500} y={TY + 300} size="sm" weight={650} tone="accent" wrap={900} show={s === 5}>
        need columns from both tables: JOIN · only filtering: IN / EXISTS
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pairs, or a filter',
  steps: [
    { caption: 'Which customers have placed an order? One way is a `JOIN`: pair each customer with the orders whose `customer_id` matches, and show the name.' },
    {
      caption: 'The result has **4 rows**, not 3: Asha, Chen, Asha, Ben. Asha appears **twice**.',
      checkpoint: {
        prompt: 'Asha has 2 orders, Ben and Chen 1 each, Dana none. How many rows does the JOIN return?',
        options: ['3', '4', '5'],
        answer: 1,
        explanation: 'A join makes one row per matching (customer, order) pair: 2 for Asha, 1 for Ben, 1 for Chen, 0 for Dana.',
      },
      duration: 6500,
    },
    { caption: 'A join returns one row per **matching pair**. Asha matches orders 101 and 103, so she forms two pairs and appears twice. The join answers "list every customer-order pair".', duration: 9000 },
    { caption: 'The subquery version asks a yes-or-no question instead. It builds the list of customer ids that have orders, then checks each customer **once**: is your id in the list? Nobody can appear twice: 3 rows.', duration: 10000 },
    { caption: 'So when is the join right? When you need **columns from both tables**, like each order\'s amount next to the name. Then one row per order is exactly what you want.', duration: 8500 },
    { caption: 'The interview line: a **JOIN** returns one row per matching pair, so it repeats rows with several matches; an **IN or EXISTS subquery** only filters, so each row appears once. Join for columns, subquery to filter.', duration: 10000, notes: 'DISTINCT on the join also removes the repeats but adds work and hides intent. Performance is often equal because the planner can turn IN/EXISTS into a semi-join.' },
  ],
  Scene,
});
