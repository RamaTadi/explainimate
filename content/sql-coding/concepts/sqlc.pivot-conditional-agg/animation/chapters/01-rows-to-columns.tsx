'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = Mug, accent = Tea, warning = a 0 from ELSE, danger = the trap.
const query = (group: string) => `SELECT ${group},
  SUM(CASE WHEN qtr = 'Q1' THEN amount ELSE 0 END) AS q1,
  SUM(CASE WHEN qtr = 'Q2' THEN amount ELSE 0 END) AS q2,
  SUM(CASE WHEN qtr = 'Q3' THEN amount ELSE 0 END) AS q3
FROM sales
GROUP BY ${group}
ORDER BY ${group};`;

const SALES = [
  ['Tea', 'Q1', 10],
  ['Mug', 'Q1', 30],
  ['Tea', 'Q2', 20],
  ['Tea', 'Q1', 5],
  ['Mug', 'Q3', 40],
  ['Tea', 'Q3', 25],
] as const;
const PRODUCTS = ['Mug', 'Tea'] as const;
/** [product row][quarter]. */
const TOTALS = [
  [30, 0, 40],
  [15, 20, 25],
] as const;
/** What GROUP BY product, qtr really returns. */
const SPLIT = [
  ['Mug', 'Q1', 30, 0, 0],
  ['Mug', 'Q3', 0, 0, 40],
  ['Tea', 'Q1', 15, 0, 0],
  ['Tea', 'Q2', 0, 20, 0],
  ['Tea', 'Q3', 0, 0, 25],
] as const;
const toneOf = (p: string): Tone => (p === 'Tea' ? 'accent' : 'info');

const TX = 40;
const TY = 405;
const RH = 45;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 520;
const PH = 56;
const pivotY = (r: number) => TY + PH * (r + 1) + PH / 2;
const colX = (q: number) => PX + 100 + q * 100 + 14;
const CASE_Y = 660;
const toPivot = (sale: number): Point[] => {
  const [p, q] = SALES[sale]!;
  return [[TX + 225, rowY(sale)], [colX(Number(q[1]) - 1) + 14, pivotY(PRODUCTS.indexOf(p))]];
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Quarter being summed on this step (0-based), or -1. */
  const q = c.during(3, 5) ? s - 3 : -1;
  const rowsNow = SALES.map((_, i) => i).filter((i) => Number(SALES[i]![1][1]) - 1 === q);

  const tint: Record<number, Tone> = {};
  if (s === 1) tint[0] = 'accent';
  if (s === 2) SALES.forEach((r, i) => (tint[i] = toneOf(r[0])));
  rowsNow.forEach((i) => (tint[i] = toneOf(SALES[i]![0])));

  return (
    <>
      <SceneTitle>Quarters from rows to columns</SceneTitle>
      <CodeBlock x={40} y={90} w={900} lineH={34} lang="sql" code={query(s === 6 ? 'product, qtr' : 'product')} focus highlightTone={s === 6 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [6], 3: [2], 4: [3], 5: [4], 6: [6], 7: [1, 7] })} />

      <Table label="sales" columns={['product', 'qtr', 'amount']} rows={SALES.map((r) => [...r])} x={TX} y={TY} rowH={RH} colW={[110, 80, 100]} highlightRows={tint} />

      <Table label={s === 7 ? 'result' : s === 0 ? 'wanted shape' : 'one row per product'} columns={['product', 'q1', 'q2', 'q3']} rows={PRODUCTS.map((p) => [p, '', '', ''])} x={PX} y={TY} rowH={PH} colW={[100, 100, 100, 100]} highlightRows={c.during(2, 5) ? { 0: 'info', 1: 'accent' } : {}} show={s !== 6 && s !== 1} />
      {TOTALS.map((row, r) =>
        row.map((v, k) => (
          <Label key={`${r}-${k}`} x={colX(k)} y={pivotY(r)} anchor="start" size="sm" mono weight={650} tone={v === 0 && s === 4 ? 'warning' : 'ink'} show={(c.at(3 + k) && s < 6) || s === 7} delay={s === 3 + k ? (v === 0 ? 0.5 : 1.8) : 0}>
            {String(v)}
          </Label>
        )),
      )}
      {rowsNow.map((i, n) => (
        <Travel key={`${s}-${i}`} path={toPivot(i)} label={String(SALES[i]![2])} tone={toneOf(SALES[i]![0])} delay={0.4 + n * 0.25} duration={0.9} absorb />
      ))}

      <Label x={PX} y={435} anchor="start" size="sm" weight={600} tone="accent" show={s === 1} delay={0.3}>
        Row 1 is Tea, Q1, 10:
      </Label>
      {[10, 0, 0].map((v, k) => (
        <Box key={k} x={PX + 60 + k * 140} y={530} w={110} h={64} label={String(v)} mono tag={`Q${k + 1}?`} tone={v ? 'accent' : 'muted'} show={s === 1} delay={0.7 + k * 0.4} />
      ))}
      <Label x={PX} y={620} anchor="start" size="sm" tone="muted" wrap={440} show={s === 1} delay={2}>
        Its quarter is Q1, so only the q1 column gets the amount
      </Label>

      <Label key={`n${s}`} x={PX} y={CASE_Y} anchor="start" size="sm" mono={c.during(3, 5)} weight={600} tone={s === 4 ? 'warning' : 'muted'} wrap={440} show={s === 0 || c.during(2, 5) || s === 7} delay={c.during(3, 5) ? 1.8 : 0.3}>
        {c.pick<string>({ 0: 'Goal: one row per product, one column per quarter', 2: 'Three empty totals to fill for each product', 3: 'Tea: 10 + 5 = 15', 4: 'Mug: 0 + 0 = 0', 5: 'Mug: 40, Tea: 25', 6: '', 7: 'Easy to compare quarters side by side' })}
      </Label>

      <Table label="grouped by product, qtr" columns={['product', 'qtr', 'q1', 'q2', 'q3']} rows={SPLIT.map((r) => [...r])} x={PX} y={TY} rowH={RH} colW={[110, 80, 80, 80, 80]} highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger', 4: 'danger' }} show={s === 6} delay={0.4} />
      <Label x={PX} y={710} anchor="start" size="sm" weight={650} tone="danger" show={s === 6} delay={1}>
        5 rows full of zeros, not 2 rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Turn quarter rows into columns with CASE and SUM',
  steps: [
    { caption: 'Each sale is a row, and the quarter is a value in that row. The report needs one row per product with a **column for each quarter**. This turn is called a **pivot**.' },
    { caption: 'Each `CASE` asks one question about a row: is this my quarter? If yes, it gives the amount. If not, it gives 0.', duration: 9000 },
    { caption: '`GROUP BY product` makes one output row per product: Mug and Tea.' },
    { caption: 'The first `SUM` adds only the Q1 amounts, because every other row counts as 0. Tea has two Q1 sales: 10 + 5 = **15**.' },
    {
      caption: 'The second `SUM` does the same for Q2. Tea gets 20. Mug sold nothing in Q2, so it shows **0**.',
      checkpoint: {
        prompt: 'Mug has no Q2 rows at all. What does the q2 column show for Mug?',
        options: ['0', 'Nothing, the Mug row is dropped'],
        answer: 0,
        explanation: 'Mug has rows for Q1 and Q3. For the Q2 question, each of them gives the ELSE value, 0, and 0 + 0 = 0.',
      },
    },
    { caption: 'The third `SUM` fills Q3. Each quarter needs its own line in the query.' },
    { caption: 'The trap is adding `qtr` to `GROUP BY`. Then every product and quarter pair becomes its own row, and the table is not pivoted at all.', duration: 9500 },
    { caption: 'The final result: six rows became two, with quarters side by side. Say it as: *one SUM of a CASE per column, grouped by the thing I want on each row*.', duration: 9500 },
  ],
  Scene,
});
