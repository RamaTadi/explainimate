'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: success = first order, warning = last order, danger = the wrong shortcut (MIN / MAX of the amount).
const PART1 = `WITH numbered AS (
  SELECT customer, amount,
    ROW_NUMBER() OVER (PARTITION BY customer
      ORDER BY day, id) AS from_start,
    ROW_NUMBER() OVER (PARTITION BY customer
      ORDER BY day DESC, id DESC) AS from_end
  FROM orders
)`;
const PART2 = `SELECT customer,
  MAX(CASE WHEN from_start = 1
    THEN amount END) AS first_amount,
  MAX(CASE WHEN from_end = 1
    THEN amount END) AS last_amount
FROM numbered
GROUP BY customer
ORDER BY customer;`;

type Order = readonly [id: number, customer: string, day: string, amount: number];
const STORED: Order[] = [
  [1, 'Ana', '2026-01-03', 50],
  [2, 'Ben', '2026-01-05', 80],
  [3, 'Ana', '2026-01-09', 20],
  [4, 'Ana', '2026-01-20', 35],
  [5, 'Ben', '2026-02-01', 60],
  [6, 'Cara', '2026-02-04', 45],
];
const SORTED: Order[] = [0, 2, 3, 1, 4, 5].map((i) => STORED[i]!);
const UP = [1, 2, 3, 1, 2, 1] as const;
const DOWN = [3, 2, 1, 2, 1, 1] as const;
const CUST = [0, 0, 0, 1, 1, 2] as const;
const RESULT = [
  ['Ana', 50, 35],
  ['Ben', 80, 60],
  ['Cara', 45, 45],
] as const;

const TY = 390;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 30;
const W1 = [50, 115, 165, 95, 145, 120];
const UP_X = X + 425 + 14;
const DOWN_X = X + 570 + 14;
const W2 = [115, 95, 145, 120];
const UP2_X = X + 210 + 14;
const DOWN2_X = X + 355 + 14;
const RX = 540;
const RW = [115, 160, 150];
const FIRST_X = RX + 115 + 14;
const LAST_X = RX + 275 + 14;
const FIRST_ROWS = SORTED.map((_, i) => i).filter((i) => UP[i] === 1);
const LAST_ROWS = SORTED.map((_, i) => i).filter((i) => DOWN[i] === 1);
const FIRST_PATHS: Point[][] = FIRST_ROWS.map((i) => [[X + 145, rowY(i)], [FIRST_X + 14, rowY(CUST[i]!)]]);
const LAST_PATHS: Point[][] = LAST_ROWS.map((i) => [[X + 145, rowY(i)], [LAST_X + 14, rowY(CUST[i]!)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part2 = c.at(4);
  const trap = s === 6;
  const rows = c.at(1) ? SORTED : STORED;
  const tint: Record<number, Tone> = {};
  if (s === 1) CUST.forEach((k, i) => (tint[i] = (['info', 'accent', 'info'] as const)[k]!));
  if (s === 2 || s === 4) FIRST_ROWS.forEach((i) => (tint[i] = 'success'));
  if (s === 3 || s === 5) LAST_ROWS.forEach((i) => (tint[i] = 'warning'));
  if (trap) tint[1] = 'danger';
  const cols1 = ['id', 'customer', 'day', 'amount', ...(c.at(2) ? ['from_start'] : []), ...(c.at(3) ? ['from_end'] : [])];
  const pad = cols1.length - 4;

  return (
    <>
      <SceneTitle>First and last order of each customer</SceneTitle>
      <CodeBlock x={30} y={88} w={730} lineH={30} lang="sql" code={PART1} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [3, 4], 3: [5, 6] })} show={!part2} />
      <CodeBlock x={30} y={86} w={600} lineH={29} lang="sql" code={PART2} focus highlight={c.pick<number[]>({ 0: [], 4: [2, 3, 7], 5: [4, 5, 7], 6: [], 7: [] })} show={part2} />

      <Table label={c.at(2) ? 'orders, numbered' : 'orders'} columns={cols1} rows={rows.map((r) => [...r, ...Array.from({ length: pad }, () => '')])} rowKeys={rows.map((r) => r[0])} x={X} y={TY} rowH={RH} colW={W1} highlightRows={tint} show={!part2} />
      <Table label="numbered" columns={['customer', 'amount', 'from_start', 'from_end']} rows={SORTED.map((r) => [r[1], r[3], '', ''])} x={X} y={TY} rowH={RH} colW={W2} highlightRows={tint} dimRows={trap ? [3, 4, 5] : []} show={part2} />
      {SORTED.map((r, i) => (
        <g key={`${r[0]}${part2}`}>
          <Label x={part2 ? UP2_X : UP_X} y={rowY(i)} anchor="start" size="sm" mono weight={UP[i] === 1 ? 750 : 500} tone={UP[i] === 1 ? 'success' : 'faint'} show={c.at(2)} delay={s === 2 ? 0.4 + UP[i]! * 0.4 : 0}>
            {String(UP[i])}
          </Label>
          <Label x={part2 ? DOWN2_X : DOWN_X} y={rowY(i)} anchor="start" size="sm" mono weight={DOWN[i] === 1 ? 750 : 500} tone={DOWN[i] === 1 ? 'warning' : 'faint'} show={c.at(3)} delay={s === 3 ? 0.4 + DOWN[i]! * 0.4 : 0}>
            {String(DOWN[i])}
          </Label>
        </g>
      ))}

      <Label x={510} y={540} anchor="start" weight={650} tone="accent" wrap={450} show={s === 0}>
        Goal: one row per customer, first and last amount
      </Label>
      <Label x={510} y={540} anchor="start" size="sm" weight={650} tone="accent" wrap={450} show={s === 1} delay={0.6}>
        Ana: 3 orders, Ben: 2, Cara: 1
      </Label>

      <Table label={s === 7 ? 'result' : 'one row per customer'} columns={['customer', 'first_amount', 'last_amount']} rows={RESULT.map((r) => [r[0], '', ''])} x={RX} y={TY} rowH={RH} colW={RW} show={part2} dimRows={trap ? [1, 2] : []} />
      {RESULT.map((r, i) => (
        <g key={r[0]}>
          <Label x={FIRST_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={trap && i > 0 ? 'faint' : 'success'} show={c.at(4)} delay={s === 4 ? 1.6 : 0}>
            {String(r[1])}
          </Label>
          <Label x={LAST_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={trap && i > 0 ? 'faint' : 'warning'} show={c.at(5)} delay={s === 5 ? 1.6 : 0}>
            {String(r[2])}
          </Label>
        </g>
      ))}
      {s === 4 && FIRST_ROWS.map((i, k) => <Travel key={i} path={FIRST_PATHS[k]!} label={String(SORTED[i]![3])} tone="success" delay={0.4} duration={1.1} absorb />)}
      {s === 5 && LAST_ROWS.map((i, k) => <Travel key={i} path={LAST_PATHS[k]!} label={String(SORTED[i]![3])} tone="warning" delay={0.4} duration={1.1} absorb />)}

      <Label x={RX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="muted" wrap={430} show={s === 4} delay={1.8}>
        Other rows give NULL, and MAX ignores NULL
      </Label>
      <Label x={RX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="muted" wrap={430} show={s === 5} delay={1.8}>
        Cara's only order is both first and last
      </Label>
      <Label x={RX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="danger" wrap={430} show={trap} delay={0.5}>
        MIN(amount) is 20, Ana's middle order: neither the first nor the last
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'First and last order amount of each customer',
  steps: [
    { caption: 'Six orders from three customers. For each customer we want the amount of the **first** order and of the **latest** one, in a single row.' },
    { caption: '`PARTITION BY customer` handles each customer separately, and `ORDER BY day` puts their orders in time order.' },
    { caption: '`ROW_NUMBER` counts from the oldest order. Now every customer\'s first order has `from_start` = 1.' },
    { caption: 'Count again, this time with the dates in `DESC` order, newest first. Now every customer\'s last order has `from_end` = 1.' },
    { caption: 'Next, fold each customer into one row. `CASE` lets only the amount with `from_start` = 1 through. `MAX` then has a single value to return.', duration: 9500 },
    { caption: 'The same trick with `from_end` = 1 gives the last amount. Cara has one order, so it fills both columns.' },
    {
      caption: 'Why not just `MIN(amount)` and `MAX(amount)`? They look at the **size** of the amount, not the date. Ana\'s smallest order, 20, was in the middle.',
      duration: 9500,
      checkpoint: {
        prompt: 'Ana ordered 50, then 20, then 35. What does `MIN(amount)` return?',
        options: ['50, the first', '35, the last', '20, the smallest'],
        answer: 2,
        explanation: 'MIN compares the amounts. It knows nothing about the dates.',
      },
    },
    { caption: 'One row per customer. Say it as: *number the orders from both ends, then pick the two number-1 amounts with MAX and CASE*.', duration: 8000 },
  ],
  Scene,
});
