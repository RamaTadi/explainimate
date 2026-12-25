'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: months info / warning in turn · the window and its average accent · finished result success · the mistake danger
 */

const CODE = 'month = sales["date"].dt.to_period("M")\nmonthly = sales.groupby(month)["amount"].sum()\nrolling = monthly.rolling(3).mean()';
const SALES: [date: string, amount: number, m: number][] = [
  ['2024-01-05', 100, 1],
  ['2024-01-20', 50, 1],
  ['2024-02-10', 90, 2],
  ['2024-03-03', 40, 3],
  ['2024-03-25', 80, 3],
  ['2024-04-14', 60, 4],
  ['2024-05-09', 30, 5],
];
const MONTHLY: [string, number][] = [['2024-01', 150], ['2024-02', 90], ['2024-03', 120], ['2024-04', 60], ['2024-05', 30]];
const GAP = MONTHLY.filter((r) => r[0] !== '2024-02');
const AVG = ['NaN', 'NaN', '120', '90', '70'];
const TY = 325;
const SH = 48;
const MX = 480;
const MH = 54;
const MW = 350;
const sy = (i: number) => TY + SH * (i + 1.5);
const my = (i: number) => TY + MH * (i + 1.5);
const mTone = (m: number): Tone => (m % 2 ? 'info' : 'warning');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const rows = trap ? GAP : MONTHLY;
  /** First and last row under the window. */
  const [a, b] = c.pick<[number, number]>({ 0: [0, 0], 3: [0, 1], 4: [0, 2], 5: [1, 3], 6: [2, 4], 7: [0, 2] });
  const filled = c.pick({ 0: 0, 3: 2, 4: 3, 5: 4, 6: 5 });
  const prev = c.pick({ 0: 0, 4: 2, 5: 3, 6: 4, 7: 5 });
  const tint: Record<number, Tone> = {};
  if (s === 2) rows.forEach((_, i) => { tint[i] = mTone(i + 1); });
  if (s === 8) rows.forEach((_, i) => { tint[i] = 'success'; });
  const note = c.pick<[string, Tone]>({
    0: ['', 'muted'],
    2: ['January: 100 + 50 = 150', 'info'],
    3: ['fewer than 3 months so far: no average yet', 'muted'],
    4: ['(150 + 90 + 120) / 3 = 120', 'accent'],
    5: ['(90 + 120 + 60) / 3 = 90', 'accent'],
    6: ['(120 + 60 + 30) / 3 = 70', 'accent'],
    7: ['(150 + 120 + 60) / 3 = 110. With February as 0 it is 60.', 'danger'],
    8: ['sum per month, then rolling(3).mean()', 'success'],
  });

  return (
    <>
      <SceneTitle sub="each month averaged with the two before it">3-month rolling average</SceneTitle>
      <CodeBlock x={40} y={125} w={740} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="sales" columns={s === 0 ? ['date', 'amount'] : ['date', 'amount', 'month']} colW={[165, 95, 125]} rowH={SH} x={40} y={TY} rows={SALES.map((r) => [r[0], r[1]])} highlightRows={c.during(1, 2) ? Object.fromEntries(SALES.map((r, i) => [i, mTone(r[2])])) : {}} dimRows={trap ? [0, 1, 2, 3, 4, 5, 6] : []} />
      {SALES.map((r, i) => (
        <Label key={i} x={314} y={sy(i)} anchor="start" size="sm" mono tone={mTone(r[2])} show={s >= 1 && !trap} delay={s === 1 ? 0.4 + i * 0.15 : 0}>{r[0].slice(0, 7)}</Label>
      ))}
      <Label x={480} y={500} anchor="start" size="sm" tone="muted" wrap={430} show={s < 2}>{s === 0 ? 'Several purchases can fall in the same month.' : '5 and 20 January now share one label: 2024-01.'}</Label>

      <Table key={trap ? 'gap' : 'full'} label={trap ? 'monthly, nothing sold in February' : 'monthly'} columns={s >= 3 ? ['month', 'total', 'avg_3m'] : ['month', 'total']} colW={s >= 3 ? [130, 100, 120] : [130, 220]} rowH={MH} x={MX} y={TY} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={tint} show={s >= 2} delay={s === 2 ? 1.5 : 0} />
      {s === 2 && SALES.map((r, i) => (
        <Travel key={i} path={[[240, sy(i)], [MX + 170, my(r[2] - 1)]]} label={String(r[1])} tone={mTone(r[2])} delay={0.4 + i * 0.08} duration={1.2} absorb />
      ))}
      <Box x={MX + MW / 2} y={(my(a) + my(b)) / 2} w={MW + 14} h={(b - a + 1) * MH - 2} tone={trap ? 'danger' : 'accent'} fill="none" strokeWidth="bold" show={c.during(3, 7)} />
      {!trap && AVG.map((v, i) => (
        <Label key={i} x={MX + 244} y={my(i)} anchor="start" size="sm" mono weight={700} tone={v === 'NaN' ? 'muted' : s === 8 ? 'success' : 'accent'} show={i < filled} delay={i >= prev ? 1.1 : 0}>{v}</Label>
      ))}
      <Label x={MX + 244} y={my(2)} anchor="start" size="sm" mono weight={700} tone="danger" show={trap} delay={1}>110</Label>

      <Label key={`n${s}`} x={MX} y={695} anchor="start" size="sm" weight={650} tone={note[1]} wrap={480} show={s >= 2} delay={s === 2 ? 2 : 0.7}>{note[0]}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Monthly revenue with a 3-month rolling average',
  steps: [
    { caption: 'Seven purchases over five months. We want the total per month, and then the average of each month with the **two months before it**.' },
    { caption: '`to_period("M")` keeps only the year and month of each date. Dates in the same month get the same label.' },
    { caption: '`groupby` with `sum()` adds up the amounts that share a month. Seven purchases become five monthly totals.', duration: 8000 },
    { caption: '`rolling(3)` slides a **window** of three rows down the totals. January and February don\'t have three rows yet, so they get `NaN`, the marker for a missing number.', duration: 9500 },
    {
      caption: 'In March the window is full. The average of 150, 90 and 120 is **120**.',
      checkpoint: {
        prompt: 'The window covers January to March: 150, 90 and 120. What does `mean()` give for March?',
        options: ['120', '360', '105'],
        answer: 0,
        explanation: '150 + 90 + 120 = 360, and 360 / 3 = 120. The average is written on the last month of the window.',
      },
    },
    { caption: 'One step down: January leaves the window and April comes in. The average is **90**.', duration: 6500 },
    { caption: 'And once more. February leaves, May comes in: **70**. Totals jump around, but the average moves more smoothly.', duration: 7500 },
    { caption: 'A trap: nothing was sold in February, so it has **no row**. The window counts rows, not months, and April is averaged with January and March.', duration: 10000 },
    { caption: 'In the interview: sum per month, then `rolling(3).mean()`. Say that you add months without sales as 0 first, and ask what to show for the first two months.' },
  ],
  Scene,
});
