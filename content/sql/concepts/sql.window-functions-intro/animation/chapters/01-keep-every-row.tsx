'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ORDERS = [
  [101, '30.00'],
  [102, '12.50'],
  [103, '8.00'],
  [104, '45.00'],
];
const PCT = ['31.4', '13.1', '8.4', '47.1'];

const CODE: Record<number, string> = {
  0: 'SELECT SUM(amount) AS total\nFROM orders;',
  1: 'SELECT id, amount, SUM(amount)\nFROM orders;',
  2: 'SELECT id, amount,\n       SUM(amount) OVER () AS total\nFROM orders;',
  3: 'SELECT id, amount,\n       ROUND(100 * amount / SUM(amount) OVER (), 1) AS pct\nFROM orders;',
  4: 'SELECT id, amount, COUNT(*) OVER () AS n\nFROM orders\nWHERE amount > 10;',
};

const SX = 40;
const SY = 370;
const RX = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const compare = s === 5;

  let res: { cols: string[]; w: number[]; rows: (string | number)[][]; keys: (string | number)[] } | null = null;
  if (s === 0) res = { cols: ['total'], w: [140], rows: [['95.50']], keys: ['t'] };
  if (s === 2) res = { cols: ['id', 'amount', 'total'], w: [80, 110, 120], rows: ORDERS.map((o) => [...o, '95.50']), keys: [101, 102, 103, 104] };
  if (s === 3) res = { cols: ['id', 'amount', 'pct'], w: [80, 110, 100], rows: ORDERS.map((o, i) => [...o, PCT[i]!]), keys: [101, 102, 103, 104] };
  if (s === 4) res = { cols: ['id', 'amount', 'n'], w: [80, 110, 70], rows: ORDERS.filter((_, i) => i !== 2).map((o) => [...o, 3]), keys: [101, 102, 104] };

  const storedTint: Record<number, Tone> = s === 4 ? { 2: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="compute over a set of rows, but keep every row">Window functions: OVER()</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={38} lang="sql" code={CODE[s] ?? ''} highlight={s === 1 ? [1] : s === 2 || s === 3 ? [2] : s === 4 ? [1, 3] : [1]} highlightTone={s === 1 ? 'danger' : 'accent'} show={!compare} />

      <Table x={SX} y={SY} label="orders (stored table)" columns={['id', 'amount']} colW={[80, 110]} rows={ORDERS} rowKeys={[101, 102, 103, 104]} highlightRows={storedTint} dimRows={s === 4 ? [2] : []} highlightCols={s <= 1 ? { 1: 'accent' } : {}} show={!compare} />
      <Box x={SX + 95} y={SY + 150} w={214} h={206} fill="none" dashed tone="info" show={c.during(2, 4)} />
      <Label x={SX} y={SY + 290} anchor="start" size="xs" tone="info" weight={620} show={c.during(2, 3)}>
        window: all rows of the result
      </Label>
      <Label x={SX} y={SY + 290} anchor="start" size="xs" tone="info" weight={620} show={s === 4}>
        window: the 3 rows left after WHERE
      </Label>

      {/* step 0: collapse */}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[SX + 200, SY + 75 + i * 50]} to={[RX - 10, SY + 75]} tone="accent" show={s === 0} delay={0.2 + i * 0.1} />
      ))}

      {res && (
        <Table
          key={res.cols.join()}
          x={RX}
          y={SY}
          label="result (temporary)"
          columns={res.cols}
          colW={res.w}
          rows={res.rows}
          rowKeys={res.keys}
          highlightCols={{ [res.cols.length - 1]: s === 0 ? 'warning' : 'accent' }}
          stagger={0.12}
          delay={0.3}
        />
      )}
      <Label x={RX + 160} y={SY + 75} anchor="start" size="sm" tone="warning" weight={620} wrap={330} show={s === 0}>
        4 rows collapse into 1
      </Label>
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[SX + 200, SY + 75 + i * 50]} to={[RX - 10, SY + 75 + i * 50]} tone="info" show={s === 2} delay={0.2 + i * 0.1} />
      ))}
      <Label x={RX + 330} y={SY + 75} anchor="start" size="sm" tone="success" weight={620} wrap={180} show={s === 2} delay={0.8}>
        4 rows in, 4 rows out
      </Label>

      {/* step 1: error */}
      <Label x={RX} y={SY + 90} anchor="start" size="sm" tone="danger" weight={620} wrap={480} show={s === 1}>
        4 ids cannot fit into 1 collapsed row
      </Label>
      <Label x={500} y={690} size="xs" mono tone="danger" wrap={920} show={s === 1}>
        {'ERROR: column "orders.id" must appear in the GROUP BY clause or be used in an aggregate function'}
      </Label>

      <Label x={RX + 310} y={SY + 75} anchor="start" size="sm" tone="muted" wrap={200} show={s === 3}>
        each order&apos;s share of the total
      </Label>
      <Label x={RX + 280} y={SY + 75} anchor="start" size="sm" tone="muted" wrap={230} show={s === 4}>
        WHERE runs first; a window function is not allowed inside WHERE
      </Label>

      {/* step 5: side by side */}
      <Table x={80} y={260} label="SUM(amount)" columns={['total']} colW={[150]} rows={[['95.50']]} rowKeys={['t']} highlightCols={{ 0: 'warning' }} show={compare} />
      <Label x={80} y={410} anchor="start" size="sm" tone="warning" weight={620} wrap={330} show={compare}>
        aggregate / GROUP BY: one row per group
      </Label>
      <Table x={520} y={260} label="SUM(amount) OVER ()" columns={['id', 'amount', 'total']} colW={[80, 110, 120]} rows={ORDERS.map((o) => [...o, '95.50'])} rowKeys={[101, 102, 103, 104]} highlightCols={{ 2: 'accent' }} show={compare} delay={0.2} />
      <Label x={520} y={560} anchor="start" size="sm" tone="accent" weight={620} wrap={420} show={compare} delay={0.2}>
        window function: one row per input row, answer beside it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep every row',
  steps: [
    { caption: 'Goal: list every order next to the shop\'s **total**, to see each order\'s share. An aggregate gets the total, but it **collapses** all 4 rows into one: 95.50.', duration: 8500 },
    { caption: 'Ask for `id` as well and PostgreSQL refuses. The rows are being squeezed into one, and 4 different ids cannot fit into one row.', duration: 8000 },
    {
      caption: 'Add **`OVER ()`** and `SUM` becomes a **window function**. It sums over a **window**, the set of rows it looks at; empty brackets mean all rows. Every row is **kept**, with 95.50 beside it.',
      duration: 10500,
      checkpoint: {
        prompt: 'How many rows does SELECT id, amount, SUM(amount) OVER () AS total FROM orders; return for 4 orders?',
        options: ['1 row', '4 rows', 'An error'],
        answer: 1,
        explanation: 'OVER () computes the sum over all rows but does not collapse them. Each of the 4 rows keeps its id and amount and gets total = 95.50.',
      },
    },
    { caption: 'Because detail and total now sit on the same row, the share is simple arithmetic: `100 * amount / SUM(amount) OVER ()`. Order 104 is 47.1% of the total.', duration: 8500 },
    { caption: 'Window functions run **after `WHERE`**, as part of `SELECT`. Order 103 is filtered out first, so the window holds 3 rows and `COUNT(*) OVER ()` is 3. That is also why a window function cannot be used inside `WHERE`.', duration: 11000 },
    { caption: 'Interview line: `GROUP BY` and plain aggregates return **one row per group**; a window function returns **one row per input row** with the group\'s answer beside it. `PARTITION BY` and `ORDER BY` inside `OVER` come next.', duration: 10000 },
  ],
  Scene,
});
