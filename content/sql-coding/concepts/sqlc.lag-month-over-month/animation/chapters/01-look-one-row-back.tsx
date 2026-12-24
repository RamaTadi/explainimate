'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = revenue of a month, warning = the previous row's revenue (LAG), success = rise, danger = fall or wrong comparison.
const QUERY = `WITH monthly AS (
  SELECT DATE_TRUNC('month', order_date)::date AS month,
    SUM(amount) AS revenue
  FROM orders GROUP BY 1
)
SELECT month, revenue,
  revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;`;

const ORDERS = [
  ['2025-01-05', 100],
  ['2025-01-20', 200],
  ['2025-02-03', 150],
  ['2025-02-14', 300],
  ['2025-03-09', 360],
  ['2025-04-02', 400],
  ['2025-04-18', 140],
] as const;
const MONTH_OF = [0, 0, 1, 1, 2, 3, 3] as const;
const MONTHS = [
  ['2025-01-01', 300, null],
  ['2025-02-01', 450, 150],
  ['2025-03-01', 360, -90],
  ['2025-04-01', 540, 180],
] as const;
const signed = (n: number) => String(n);

const TY = 400;
const OH = 41;
const orderY = (i: number) => TY + OH * (i + 1) + OH / 2;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const MX = 400;
const MW = [170, 115, 130, 115];
const REV_X = MX + 184;
const PREV_X = MX + 299;
const CHG_X = MX + 429;
const SUMS: Point[][] = ORDERS.map((_, i) => [[40 + 165 + 36, orderY(i)], [REV_X + 20, rowY(MONTH_OF[i]!)]]);
const LAGS: Point[][] = [0, 1, 2].map((i) => [[REV_X + 20, rowY(i)], [PREV_X + 22, rowY(i + 1)]]);
const SKIP: Point[] = [[REV_X + 20, rowY(1)], [PREV_X + 22, rowY(2)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const months = trap ? [MONTHS[0], MONTHS[1], MONTHS[3]] : [...MONTHS];
  const BAND: Tone[] = ['info', 'success', 'warning', 'accent'];

  const orderTint: Record<number, Tone> = {};
  if (c.during(1, 2)) MONTH_OF.forEach((m, i) => (orderTint[i] = BAND[m]!));
  const tint: Record<number, Tone> = {};
  if (s === 2) MONTHS.forEach((_, i) => (tint[i] = BAND[i]!));
  if (s === 3) tint[0] = 'warning';
  if (trap) tint[2] = 'danger';

  return (
    <>
      <SceneTitle>Change from the previous month</SceneTitle>
      <CodeBlock x={40} y={84} w={880} lineH={27} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 4], 2: [3], 3: [7], 7: [] })} />

      <Table label="orders" columns={['order_date', 'amount']} rows={ORDERS} x={40} y={TY} rowH={OH} colW={[165, 95]} highlightRows={orderTint} dimRows={trap ? [4] : []} />
      <Label x={400} y={500} anchor="start" weight={650} tone="accent" wrap={540} show={s === 0}>
        Goal: revenue per month, and how much it rose or fell
      </Label>
      <Label x={400} y={500} anchor="start" weight={650} tone="accent" wrap={540} show={s === 1} delay={0.5}>
        Four months, so four groups
      </Label>

      <Table
        label={s === 2 ? 'monthly' : s === 7 ? 'result' : trap ? 'if March had no orders' : 'monthly, with the row before'}
        columns={s === 2 ? ['month', 'revenue'] : s === 7 ? ['month', 'revenue', 'change'] : ['month', 'revenue', 'LAG', 'change']}
        rows={months.map((m) => (s === 2 ? [m[0], ''] : s === 7 ? [m[0], '', ''] : [m[0], '', '', '']))}
        rowKeys={months.map((m) => m[0])}
        x={MX}
        y={TY}
        rowH={RH}
        colW={MW}
        highlightRows={tint}
        show={c.at(2)}
      />
      {months.map((m, i) => (
        <g key={m[0]}>
          <Label x={REV_X} y={rowY(i)} anchor="start" size="sm" mono weight={600} show={c.at(2)} delay={s === 2 ? 1.4 + i * 0.5 : 0}>
            {String(m[1])}
          </Label>
          <Label key={trap ? 'trap' : 'lag'} x={PREV_X} y={rowY(i)} anchor="start" size="sm" mono tone={i === 0 ? 'faint' : 'warning'} show={s < 7 && (i === 0 ? c.at(3) : c.at(4))} delay={s === 3 ? 0.6 : s === 4 ? 1.2 + (i - 1) * 0.5 : trap && i === 2 ? 1.6 : 0}>
            {i === 0 ? 'NULL' : String(months[i - 1]![1])}
          </Label>
          <Label
            key={trap ? 'trap-c' : 'chg'}
            x={s === 7 ? PREV_X : CHG_X}
            y={rowY(i)}
            anchor="start"
            size="sm"
            mono
            weight={700}
            tone={i === 0 ? 'faint' : trap && i === 2 ? 'danger' : m[1] > months[i - 1]![1] ? 'success' : 'danger'}
            show={c.at(5)}
            delay={s === 5 ? 0.4 + i * 0.6 : trap && i === 2 ? 2.2 : 0}
          >
            {i === 0 ? 'NULL' : signed(m[1] - months[i - 1]![1])}
          </Label>
        </g>
      ))}
      {s === 2 && ORDERS.map((o, i) => <Travel key={o[0]} path={SUMS[i]!} label={String(o[1])} tone={BAND[MONTH_OF[i]!]!} delay={0.3 + MONTH_OF[i]! * 0.5} duration={1} absorb />)}
      {s === 4 && LAGS.map((p, i) => <Travel key={i} path={p} label={String(MONTHS[i]![1])} tone="warning" delay={0.3 + i * 0.5} duration={0.8} absorb />)}
      {trap && <Travel path={SKIP} label="450" tone="warning" delay={0.7} duration={0.8} absorb />}

      <Label x={MX} y={690} anchor="start" size="sm" weight={650} tone="warning" wrap={560} show={s === 3} delay={0.8}>
        No row before January
      </Label>
      <Label x={MX} y={690} anchor="start" size="sm" weight={650} tone="warning" wrap={560} show={s === 4} delay={2.4}>
        Each month now sees the row above
      </Label>
      <Label x={MX} y={690} anchor="start" size="sm" weight={650} tone="muted" wrap={560} show={s === 5} delay={0.4}>
        change = revenue - LAG
      </Label>
      <Label x={MX} y={665} anchor="start" size="sm" weight={650} tone="danger" wrap={560} show={trap} delay={2.6}>
        April is compared with February: two months, not one
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Show monthly revenue and the change from the previous month',
  steps: [
    { caption: 'Seven orders over four months. We want the revenue of each month and the **change** compared with the month before.' },
    { caption: 'First, make one group per month. `DATE_TRUNC(\'month\', …)` turns every date into the first day of its month, so dates in the same month become equal.' },
    { caption: '`SUM(amount)` adds up each group. Now there is **one row per month**: 300, 450, 360 and 540.' },
    { caption: '`LAG(revenue)` reads the revenue from the **row before**, in month order. January has no row before it, so it gets NULL.' },
    {
      caption: 'For the other months the value slides down one row: February sees 300, March sees 450, April sees 360.',
      checkpoint: {
        prompt: 'Which value does `LAG(revenue)` return for March?',
        options: ['360', '450', '540'],
        answer: 1,
        explanation: 'LAG looks one row back. The row before March is February, with 450.',
      },
    },
    { caption: 'Subtract the two. February rose by 150, March fell by 90, April rose by 180. January\'s change is NULL, because there is nothing to compare with.', duration: 9500 },
    { caption: 'Careful: `LAG` means the previous **row**, not the previous month. If March had no orders it would have no row, and April would be compared with February.', duration: 11000 },
    { caption: 'The final result. Say it as: *sum by month first, then subtract LAG(revenue) ordered by month*.', duration: 7500 },
  ],
  Scene,
});
