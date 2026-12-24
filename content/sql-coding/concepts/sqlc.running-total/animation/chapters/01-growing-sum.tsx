'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the current row and its total, info = earlier rows in the frame / North, success = South.
const MAIN = `SELECT order_date, amount,
  SUM(amount) OVER (
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM orders
ORDER BY order_date;`;
const PER_STORE = `SELECT store, order_date, amount,
  SUM(amount) OVER (
    PARTITION BY store
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM orders
ORDER BY store, order_date;`;

type Order = { date: string; store: string; amount: number; total: number; storeTotal: number };
const o = (d: number, store: string, amount: number, total: number, storeTotal: number): Order => ({ date: `2026-01-0${d}`, store, amount, total, storeTotal });
const STORED = [o(3, 'North', 30, 150, 130), o(1, 'North', 100, 100, 100), o(4, 'South', 50, 200, 70), o(2, 'South', 20, 120, 20), o(5, 'North', 40, 240, 170)];
const BY_DATE = [...STORED].sort((a, b) => a.date.localeCompare(b.date));
const BY_STORE = [...STORED].sort((a, b) => a.store.localeCompare(b.store) || a.date.localeCompare(b.date));

const TX = 40;
const TY = 430;
const RH = 46;
const COLS = [170, 100, 100, 190];
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const TOTAL_X = TX + 370 + 14;
const BOX: Point = [800, 545];
const TO_BOX: Point[][] = BY_DATE.map((_, i) => [[TX + 320, rowY(i)], [BOX[0] - 60, BOX[1]]]);
const SUMS = ['100', '100 + 20 = 120', '120 + 30 = 150', '150 + 50 = 200', '200 + 40 = 240'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const perStore = c.at(7);
  /** Rows (in date order) that already have a total; the last one is the current row. */
  const done = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 5, 7: 0 });
  const rows = perStore ? BY_STORE : c.at(1) ? BY_DATE : STORED;

  const tint: Record<number, Tone> = {};
  if (perStore) rows.forEach((r, i) => (tint[i] = r.store === 'North' ? 'info' : 'success'));
  else if (c.during(2, 5)) for (let i = 0; i < done; i++) tint[i] = i === done - 1 ? 'accent' : 'info';

  return (
    <>
      <SceneTitle>Running total</SceneTitle>
      <CodeBlock
        x={40}
        y={92}
        w={830}
        lineH={perStore ? 32 : 36}
        lang="sql"
        code={perStore ? PER_STORE : MAIN}
        focus
        highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [2, 4], 6: [], 7: [3] })}
      />

      <Table
        label={s === 0 ? 'orders' : perStore ? 'result, one total per store' : c.at(5) ? 'result' : 'orders, in date order'}
        columns={['order_date', 'store', 'amount', 'running_total']}
        rows={rows.map((r) => [r.date, r.store, r.amount, perStore ? r.storeTotal : ''])}
        rowKeys={rows.map((r) => r.date)}
        x={TX}
        y={TY}
        rowH={RH}
        colW={COLS}
        highlightRows={tint}
      />
      {!perStore &&
        BY_DATE.map((r, i) => (
          <Label key={r.date} x={TOTAL_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={i === done - 1 && s < 6 ? 'accent' : 'ink'} show={i < done} delay={i === 4 && s === 5 ? 3 : i === done - 1 || s === 5 ? 1.2 : 0}>
            {String(r.total)}
          </Label>
        ))}

      <Box x={BOX[0]} y={BOX[1]} w={300} h={110} tag="sum so far" tone="accent" glow show={c.during(2, 5)} />
      {/* The sum appears when the travelling amount arrives, not before. */}
      {SUMS.slice(0, 3).map((sum, i) => (
        <Label key={sum} x={BOX[0]} y={BOX[1]} size="sm" mono weight={600} show={s === i + 2} delay={1.05}>
          {sum}
        </Label>
      ))}
      <Label x={BOX[0]} y={BOX[1] - 22} size="sm" mono weight={600} show={s === 5} delay={1.05}>
        {SUMS[3]!}
      </Label>
      <Label x={BOX[0]} y={BOX[1] + 22} size="sm" mono weight={600} show={s === 5} delay={2.8}>
        {SUMS[4]!}
      </Label>
      {c.during(2, 4) && <Travel key={s} path={TO_BOX[done - 1]!} label={String(BY_DATE[done - 1]!.amount)} tone="accent" delay={0.3} duration={0.8} absorb />}
      {s === 5 && (
        <>
          <Travel path={TO_BOX[3]!} label="50" tone="info" delay={0.3} duration={0.8} absorb />
          <Travel path={TO_BOX[4]!} label="40" tone="accent" delay={2} duration={0.8} absorb />
        </>
      )}

      <Label x={650} y={545} anchor="start" size="sm" tone="muted" wrap={310} show={c.during(0, 1)}>
        {s === 0 ? 'Goal: next to each order, the sum of all orders up to that date' : 'First date on top. Now we can add from the top down.'}
      </Label>
      <Label x={650} y={545} anchor="start" size="sm" tone="muted" wrap={310} show={s === 6}>
        5 rows in, 5 rows out. Each row keeps its own date and amount.
      </Label>
      <Label x={650} y={rowY(1)} anchor="start" size="sm" tone="info" weight={650} wrap={310} show={perStore} delay={0.5}>
        North: 100, 130, 170
      </Label>
      <Label x={650} y={rowY(3) + RH / 2} anchor="start" size="sm" tone="success" weight={650} wrap={310} show={perStore} delay={0.9}>
        South restarts: 20, 70
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A sum that grows row by row',
  steps: [
    { caption: 'Five orders, stored in no special order. We want a **running total**: for each order, the sum of every amount up to that date.' },
    { caption: '`ORDER BY order_date` inside `OVER` puts the rows in date order, so "up to that date" has a meaning.' },
    {
      caption: 'The `ROWS` line says which rows to add for each row: from the **first row** (`UNBOUNDED PRECEDING`) to **this row** (`CURRENT ROW`). For the first order that is only itself: 100.',
      duration: 11000,
    },
    { caption: 'Move down one row. The set of rows being added, called the **frame**, now holds two rows: 100 + 20 = **120**.' },
    {
      caption: 'Third row: the frame grows again. 120 + 30 = **150**.',
      checkpoint: {
        prompt: 'The third order is 30. What is its running total?',
        options: ['30', '50', '150'],
        answer: 2,
        explanation: 'The frame always starts at the first row, so it adds 100 + 20 + 30.',
      },
    },
    { caption: 'The last two rows work the same way: 150 + 50 = 200, then 200 + 40 = **240**.', duration: 7000 },
    { caption: 'That is the result. `GROUP BY` would squash rows together; `SUM(…) OVER (…)` keeps **every row** and adds a column beside it.' },
    {
      caption: 'Want one total per store? Add `PARTITION BY store`. The rows are split by store, and the sum **starts again** for each one.',
      duration: 9000,
    },
  ],
  Scene,
});
