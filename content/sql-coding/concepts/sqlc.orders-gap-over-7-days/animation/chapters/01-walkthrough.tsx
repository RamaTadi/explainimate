'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the date being looked up, success = kept, danger = dropped / wrong, muted = no previous order.
const QUERY = `SELECT id, customer, order_date, gap
FROM (
  SELECT id, customer, order_date,
    order_date - LAG(order_date) OVER (
      PARTITION BY customer ORDER BY order_date) AS gap
  FROM orders
) AS t
WHERE gap > 7
ORDER BY id;`;

type Order = readonly [id: number, customer: string, date: string, prev: string, gap: string];
const SORTED: Order[] = [
  [1, 'Asha', '2026-01-03', 'NULL', 'NULL'],
  [3, 'Asha', '2026-01-08', '2026-01-03', '5'],
  [5, 'Asha', '2026-01-20', '2026-01-08', '12'],
  [2, 'Ben', '2026-01-04', 'NULL', 'NULL'],
  [4, 'Ben', '2026-01-11', '2026-01-04', '7'],
  [6, 'Ben', '2026-01-25', '2026-01-11', '14'],
  [7, 'Cara', '2026-01-28', 'NULL', 'NULL'],
];
const STORED = [...SORTED].sort((a, b) => a[0] - b[0]);
/** Gap when PARTITION BY is forgotten: each order is compared with whoever ordered before it. */
const NO_PARTITION = ['NULL', '1', '4', '3', '9', '5', '3'];

const TX = 40;
const TY = 412;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const COL = [55, 115, 175, 175, 80];
const DATE_X = TX + 170;
const PREV_X = TX + 345;
const GAP_X = TX + 520;
/** Each date drops one row down, into the "previous" cell of the next order. */
const DROPS: Record<number, Point[]> = Object.fromEntries([1, 2, 4, 5].map((i) => [i, [[DATE_X + 85, rowY(i - 1)], [PREV_X + 85, rowY(i)]] as Point[]]));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plain = s === 0 || s === 7;
  const rows = plain ? STORED : s === 8 ? SORTED.filter((r) => r[0] >= 5 && r[0] <= 6) : SORTED;
  const moving = s === 3 ? [1, 2] : s === 4 ? [4, 5] : [];

  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 1) tint[i] = r[1] === 'Asha' ? 'info' : r[1] === 'Ben' ? 'warning' : 'accent';
    if (s === 6) tint[i] = r[0] === 5 || r[0] === 6 ? 'success' : 'danger';
    if (s === 7 && r[0] === 5) tint[i] = 'success';
    if (s === 7 && r[0] === 6) tint[i] = 'danger';
    if (s === 8) tint[i] = 'success';
  });
  const prevShown = (i: number) => (SORTED[i]![3] === 'NULL' ? c.during(2, 6) : c.during(i <= 2 ? 3 : 4, 6));
  const note = c.pick<string>({
    0: 'Goal: orders that came more than 7 days after the same customer’s previous order',
    1: 'One group per customer, oldest order first',
    2: 'First order: nothing before it, so LAG gives NULL',
    3: 'Asha: each date is handed to the next order',
    4: 'Ben: the same, inside Ben’s own group',
    5: 'Subtracting two dates gives a number of days',
    6: 'Kept: 12 and 14.\n7 is not more than 7.\nNULL > 7 is not true.',
    7: 'No PARTITION BY: order 6 is compared with Asha’s order 5. Its gap looks like 5, so it is missed.',
    8: 'Asha waited 12 days, Ben waited 14',
  });

  return (
    <>
      <SceneTitle>Orders after a gap of more than 7 days</SceneTitle>
      <CodeBlock x={40} y={86} w={860} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5], 2: [4, 5], 5: [4], 6: [8], 7: [5], 8: [1, 9] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Table
        label={s === 0 ? 'orders' : s === 7 ? 'without PARTITION BY' : s === 8 ? 'result' : 'orders, grouped by customer'}
        columns={s === 0 ? ['id', 'customer', 'order_date'] : s >= 7 ? ['id', 'customer', 'order_date', 'gap'] : ['id', 'customer', 'order_date', 'LAG', 'gap']}
        rows={rows.map((r) => (s === 0 ? [r[0], r[1], r[2]] : s === 8 ? [r[0], r[1], r[2], r[4]] : s === 7 ? [r[0], r[1], r[2], ''] : [r[0], r[1], r[2], '', '']))}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s === 0 ? COL.slice(0, 3) : s >= 7 ? [55, 115, 175, 80] : COL}
        highlightRows={tint}
      />
      {SORTED.map((r, i) => (
        <Label key={`p${r[0]}`} x={PREV_X + 14} y={rowY(i)} anchor="start" size="sm" mono tone={r[3] === 'NULL' ? 'muted' : 'accent'} show={prevShown(i)} delay={moving.includes(i) ? 1.35 + (moving.indexOf(i) * 1.1) : 0.2}>
          {r[3]}
        </Label>
      ))}
      {SORTED.map((r, i) => (
        <Label key={`g${r[0]}`} x={GAP_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={r[4] === 'NULL' ? 'muted' : 'ink'} show={c.during(5, 6)} delay={s === 5 ? 0.3 + i * 0.25 : 0}>
          {r[4]}
        </Label>
      ))}
      {STORED.map((r, i) => (
        <Label key={`n${r[0]}`} x={TX + 345 + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={r[0] === 6 ? 'danger' : 'ink'} show={s === 7} delay={0.5}>
          {NO_PARTITION[i]!}
        </Label>
      ))}
      {moving.map((i, k) => (
        <Travel key={i} path={DROPS[i]!} label={SORTED[i]![3]} tone="accent" delay={0.3 + k * 1.1} duration={1} absorb />
      ))}

      <Label key={s} x={665} y={rowY(3)} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : s === 6 || s === 8 ? 'success' : 'accent'} wrap={310} delay={s === 7 ? 0.7 : 0.2}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Find orders placed more than 7 days after the customer's previous order",
  steps: [
    { caption: 'Seven orders from three customers. Which ones came **more than 7 days** after the same customer’s previous order?' },
    { caption: '`PARTITION BY customer` puts each customer’s orders in their own group. `ORDER BY order_date` lines them up, oldest first.' },
    { caption: '`LAG(order_date)` reads the date from **one row above**, inside the group. A first order has no row above, so it gets **NULL**, which means "no value".' },
    { caption: 'Asha’s first date moves down to the second order, and the second date moves down to the third.' },
    { caption: 'Ben’s group works the same way. `LAG` never reaches across into another customer’s group.' },
    { caption: 'Now subtract: this order’s date minus the previous one. In PostgreSQL the answer is a whole **number of days**.' },
    {
      caption: 'The outer query keeps `gap > 7`. Orders 5 and 6 stay. Ben’s gap of exactly 7 is out, and so are the first orders, because a test on NULL is never true.',
      duration: 10000,
      checkpoint: {
        prompt: 'Ben’s order 4 came exactly 7 days after order 2. Does `gap > 7` keep it?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: '"More than 7" leaves out 7 itself. If the question says "7 days or more", use >= 7.',
      },
    },
    { caption: 'The common mistake is to forget `PARTITION BY`. Then every order is compared with **anybody’s** last order, and Ben’s 14-day gap disappears.', duration: 9500 },
    { caption: 'The result: orders 5 and 6. Say it as: *lag the date inside each customer, subtract, then filter outside*.' },
  ],
  Scene,
});
