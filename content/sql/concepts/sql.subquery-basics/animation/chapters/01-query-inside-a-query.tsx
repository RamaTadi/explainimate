'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const BOTTOM = 722;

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

const Q_SCALAR = 'SELECT id, amount\nFROM orders\nWHERE amount > (SELECT AVG(amount)\n                FROM orders);';
const Q_LIST = 'SELECT name\nFROM customers\nWHERE id IN (SELECT customer_id\n             FROM orders);';
const Q_TABLE = 'SELECT t.customer_id, t.total\nFROM (SELECT customer_id,\n             SUM(amount) AS total\n      FROM orders\n      GROUP BY customer_id) AS t\nWHERE t.total > 20;';

type Mode = 'scalar' | 'list' | 'table';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode = c.pick<Mode>({ 0: 'scalar', 4: 'list', 5: 'table' });
  const code = mode === 'scalar' ? Q_SCALAR : mode === 'list' ? Q_LIST : Q_TABLE;
  const highlight = c.pick<number[]>({ 0: [3, 4], 2: [3], 3: [], 4: [3, 4], 5: [2, 3, 4, 5], 6: [] });
  const ordTint: Record<number, Tone> = s === 3 ? { 0: 'success', 3: 'success' } : {};
  const custTint: Record<number, Tone> = s === 4 ? { 0: 'success', 1: 'success', 2: 'success' } : {};
  return (
    <>
      <SceneTitle sub="the inner result feeds the outer query">Subqueries</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={mode === 'table' ? 36 : 38} lang="sql" code={code} highlight={highlight} highlightTone={s >= 2 && s <= 3 ? 'success' : 'accent'} />

      {/* stored tables */}
      <Table x={640} y={180} columns={['id', 'customer_id', 'amount']} colW={[80, 160, 100]} rowH={RH} rows={ORDERS} label="orders (stored table)" highlightRows={ordTint} dimRows={s === 3 ? [1, 2] : []} show={mode !== 'list'} />
      <Table x={640} y={180} columns={['id', 'name', 'city']} colW={[50, 90, 120]} rowH={RH} rows={CUSTOMERS} label="customers (stored table)" highlightRows={custTint} dimRows={s === 4 ? [3] : []} show={mode === 'list'} />

      {/* scalar: one value */}
      <Box x={200} y={440} w={240} h={76} label="23.875" mono labelSize="md" tone="accent" fill="soft" tag="inner query result: one value" glow={s === 1} show={mode === 'scalar' && s >= 1} />
      <Arrow from={[200, 318]} to={[200, 372]} tone="accent" show={mode === 'scalar' && s === 1} draw />
      <Label x={40} y={545} anchor="start" size="sm" mono weight={650} tone="success" show={mode === 'scalar' && s >= 2}>
        outer: WHERE amount &gt; 23.875
      </Label>
      <Table x={640} y={460} columns={['id', 'amount']} colW={[80, 100]} rowH={RH} rows={[ORDERS[0], ORDERS[3]].map((r) => [r[0], r[2]])} label="result (temporary)" show={s === 3} />

      {/* list: one column of values */}
      <Box x={200} y={440} w={240} h={76} label="1, 3, 1, 2" mono labelSize="md" tone="info" fill="soft" tag="inner result: a list" show={mode === 'list'} />
      <Label x={40} y={545} anchor="start" size="sm" mono weight={650} tone="success" show={mode === 'list'}>
        outer: WHERE id IN (1, 3, 1, 2)
      </Label>
      <Table x={640} y={460} columns={['name']} colW={[120]} rowH={RH} rows={[['Asha'], ['Ben'], ['Chen']]} label="result (temporary)" show={mode === 'list'} delay={0.4} />

      {/* table: a whole table in FROM */}
      <Table x={40} y={470} columns={['customer_id', 'total']} colW={[160, 110]} rowH={RH} rows={[[1, '38.00'], [2, '45.00'], [3, '12.50']]} label="t: inner result, a table" highlightRows={{ 0: 'success', 1: 'success' }} dimRows={[2]} show={mode === 'table'} />
      <Table x={640} y={470} columns={['customer_id', 'total']} colW={[160, 110]} rowH={RH} rows={[[1, '38.00'], [2, '45.00']]} label="result (temporary)" show={mode === 'table'} delay={0.4} />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        WHERE amount &gt; AVG(amount) is not allowed: WHERE sees one row at a time
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={900} show={s === 4}>
        IN asks: is this id in the list? Dana&apos;s 4 is not
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        a subquery in FROM must be given a name: AS t
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 6}>
        one value · a list for IN · a whole table in FROM
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A query inside a query',
  steps: [
    { caption: 'Which orders are **above the average** amount? That takes two steps: find the average, then filter. A **subquery**, a complete query in brackets inside another query, does both.', duration: 8500 },
    { caption: 'Think of the inner query running **first**. `SELECT AVG(amount) FROM orders` returns **one value**: 23.875. A subquery that returns one value is called a **scalar** subquery.', duration: 8500 },
    { caption: 'That value **slots into** the outer query, which now reads `WHERE amount > 23.875`, exactly as if you had typed the number yourself.' },
    {
      caption: 'Orders 101 (30.00) and 104 (45.00) pass; 102 and 103 are below the average. If a scalar subquery returned several rows instead, PostgreSQL would stop with an error.',
      checkpoint: {
        prompt: 'The average is 23.875. Which orders does WHERE amount > (SELECT AVG(amount) FROM orders) return?',
        options: ['101 and 104', 'Only 104', 'All four'],
        answer: 0,
        explanation: '30.00 and 45.00 are greater than 23.875; 12.50 and 8.00 are not.',
      },
      duration: 9000,
    },
    { caption: 'A subquery can also return **a list**: one column of values. `IN` checks whether each customer\'s `id` is in that list. Asha, Ben and Chen are; Dana, with no orders, is not.', duration: 9000 },
    { caption: 'Or **a whole table**, used in `FROM` like a stored table. Here it totals each customer\'s orders; the outer query keeps totals over 20. A subquery in `FROM` must be given a name, here `t`.', duration: 9500 },
    { caption: 'The interview line: a subquery is a query in brackets whose result feeds the outer query. It can return **one value** for a comparison, **a list** for `IN`, or **a table** in `FROM`.' },
  ],
  Scene,
});
