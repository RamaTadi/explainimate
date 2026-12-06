'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q = {
  in: 'SELECT name\nFROM customers\nWHERE id IN (SELECT customer_id\n             FROM orders);',
  exists: 'SELECT c.name\nFROM customers AS c\nWHERE EXISTS (SELECT 1\n              FROM orders AS o\n              WHERE o.customer_id = c.id);',
  notIn: 'SELECT name\nFROM customers\nWHERE id NOT IN (SELECT customer_id\n                 FROM orders);',
  notExists: 'SELECT c.name\nFROM customers AS c\nWHERE NOT EXISTS (SELECT 1\n                  FROM orders AS o\n                  WHERE o.customer_id = c.id);',
};

const CUSTOMERS = [
  [1, 'Asha'],
  [2, 'Ben'],
  [3, 'Chen'],
  [4, 'Dana'],
] as const;
const ORDERS: (readonly [number, number | null, string])[] = [
  [101, 1, '30.00'],
  [102, 3, '12.50'],
  [103, 1, '8.00'],
  [104, 2, '45.00'],
];
const GUEST = [105, null, '20.00'] as const;

const TY = 420;
const CX = 40;
const MX = 250;
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'in', 2: 'exists', 5: 'notIn', 7: 'notExists' });
  const listPhase = qk === 'in' || qk === 'notIn';
  const guest = s >= 5;
  const orders = guest ? [...ORDERS, GUEST] : ORDERS;
  const list = orders.map((o) => [o[1]] as const);

  // customers tint
  const custTint: Record<number, Tone> = {};
  if (s === 1) [0, 1, 2].forEach((i) => (custTint[i] = 'success')), (custTint[3] = 'danger');
  if (s === 3) custTint[0] = 'accent';
  if (s === 4) custTint[3] = 'accent';
  if (s === 6) [0, 1, 2].forEach((i) => (custTint[i] = 'danger')), (custTint[3] = 'warning');
  if (s >= 7) custTint[3] = 'success';

  // orders tint while EXISTS scans
  const orderTint: Record<number, Tone> = {};
  let orderDim: number[] = [];
  if (s === 3) (orderTint[0] = 'accent'), (orderDim = [1, 2, 3]);
  if (s === 4) [0, 1, 2, 3].forEach((i) => (orderTint[i] = 'danger'));
  if (s === 6) orderTint[4] = 'warning';
  if (s >= 7) orderTint[4] = 'muted';

  const result = c.pick<string[]>({ 0: [], 1: ['Asha', 'Ben', 'Chen'], 2: [], 3: ['Asha'], 4: ['Asha', 'Ben', 'Chen'], 5: [], 7: ['Dana'] });
  const showResult = s === 1 || s === 3 || s === 4 || s === 6 || s >= 7;

  return (
    <>
      <SceneTitle sub="a list of values, or &quot;is there at least one row?&quot;">EXISTS vs IN</SceneTitle>
      <CodeBlock x={40} y={128} w={920} lineH={38} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [3, 4], 1: [3], 2: [3, 4, 5], 5: [3, 4], 7: [3, 4, 5], 8: [] })} focus={s === 0 || s === 2 || s === 5} />

      <Table x={CX} y={TY} label="customers" columns={['id', 'name']} colW={[60, 110]} rows={CUSTOMERS} rowKeys={CUSTOMERS.map((r) => r[0])} highlightRows={custTint} />

      {/* IN: the subquery's list */}
      <Table x={MX} y={TY} label="subquery result (list)" columns={['customer_id']} colW={[200]} rows={list} rowKeys={orders.map((o) => o[0])} highlightRows={s === 6 ? { 4: 'warning' } : {}} show={listPhase} />
      <Label x={MX + 230} y={TY + 75} anchor="start" size="sm" tone="muted" wrap={190} show={s === 0}>
        the subquery runs first and builds this list
      </Label>

      {/* EXISTS: scanning orders */}
      <Table x={MX} y={TY} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[80, 170, 110]} rows={orders} rowKeys={orders.map((o) => o[0])} highlightRows={orderTint} dimRows={orderDim} show={!listPhase} />
      <Label x={MX} y={TY + 290} anchor="start" size="sm" weight={650} tone="accent" wrap={420} show={s === 3}>
        Asha: order 101 matches, so stop: TRUE
      </Label>
      <Label x={MX} y={TY + 290} anchor="start" size="sm" weight={650} tone="danger" wrap={420} show={s === 4}>
        Dana: checked every order, none match: FALSE
      </Label>
      <Label x={MX + 180} y={TY + 340 - 50} size="xs" tone="muted" show={s === 2}>
        SELECT 1: what it selects does not matter
      </Label>

      {/* result */}
      <Table key={qk} x={RX} y={TY} label={`result: ${result.length} row${result.length === 1 ? '' : 's'}`} columns={['name']} colW={[220]} rows={result.map((n) => [n])} rowKeys={result} stagger={0.15} show={showResult} />

      {/* NOT IN reveal */}
      <Label x={RX} y={TY + 100} anchor="start" size="sm" mono weight={650} tone="warning" wrap={270} show={s === 6}>
        Dana: 4 &lt;&gt; NULL is UNKNOWN
      </Label>
      <Label x={RX} y={TY + 190} anchor="start" size="sm" tone="muted" wrap={270} show={s === 6}>
        so the whole NOT IN is UNKNOWN, and WHERE drops her
      </Label>
      <Label x={RX} y={TY + 200} anchor="start" size="sm" tone="success" wrap={270} show={s >= 7}>
        NULL never matches c.id, so no row exists: NOT EXISTS is TRUE
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A list, or "is there any row?"',
  steps: [
    { caption: 'Which customers have ordered? With **`IN`**, the subquery runs first and builds a **list** of values: the `customer_id` of every order, 1, 3, 1, 2.', duration: 8000 },
    { caption: 'Each customer\'s `id` is checked against the list. Asha, Ben and Chen are in it; Dana\'s 4 is not. Result: three names.' },
    { caption: '**`EXISTS`** asks a different question: is there **at least one** matching row? Its subquery uses `c.id`, the current customer, so it runs per customer. Selecting `1` is a habit: only whether a row exists matters.', duration: 10000 },
    { caption: 'For Asha, the very first order, 101, matches. One row is enough, so EXISTS can **stop** right there: TRUE.', duration: 7000 },
    { caption: 'For Dana, every order is checked and none matches: FALSE. Ben and Chen each find a match, so the result is the same three names as with `IN`.', duration: 8000 },
    { caption: 'Now a guest checks out without an account: order 105 has `customer_id` NULL. We ask for customers with **no** orders using `NOT IN`. The list is now 1, 3, 1, 2, NULL.', duration: 9000 },
    {
      caption: 'The result is **empty**. For Dana, `4 NOT IN (1, 3, 1, 2, NULL)` means `4 <> 1 AND ... AND 4 <> NULL`. That last test is UNKNOWN, so the whole condition is UNKNOWN, and `WHERE` keeps only TRUE.',
      checkpoint: {
        prompt: 'The list is 1, 3, 1, 2, NULL. What does WHERE id NOT IN (...) return?',
        options: ['Dana', 'No rows', 'An error'],
        answer: 1,
        explanation: '4 <> NULL is UNKNOWN, so NOT IN is UNKNOWN for Dana, and WHERE drops anything that is not TRUE. The other customers are in the list, so they are dropped too.',
      },
      duration: 10000,
    },
    { caption: '**`NOT EXISTS`** has no trap. EXISTS only answers TRUE or FALSE. The guest order\'s NULL never equals Dana\'s id, so no matching row exists, and Dana comes back.', duration: 8500 },
    { caption: 'The interview line: `IN` checks a value against a list; `EXISTS` checks whether any matching row exists and can stop at the first. For "has **no** match", prefer `NOT EXISTS`: one NULL makes `NOT IN` return nothing.', duration: 10000, notes: 'For positive matches PostgreSQL usually plans IN and EXISTS the same way (a semi-join), so the choice is about meaning and NULL safety, not speed.' },
  ],
  Scene,
});
