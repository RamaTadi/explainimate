'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ORDERS: [number, number, string][] = [
  [1, 101, 'paid'],
  [2, 101, 'paid'],
  [3, 101, 'failed'],
  [4, 102, 'paid'],
  [5, 102, 'pending'],
  [6, 103, 'failed'],
];
const tick = (status: string, want: string) => (status === want ? 1 : 0);
const BUCKETS = [
  { cust: 101, from: 0, n: 3, paid: 2, failed: 1, tone: 'accent' as Tone },
  { cust: 102, from: 3, n: 2, paid: 1, failed: 0, tone: 'info' as Tone },
  { cust: 103, from: 5, n: 1, paid: 0, failed: 1, tone: 'success' as Tone },
];

const Q = `SELECT customer_id,
  SUM(CASE WHEN status='paid' THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failed
FROM orders GROUP BY customer_id;`;
const Q_ALT = `SELECT customer_id,
  SUM(CASE WHEN status='paid' THEN amount
           ELSE 0 END) AS paid_amount,
  COUNT(*) FILTER (WHERE status='failed') AS failed
FROM orders GROUP BY customer_id;`;

const TX = 30;
const TY = 340;
const RH = 46;
const W = [50, 150, 120, 90, 100];
const TW = 510;
const RX = 610;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nCols = s === 0 ? 3 : s === 1 ? 4 : 5;
  const columns = ['id', 'customer_id', 'status', 'paid?', 'failed?'].slice(0, nCols);
  const rows = ORDERS.map(([id, cust, st]) => [id, cust, st, tick(st, 'paid'), tick(st, 'failed')].slice(0, nCols));
  const grouped = c.at(3) && s !== 6;
  const tint: Record<number, Tone> = {};
  if (grouped) BUCKETS.forEach((b) => Array.from({ length: b.n }, (_, k) => (tint[b.from + k] = b.tone)));
  const cols: Record<number, Tone> = s === 1 ? { 3: 'accent' } : s === 2 ? { 4: 'accent' } : s === 5 ? { 2: 'accent' } : {};
  const highlight = c.pick<number[]>({ 0: [], 1: [2], 2: [3], 3: [4], 4: [2, 3], 6: [2, 3, 4], 7: [] });
  return (
    <>
      <SceneTitle sub="a CASE inside SUM counts only the rows that match">Conditional aggregation</SceneTitle>

      <CodeBlock x={20} y={118} w={960} lineH={36} lang="sql" code={s === 6 ? Q_ALT : Q} highlight={highlight} focus={highlight.length > 0} show={c.at(1)} />

      <Table columns={columns} rows={rows} rowKeys={ORDERS.map((o) => o[0])} x={TX} y={TY} rowH={RH} colW={W.slice(0, nCols)} label="orders" highlightRows={tint} highlightCols={cols} show={s !== 6} />
      <Label x={TX + 360} y={TY + RH * 3} anchor="start" size="sm" tone="muted" wrap={480} show={s === 0}>
        one row per order; we want one row per customer, one column per status
      </Label>
      <Label x={TX + TW + 30} y={TY + RH * 2} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 1}>
        paid row: 1, any other row: 0. A tick box per row.
      </Label>
      <Label x={TX + TW + 30} y={TY + RH * 2} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 2}>
        a second CASE ticks the failed rows
      </Label>

      {BUCKETS.map((b, bi) => {
        const top = TY + RH * (b.from + 1);
        const h = b.n * RH;
        return (
          <g key={b.cust}>
            <Box x={TX + TW / 2} y={top + h / 2} w={TW + 14} h={h - 6} fill="none" dashed tone={b.tone} show={grouped} delay={s === 3 ? 0.2 + bi * 0.15 : 0} />
            <Arrow from={[TX + TW + 10, top + h / 2]} to={[RX - 8, TY + RH * (bi + 1) + RH / 2]} tone={b.tone} show={c.during(4, 5)} delay={bi * 0.2} />
          </g>
        );
      })}
      <Label x={TX + TW + 30} y={TY + RH * 2} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 3}>
        customer 101: paid ticks 1 + 1 + 0
      </Label>

      <Table
        columns={['customer_id', 'paid', 'failed']}
        rows={BUCKETS.map((b) => [b.cust, b.paid, b.failed])}
        rowKeys={BUCKETS.map((b) => b.cust)}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[150, 80, 90]}
        label="result"
        highlightRows={Object.fromEntries(BUCKETS.map((b, i) => [i, b.tone]))}
        highlightCols={s === 5 ? { 1: 'accent', 2: 'accent' } : {}}
        stagger={0.2}
        show={c.during(4, 5) || s === 7}
      />
      <Label x={RX} y={TY + RH * 4 + 45} anchor="start" size="sm" tone="accent" weight={650} wrap={370} show={s === 5}>
        status values became column names: a pivot
      </Label>
      <Label x={RX} y={TY + RH * 4 + 125} anchor="start" size="sm" tone="muted" wrap={370} show={s === 5}>
        pending has no column: no CASE asks for it
      </Label>

      <Label x={40} y={TY + 40} anchor="start" size="sm" tone="muted" wrap={900} show={s === 6}>
        THEN amount adds up money instead of counting. FILTER is a PostgreSQL shorthand for the same count.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Turning row values into columns',
  steps: [
    { caption: '`orders` has one row per order, each with a status. The report wants **one row per customer** with a **column per status**: how many paid, how many failed.' },
    { caption: 'Inside the `SUM` is a `CASE`. For every row it gives **1** if the status is paid and **0** otherwise: a tick box per row.' },
    { caption: 'A second `CASE` does the same for failed. Each condition gets its own tick column.' },
    {
      caption: '`GROUP BY customer_id` gathers each customer\'s orders into a group.',
      checkpoint: {
        prompt: 'Customer 101 has paid ticks 1, 1 and 0. What does SUM give for their paid column?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'SUM adds the ticks: 1 + 1 + 0 = 2, which is the number of paid orders.',
      },
    },
    { caption: '`SUM` adds the ticks in each group, which **counts the matching rows**. Customer 101: 2 paid, 1 failed. One result row per customer.', duration: 7500 },
    { caption: 'Statuses that were spread over rows are now **columns**: a **pivot**, done in one pass over the table. You write one CASE per column, so `pending` gets none.', duration: 8000 },
    { caption: 'Put `amount` after THEN to add up money instead of counting. Keep `ELSE 0`: without it, a customer with no matches gets NULL, not 0.', duration: 7500 },
    { caption: 'The interview line: wrap a `CASE` inside `SUM` or `COUNT` so each row counts only when it matches; one such column per value, with GROUP BY, **pivots rows into columns**.' },
  ],
  Scene,
});
