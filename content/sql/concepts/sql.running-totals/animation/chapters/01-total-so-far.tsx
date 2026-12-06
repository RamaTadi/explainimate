'use client';
import { BarChart, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// orders by date: [id, customer_id, ordered_on, amount, running_total]
const ORD = [
  [101, 1, '2026-01-05', 30.0, 30.0],
  [102, 3, '2026-01-07', 12.5, 42.5],
  [103, 1, '2026-02-11', 8.0, 50.5],
  [104, 2, '2026-02-14', 45.0, 95.5],
] as const;
// partitioned by customer: 101, 103 | 104 | 102
const BY_CUST = [0, 2, 3, 1].map((i) => ORD[i]!);
const CUST_TOTAL = [30.0, 38.0, 45.0, 12.5];
const money = (v: number) => v.toFixed(2);

const CODE: Record<number, string> = {
  0: 'SELECT id, ordered_on, amount\nFROM orders\nORDER BY ordered_on;',
  1: 'SELECT id, ordered_on, amount,\n       SUM(amount) OVER (ORDER BY ordered_on)\n         AS running_total\nFROM orders;',
  4: 'SELECT id, customer_id, amount,\n       SUM(amount) OVER (PARTITION BY customer_id\n                         ORDER BY ordered_on)\n         AS cust_total\nFROM orders;',
  5: 'SELECT id, ordered_on, amount,\n       SUM(amount) OVER (ORDER BY ordered_on, id)\n         AS running_total\nFROM orders;',
};

const TX = 40;
const TY = 390;
const RH = 52;
const rowTop = (i: number) => TY + RH * (i + 1);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part = s === 4;
  // how many rows have their running total filled in
  const upto = s === 1 ? 1 : s === 2 ? 3 : s >= 3 ? 4 : 0;
  const base = part ? BY_CUST : ORD;

  const cols = part ? ['id', 'customer_id', 'amount', 'cust_total'] : upto ? ['id', 'ordered_on', 'amount', 'running_total'] : ['id', 'ordered_on', 'amount'];
  const widths = part ? [80, 160, 110, 150] : [80, 160, 110, 180];
  const TW = widths.slice(0, cols.length).reduce((a, b) => a + b, 0);
  const rows = base.map((o, i) =>
    part ? [o[0], o[1], money(o[3]), money(CUST_TOTAL[i]!)] : upto ? [o[0], o[2], money(o[3]), i < upto ? money(o[4]) : ''] : [o[0], o[2], money(o[3])],
  );
  const tint: Record<number, Tone> = {};
  if (upto && !part && s <= 3) tint[upto - 1] = 'accent';
  if (part) {
    tint[0] = 'accent';
    tint[1] = 'accent';
    tint[2] = 'info';
    tint[3] = 'success';
  }
  const showFrame = s >= 1 && s <= 3;
  const frameH = upto * RH;

  return (
    <>
      <SceneTitle sub="each row: itself plus every row before it">Running totals</SceneTitle>

      <CodeBlock key={CODE[s] ? s : 'k'} x={40} y={140} w={920} lineH={34} lang="sql" code={CODE[s] ?? CODE[1]!} highlight={s === 0 ? [] : [2, 3]} />

      <Table key={cols.join()} x={TX} y={TY} rowH={RH} label="result (temporary)" columns={cols} colW={widths.slice(0, cols.length)} rows={rows} rowKeys={base.map((o) => o[0])} highlightRows={tint} highlightCols={cols.length === 4 ? { 3: 'accent' } : {}} />

      {/* the frame: from the first row to the current row */}
      <Box key="frame" x={TX + TW / 2} y={rowTop(0) + frameH / 2} w={TW + 14} h={Math.max(frameH - 6, 10)} fill="none" dashed tone="accent" show={showFrame} />
      <Label x={TX + 270} y={TY - 22} anchor="start" size="xs" mono tone="accent" show={showFrame}>
        dashed box = frame: first row → current row
      </Label>

      <BarChart
        x={640}
        y={TY + 40}
        w={320}
        h={200}
        max={100}
        yLabel="running_total"
        format={(v) => (v ? money(v) : '')}
        bars={ORD.map((o, i) => ({ label: String(o[0]), value: i < upto && !part ? o[4] : 0, tone: i === upto - 1 && s <= 3 ? ('accent' as Tone) : undefined }))}
        show={s >= 1 && s <= 3}
      />

      <Label x={680} y={TY + 120} anchor="start" size="sm" tone="muted" wrap={280} show={s === 0}>
        goal: the total of all orders so far, on every row
      </Label>
      <Label x={TX + TW + 30} y={rowTop(0) + RH} anchor="start" size="sm" tone="muted" wrap={960 - TX - TW - 30} show={part} delay={0.5}>
        restarts per customer: customer 1 is 30.00, then 38.00
      </Label>
      <Label x={TX} y={TY + RH * 5 + 38} anchor="start" size="sm" tone="warning" weight={620} wrap={920} show={s === 5}>
        tie trap: rows with the same date share one total
      </Label>
      <Label x={TX} y={TY + RH * 5 + 76} anchor="start" size="sm" mono tone="success" wrap={920} show={s === 5} delay={0.5}>
        fix: ORDER BY ordered_on, id
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The total so far',
  steps: [
    { caption: 'Four orders, in date order. Goal: a **running total**, the sum of all orders so far, on every row. `SUM(amount) OVER ()` would give 95.50 everywhere.', duration: 7500 },
    { caption: 'Put **`ORDER BY ordered_on`** inside `OVER`. Now each row\'s window runs **from the first row up to the current row**. That set is called the **frame**. Order 101 sees only itself: 30.00.', duration: 10500 },
    { caption: 'Move down and the frame **grows by one row**: 102 adds up 30.00 + 12.50 = 42.50, 103 adds 8.00 more for 50.50. The bar climbs with every row.', duration: 9500 },
    {
      caption: 'On the last order the frame covers **every** row, so the running total equals the grand total. Any aggregate works this way: `COUNT(*)` counts so far, `AVG` averages so far.',
      duration: 9500,
      checkpoint: {
        prompt: 'The running total on order 103 is 50.50 and order 104 is 45.00. What is the running total on 104?',
        options: ['45.00', '95.50', '50.50'],
        answer: 1,
        explanation: 'The frame of the last row runs from the first row to itself, so it is 50.50 + 45.00 = 95.50, the grand total.',
      },
    },
    { caption: 'Add **`PARTITION BY customer_id`** and the total **restarts** for each customer: customer 1 goes 30.00, then 38.00; customers 2 and 3 start fresh.', duration: 9000 },
    { caption: 'One trap: rows that **tie** on the ORDER BY value share a total, because each one\'s frame includes the other. Add a **tiebreaker** column. Interview line: ORDER BY inside OVER makes an aggregate **cumulative**.', duration: 11000 },
  ],
  Scene,
});
