'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const NESTED =
  'SELECT customer_id, total\nFROM (SELECT customer_id, SUM(amount) AS total\n      FROM orders GROUP BY customer_id) AS t\nWHERE total > (\n  SELECT AVG(total)\n  FROM (SELECT customer_id, SUM(amount) AS total\n        FROM orders GROUP BY customer_id) AS t2\n);';
const CTE =
  'WITH customer_totals AS (\n  SELECT customer_id,\n         SUM(amount) AS total\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, total\nFROM customer_totals\nWHERE total > (SELECT AVG(total)\n               FROM customer_totals);';

const TOTALS = [
  [3, '12.50'],
  [2, '45.00'],
  [1, '38.00'],
] as const;

const CY = 128;
const LH = 33;
const NX = 672;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cte = c.at(1);
  const passed = s >= 3 && s <= 5;
  return (
    <>
      <SceneTitle sub="WITH gives a subquery a name you can reuse">CTEs: WITH</SceneTitle>
      <CodeBlock
        x={40}
        y={CY}
        w={cte ? 600 : 920}
        lineH={LH}
        lang="sql"
        code={cte ? CTE : NESTED}
        highlight={c.pick<number[]>({ 0: [2, 3, 6, 7], 1: [1, 2, 3, 4, 5, 6], 2: [8, 10], 3: [9], 5: [] })}
        highlightTone={s === 0 ? 'warning' : 'accent'}
        focus={s <= 3}
      />
      <Label x={500} y={460} size="sm" tone="warning" weight={650} wrap={880} show={s === 0}>
        the same totals subquery, written twice
      </Label>

      {/* the sticky note */}
      <Box x={NX + 150} y={290} w={300} h={230} fill="none" dashed tone="accent" glow={s === 1} show={cte} />
      <Label x={NX} y={150} anchor="start" size="sm" mono weight={650} tone="accent" show={cte}>
        customer_totals
      </Label>
      <Table x={NX + 20} y={200} columns={['customer_id', 'total']} colW={[150, 110]} rowH={42} rows={TOTALS} rowKeys={TOTALS.map((r) => r[0])} highlightRows={passed ? { 1: 'success', 2: 'success' } : {}} dimRows={passed ? [0] : []} show={cte} />

      {/* the two references */}
      <Arrow from={[560, codeLineY(CY, 8, LH)]} to={[NX, 310]} tone="accent" bend={-0.15} show={s === 2} draw />
      <Arrow from={[610, codeLineY(CY, 10, LH)]} to={[NX, 360]} tone="accent" bend={0.15} show={s === 2} draw />
      <Label x={NX + 150} y={450} size="sm" mono weight={650} tone="accent" show={s >= 2 && s <= 3}>
        AVG(total) = 31.83
      </Label>

      <Table x={NX + 20} y={560} label="result (temporary)" columns={['customer_id', 'total']} colW={[150, 110]} rowH={42} rows={[TOTALS[1]!, TOTALS[2]!]} rowKeys={[2, 1]} highlightRows={{ 0: 'success', 1: 'success' }} stagger={0.15} show={passed} />

      {/* lifetime */}
      <CodeBlock x={40} y={520} w={600} lineH={36} lang="sql" code={'-- the next statement\nSELECT * FROM customer_totals;'} show={s === 4} />
      <Label x={40} y={665} anchor="start" size="sm" mono weight={650} tone="danger" wrap={600} show={s === 4}>
        {'ERROR: relation "customer_totals" does not exist'}
      </Label>
      <Label x={330} y={600} size="sm" tone="accent" weight={650} wrap={560} show={s === 5}>
        WITH name AS (query): define once, use like a table, gone after the statement
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A named result, used twice',
  steps: [
    { caption: 'Which customers spent more than the **average customer**? With plain subqueries, the per-customer totals must be computed twice, once nested inside the other. It works, but it is hard to read.', duration: 9000 },
    { caption: 'A **CTE** (common table expression) names that subquery once, at the top: `WITH customer_totals AS (...)`. Think of it as a labelled sticky note holding a temporary result: one total per customer.', duration: 10000 },
    { caption: 'The main query uses the name **twice**, like a table: once to read the totals, and once in a small subquery that computes their average, about 31.83.', duration: 8500 },
    {
      caption: 'Each total is compared with 31.83. Customers 2 (45.00) and 1 (38.00) are above it, so they come back. Customer 3 (12.50) is not.',
      checkpoint: {
        prompt: 'Totals are 12.50, 45.00 and 38.00; the average is about 31.83. Which customers are returned?',
        options: ['Only customer 2', 'Customers 2 and 1', 'All three'],
        answer: 1,
        explanation: '45.00 and 38.00 are greater than 31.83; 12.50 is not.',
      },
      duration: 7500,
    },
    { caption: 'The sticky note is thrown away when the statement ends. Nothing is stored, so the **next** statement cannot use the name: PostgreSQL says the relation does not exist.', duration: 8500 },
    { caption: 'The interview line: a **CTE** is a named subquery defined with `WITH` at the top of a statement. The main query can use it like a table, even several times, which makes complex queries readable. It lives only for that statement.', duration: 10500, notes: 'PostgreSQL may inline a CTE into the main query or compute it once; the result is the same either way.' },
  ],
  Scene,
});
