'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q_UN = 'SELECT id, amount\nFROM orders\nWHERE amount > (SELECT AVG(amount)\n                FROM orders);';
const Q_CO = 'SELECT c.name,\n       (SELECT COUNT(*)\n        FROM orders AS o\n        WHERE o.customer_id = c.id) AS n_orders\nFROM customers AS c;';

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
const COUNTS = [2, 1, 1, 0];

const TY = 430;
const CX = 40;
const OX = 250;
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const correlated = c.at(2);
  // index of the customer whose row the outer query is on (steps 3-6)
  const cur = s >= 3 && s <= 6 ? s - 3 : -1;
  const curId = cur >= 0 ? CUSTOMERS[cur]![0] : -1;

  const orderTint: Record<number, Tone> = {};
  if (s === 1) ORDERS.forEach((o, i) => (orderTint[i] = Number(o[2]) > 23.875 ? 'success' : 'danger'));
  if (cur >= 0) ORDERS.forEach((o, i) => o[1] === curId && (orderTint[i] = 'accent'));
  const orderDim = s === 1 ? [1, 2] : cur >= 0 ? ORDERS.flatMap((o, i) => (o[1] === curId ? [] : [i])) : [];

  const custTint: Record<number, Tone> = cur >= 0 ? { [cur]: 'accent' } : {};
  const done = s === 7 ? 4 : cur + 1;
  const resRows = CUSTOMERS.slice(0, Math.max(0, done)).map((r, i) => [r[1], COUNTS[i]!] as const);

  return (
    <>
      <SceneTitle sub="does the inner query depend on the outer row?">Correlated subqueries</SceneTitle>

      <CodeBlock
        x={40}
        y={128}
        w={920}
        lineH={38}
        lang="sql"
        code={correlated ? Q_CO : Q_UN}
        highlight={c.pick<number[]>({ 0: [3, 4], 1: [3], 2: [4], 3: [2, 3, 4], 7: [] })}
        focus={s === 0 || s === 2}
      />

      {/* uncorrelated: the inner query runs once */}
      <Box x={CX + 90} y={TY + 110} w={190} h={110} label="23.875" mono sub="AVG(amount)" tone="accent" fill="soft" glow={s === 0} show={!correlated} />
      <Label x={CX + 90} y={TY + 200} size="sm" tone="accent" weight={650} show={s === 0}>
        computed once
      </Label>
      <Label x={CX + 90} y={TY + 220} size="sm" tone="muted" wrap={200} show={s === 1}>
        every order is compared with it
      </Label>

      <Table
        x={OX}
        y={TY}
        label="orders (stored table)"
        columns={['id', 'customer_id', 'amount']}
        colW={[80, 170, 110]}
        rows={ORDERS}
        rowKeys={ORDERS.map((r) => r[0])}
        highlightRows={orderTint}
        dimRows={orderDim}
        show={s === 1 || c.during(3, 6)}
      />
      <Table x={RX} y={TY} label="result (temporary)" columns={['id', 'amount']} colW={[90, 120]} rows={[ORDERS[0]!, ORDERS[3]!].map((r) => [r[0], r[2]])} rowKeys={[101, 104]} show={s === 1} />

      {/* correlated: it cannot run alone */}
      <Label x={500} y={TY + 20} size="sm" tone="muted" wrap={880} show={s === 2}>
        Run only the inner query and PostgreSQL answers:
      </Label>
      <Label x={500} y={TY + 80} size="sm" mono weight={650} tone="danger" wrap={900} show={s === 2}>
        {'ERROR: missing FROM-clause entry for table "c"'}
      </Label>
      <Label x={500} y={TY + 150} size="sm" tone="muted" wrap={760} show={s === 2}>
        c.id belongs to the outer query: which customer is c? It depends on the row.
      </Label>

      {/* correlated: the loop */}
      <Table x={CX} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightRows={custTint} dimRows={cur >= 0 ? CUSTOMERS.flatMap((_, i) => (i === cur ? [] : [i])) : []} show={c.at(3)} />
      <Label key={`run-${cur}`} x={OX} y={TY + 290} anchor="start" size="sm" mono weight={650} tone="accent" show={cur >= 0}>
        {`run ${cur + 1}: c.id = ${curId}, COUNT(*) = ${COUNTS[cur] ?? ''}`}
      </Label>
      <Table x={RX} y={TY} label="result (temporary)" columns={['name', 'n_orders']} colW={[100, 140]} rows={resRows} rowKeys={resRows.map((r) => r[0])} highlightRows={cur >= 0 ? { [cur]: 'accent' } : {}} show={c.at(3)} />
      <Label x={500} y={TY + 290} size="sm" tone="accent" weight={650} wrap={900} show={s === 7}>
        4 customers = 4 runs of the inner query
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Once, or once per row',
  steps: [
    { caption: 'A **subquery** is a query inside another query. This inner query, `SELECT AVG(amount) FROM orders`, mentions nothing from outside, so it can run on its own. It runs **once** and gives one number: 23.875.', duration: 9000 },
    { caption: 'The outer query then compares every order with that same number. 30.00 and 45.00 are bigger, so orders 101 and 104 come back. This is an **uncorrelated** subquery: independent of the outer rows.', duration: 9000 },
    { caption: 'Now each customer\'s order count. The inner query uses `c.id`, a column of the **outer** query. On its own it cannot run: PostgreSQL does not know which customer `c` is. This is a **correlated** subquery.', duration: 10000 },
    { caption: 'So the outer query walks the customers one row at a time. On Asha\'s row `c.id` is 1, the inner query counts orders with `customer_id = 1`, and finds **2**.', duration: 8500 },
    { caption: 'Next row: Ben. Now `c.id` is 2, the same inner query runs again with the new value, and counts **1**.' },
    { caption: 'Chen\'s row: `c.id` is 3, one more run, **1** order.' },
    {
      caption: 'Dana\'s row: `c.id` is 4. No order has `customer_id = 4`, so the inner query counts no rows, and `COUNT(*)` of nothing is **0**.',
      checkpoint: {
        prompt: 'On Dana\'s row c.id = 4 and no order matches. What does the subquery give for her?',
        options: ['NULL', '0', 'Dana\'s row is dropped'],
        answer: 1,
        explanation: 'COUNT(*) counts the matching rows. No rows match, so the count is 0. A subquery in SELECT never removes the outer row.',
      },
      duration: 8000,
    },
    { caption: 'Four customers, four runs, like a loop. The interview line: an **uncorrelated** subquery is independent and runs once; a **correlated** one refers to the outer row, so it is evaluated once per outer row.', duration: 10000, notes: 'Logically the subquery is evaluated per outer row; the planner may execute it more efficiently (for example as a join), but the result is the same.' },
  ],
  Scene,
});
