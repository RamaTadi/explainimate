'use client';
import { Box, CodeBlock, Highlight, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: accent = the window and its current row, info = product A, success = product B, danger = leaves the window, warning = window not full yet.
const QUERY = `SELECT product, sale_date, revenue,
  ROUND(AVG(revenue) OVER (
    PARTITION BY product
    ORDER BY sale_date
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ), 1) AS avg_7d
FROM daily_sales
ORDER BY product, sale_date;`;

const A = [20, 30, 10, 40, 30, 20, 60, 90, 100];
const A_AVG = ['20.0', '25.0', '20.0', '25.0', '26.0', '25.0', '30.0', '40.0', '50.0'];
const B = [70, 50];
const B_AVG = ['70.0', '60.0'];

const X0 = 215;
const GAP = 88;
const cx = (i: number) => X0 + i * GAP;
const A_Y = 465;
const A_AVG_Y = 520;
const B_Y = 615;
const B_AVG_Y = 670;
const MATH_X = 660;
const MATH_Y = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Current row of product A, and the first row inside its window. */
  const cur = c.pick({ 0: -1, 2: 6, 3: 7, 4: 8, 5: 2, 6: -1 });
  const first = Math.max(0, cur - 6);
  const size = cur - first + 1;
  const math = c.pick<string>({
    0: '',
    2: '20+30+10+40+30+20+60 = 210\n210 / 7 days = 30.0',
    3: '210 - 20 + 90 = 280\n280 / 7 days = 40.0',
    4: '280 - 30 + 100 = 350\n350 / 7 days = 50.0',
    5: '20 + 30 + 10 = 60\n60 / 3 days = 20.0',
    6: '(70 + 50) / 2 days = 60.0',
  });
  const avgShown = (i: number) => (i === 6 ? c.at(2) : i === 7 ? c.at(3) : i === 8 ? c.at(4) : c.at(5));
  const cellTone = (i: number): Tone => {
    if (i === cur) return 'accent';
    if (c.during(3, 4) && i === first - 1) return 'danger';
    return 'info';
  };

  return (
    <>
      <SceneTitle>7-day moving average</SceneTitle>
      <CodeBlock x={40} y={90} w={740} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [2, 5], 3: [5], 6: [3], 7: [6, 8] })} />

      <Label x={30} y={413} anchor="start" size="xs" mono tone="faint">sale_date</Label>
      <Label x={30} y={A_Y} anchor="start" size="sm" weight={650} tone="info">Product A</Label>
      <Label x={30} y={A_AVG_Y} anchor="start" size="sm" mono tone="muted" show={c.at(2)}>avg_7d</Label>
      <Label x={30} y={B_Y} anchor="start" size="sm" weight={650} tone="success">Product B</Label>
      <Label x={30} y={B_AVG_Y} anchor="start" size="sm" mono tone="muted" show={c.at(6)}>avg_7d</Label>

      <Highlight x={(cx(first) + cx(Math.max(cur, 0))) / 2} y={A_Y} w={size * GAP} h={66} show={c.during(2, 5)} />
      {A.map((v, i) => (
        <Label key={`d${i}`} x={cx(i)} y={413} size="xs" mono tone={i === cur ? 'accent' : 'faint'}>
          {`Mar ${i + 1}`}
        </Label>
      ))}
      {A.map((v, i) => (
        <Box key={`a${i}`} x={cx(i)} y={A_Y} w={72} h={46} label={String(v)} mono labelSize="sm" tone={cellTone(i)} opacity={s === 6 || (c.during(2, 5) && (i < first || i > cur) && cellTone(i) !== 'danger') ? 0.35 : 1} />
      ))}
      {A.map((_, i) => {
        const fresh = i === cur || (s === 5 && i < 6);
        return (
          <Label key={`v${i}`} x={cx(i)} y={A_AVG_Y} size="sm" mono weight={650} tone={i === cur ? 'accent' : s === 5 && i < 6 ? 'warning' : 'ink'} show={avgShown(i)} delay={fresh && c.during(2, 5) ? (s === 5 && i !== 2 ? 2.5 : 2.1) : 0} opacity={s === 6 ? 0.35 : 1}>
            {A_AVG[i]!}
          </Label>
        );
      })}

      <Highlight x={(cx(0) + cx(1)) / 2} y={B_Y} w={2 * GAP} h={66} show={s === 6} />
      {B.map((v, i) => (
        <Box key={`b${i}`} x={cx(i)} y={B_Y} w={72} h={46} label={String(v)} mono labelSize="sm" tone={s === 6 && i === 1 ? 'accent' : 'success'} opacity={c.during(2, 5) ? 0.35 : 1} />
      ))}
      {B_AVG.map((v, i) => (
        <Label key={`w${i}`} x={cx(i)} y={B_AVG_Y} size="sm" mono weight={650} tone={s === 6 && i === 1 ? 'accent' : 'ink'} show={c.at(6)} delay={s === 6 ? (i === 1 ? 2.1 : 0.4) : 0}>
          {v}
        </Label>
      ))}

      <Label key={`m${s}`} x={MATH_X} y={MATH_Y} size="sm" mono weight={600} show={c.during(2, 6)} delay={0.7}>
        {math}
      </Label>
      {c.during(2, 5) && <Travel key={s} path={[[MATH_X + 130, MATH_Y - 15], [cx(cur), A_AVG_Y]]} label={A_AVG[cur]!} tone="accent" delay={1.4} duration={0.7} absorb />}
      {s === 6 && <Travel path={[[MATH_X - 60, MATH_Y], [cx(1), B_AVG_Y]]} label="60.0" tone="accent" delay={1.4} duration={0.7} absorb />}

      <Label x={MATH_X} y={MATH_Y} size="sm" tone="muted" wrap={520} show={s === 0}>
        Each box is one row: the revenue of one product on one day
      </Label>
      <Label x={MATH_X} y={MATH_Y} size="sm" tone="muted" wrap={520} show={s === 1} delay={0.4}>
        Two separate lines of days, each in date order
      </Label>
      <Label x={MATH_X} y={715} size="sm" weight={650} tone="warning" show={s === 5} delay={2.6}>
        Mar 1 to 6: fewer than 7 days so far
      </Label>
      <Label x={MATH_X} y={MATH_Y} size="sm" tone="muted" wrap={520} show={s === 7} delay={0.3}>
        11 rows in, 11 rows out, each with its own average
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute a 7-day moving average of revenue per product',
  steps: [
    { caption: 'Daily revenue jumps up and down. A **7-day moving average** smooths it: for each day, average that day and the six days before it.' },
    { caption: '`PARTITION BY product` keeps the products apart. `ORDER BY sale_date` puts the days of each product in order.' },
    { caption: 'The `ROWS` line sets the **window**, the rows to average: 6 before the current row, plus the current row. For Mar 7 that is exactly seven days, and the average is **30**.', duration: 11000 },
    {
      caption: 'Move to Mar 8 and the window slides with it. The 20 of Mar 1 leaves, the 90 of Mar 8 enters, and the average becomes **40**.',
      duration: 9500,
      checkpoint: {
        prompt: 'The window moves from Mar 7 to Mar 8. Which row leaves it?',
        options: ['Mar 1', 'Mar 7', 'None, the window grows'],
        answer: 0,
        explanation: 'The window always holds the current row and the 6 rows before it. For Mar 8 that is Mar 2 to Mar 8.',
      },
    },
    { caption: 'Mar 9 works the same way: 30 leaves, 100 enters, and the average is **50**.' },
    { caption: 'The trap is at the start. Mar 3 has only two earlier days, so its "7-day" average uses **three days**. Ask if the first six rows should be shown or hidden.', duration: 11000 },
    { caption: 'Product B is another partition, so its window starts fresh. It never reaches back into the rows of product A.' },
    { caption: 'Every row keeps its revenue and gains an average. Say it as: *average over the current row and the six before it, partitioned by product, ordered by date*.', duration: 9500 },
  ],
  Scene,
});
