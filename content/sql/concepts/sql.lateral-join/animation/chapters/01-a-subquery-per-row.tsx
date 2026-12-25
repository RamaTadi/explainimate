'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BODY = '  SELECT o.id, o.amount\n  FROM orders AS o\n  WHERE o.customer_id = c.id\n  ORDER BY o.amount DESC\n  LIMIT 2\n) AS t ON TRUE;';
const HEAD = 'SELECT c.name, t.id, t.amount\nFROM customers AS c\n';
const Q = {
  plain: `${HEAD}JOIN (\n${BODY}`,
  lateral: `${HEAD}JOIN LATERAL (\n${BODY}`,
  left: `${HEAD}LEFT JOIN LATERAL (\n${BODY}`,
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
  [105, 1, '20.00'],
] as const;
type R = readonly [string, number | null, string | null];
const BY_CUSTOMER: R[][] = [
  [
    ['Asha', 101, '30.00'],
    ['Asha', 105, '20.00'],
  ],
  [['Ben', 104, '45.00']],
  [['Chen', 102, '12.50']],
  [],
];
const DANA_NULL: R = ['Dana', null, null];

const RH = 42;
const RX = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'plain', 1: 'lateral', 5: 'left' });
  // customer index being processed: Asha (step 2), Ben+Chen (step 3 shows Chen), Dana (step 4)
  const cur = c.pick<number>({ 0: -1, 2: 0, 3: 2, 4: 3, 5: -1 });
  const doneUpTo = c.pick<number>({ 0: 0, 2: 1, 3: 3, 4: 4 });
  let result: R[] = BY_CUSTOMER.slice(0, doneUpTo).flat();
  if (s >= 5) result = [...result, DANA_NULL];

  const custTint: Record<number, Tone> = {};
  if (s === 3) (custTint[1] = 'accent'), (custTint[2] = 'accent');
  else if (cur >= 0) custTint[cur] = cur === 3 ? 'warning' : 'accent';
  if (s >= 5) custTint[3] = 'success';

  const orderTint: Record<number, Tone> = {};
  let orderDim: number[] = [];
  if (s === 2) (orderTint[0] = 'accent'), (orderTint[4] = 'accent'), (orderTint[2] = 'danger'), (orderDim = [1, 3]);
  if (s === 3) (orderTint[1] = 'accent'), (orderTint[3] = 'accent'), (orderDim = [0, 2, 4]);
  if (s === 4) orderDim = [0, 1, 2, 3, 4];

  return (
    <>
      <SceneTitle sub="a subquery in FROM that runs once per outer row">LATERAL joins</SceneTitle>
      <CodeBlock
        x={40}
        y={128}
        w={520}
        lineH={33}
        lang="sql"
        code={Q[qk]}
        highlight={c.pick<number[]>({ 0: [6], 1: [3], 2: [6, 7, 8], 5: [3, 9], 6: [] })}
        highlightTone={s === 0 ? 'danger' : 'accent'}
        focus={s <= 2 || s === 5}
      />

      <Table x={40} y={520} label="customers" columns={['id', 'name']} colW={[60, 110]} rowH={RH} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightRows={custTint} />
      <Table x={RX} y={170} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[80, 170, 110]} rowH={RH} rows={ORDERS} rowKeys={ORDERS.map((r) => r[0])} highlightRows={orderTint} dimRows={orderDim} />
      <Label x={250} y={560} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 2}>
        c.id = 1: sort Asha&apos;s orders, keep the top 2
      </Label>
      <Label x={250} y={560} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 3}>
        c.id = 2, then c.id = 3: one order each
      </Label>
      <Label x={250} y={560} anchor="start" size="sm" weight={650} tone="warning" wrap={300} show={s === 4}>
        c.id = 4: the subquery returns no rows
      </Label>
      <Label x={250} y={560} anchor="start" size="sm" weight={650} tone="success" wrap={300} show={s === 5}>
        LEFT JOIN keeps Dana, with NULLs
      </Label>

      {/* step 0: error without LATERAL */}
      <Label x={RX} y={520} anchor="start" size="sm" mono weight={650} tone="danger" wrap={390} show={s === 0}>
        {'ERROR: invalid reference to FROM-clause entry for table "c"'}
      </Label>
      <Label x={RX} y={640} anchor="start" size="sm" tone="muted" wrap={390} show={s === 0}>
        HINT: mark this subquery with LATERAL
      </Label>

      <Table
        x={RX}
        y={490}
        label="result (temporary)"
        columns={['name', 't.id', 't.amount']}
        colW={[100, 90, 130]}
        rowH={RH}
        rows={result}
        rowKeys={result.map((r) => `${r[0]}-${r[1]}`)}
        highlightRows={s >= 5 ? { 4: 'success' } : {}}
        stagger={0.12}
        show={s >= 2}
      />
    </>
  );
}

export default defineChapter({
  title: 'A small query for every row',
  steps: [
    { caption: 'Goal: each customer\'s **2 biggest orders** (Asha now has three). A subquery in `FROM` normally runs on its own and cannot see `c`, so PostgreSQL rejects `c.id` and hints at the fix.', duration: 9500 },
    { caption: 'Adding **`LATERAL`** lets the subquery use columns of tables listed **before** it. It becomes a correlated subquery in `FROM`: it runs once per customer. `ON TRUE` means "join everything it returns", since the matching happens inside.', duration: 11000 },
    { caption: 'Asha\'s row: the subquery runs with `c.id = 1`, sorts her orders biggest first, and `LIMIT 2` keeps 101 and 105 (order 103 is cut). Both rows are joined next to Asha.', duration: 9500 },
    { caption: 'Ben\'s row, then Chen\'s: the same subquery runs again with their ids and returns one order each.' },
    {
      caption: 'Dana\'s subquery returns **no rows**. `JOIN LATERAL` is an inner join: with nothing to join, Dana **disappears** from the result.',
      checkpoint: {
        prompt: 'Dana has no orders, so her subquery returns nothing. Is she in the JOIN LATERAL result?',
        options: ['Yes, once, with NULLs', 'No, she disappears', 'Yes, with an empty list'],
        answer: 1,
        explanation: 'JOIN LATERAL works like an inner join: a row whose subquery returns nothing has no partner, so it is dropped.',
      },
      duration: 7500,
    },
    { caption: 'To keep her, write **`LEFT JOIN LATERAL ... ON TRUE`**: Dana comes back once, with NULL in `t.id` and `t.amount`.' },
    { caption: 'The interview line: **LATERAL** lets a subquery in `FROM` refer to earlier tables, so it runs once per outer row and its rows are joined to that row. Unlike a subquery in `SELECT`, it can return several rows and columns: ideal for top N per group.', duration: 11000 },
  ],
  Scene,
});
