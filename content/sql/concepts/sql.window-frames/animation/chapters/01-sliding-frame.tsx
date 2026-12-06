'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DAYS = ['03-01', '03-02', '03-03', '03-04', '03-05', '03-06', '03-07'];
const TOTAL = [30, 60, 90, 30, 60, 120, 30];
const AVG3 = TOTAL.map((_, i) => {
  const w = TOTAL.slice(Math.max(0, i - 2), i + 1);
  return w.reduce((a, b) => a + b, 0) / w.length;
});
const money = (v: number) => v.toFixed(2);

const CODE =
  'SELECT day, total,\n       AVG(total) OVER (\n           ORDER BY day\n           ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ) AS avg_3d\nFROM daily_sales;';

const TX = 40;
const TY = 386;
const RH = 44;
const TW = 120 + 120 + 130;
const rowTop = (i: number) => TY + RH * (i + 1);
const rowC = (i: number) => rowTop(i) + RH / 2;
const NX = TX + TW + 40;

// which row is "current" in each step
const CURRENT: Record<number, number> = { 1: 2, 2: 5, 3: 1 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cur = CURRENT[s];
  const filled = s === 0 ? -1 : s === 1 ? 2 : s === 2 ? 5 : 6;
  const showAvg = s >= 1;
  const cols = showAvg ? ['day', 'total', 'avg_3d'] : ['day', 'total'];
  const rows = DAYS.map((d, i) => (showAvg ? [d, money(TOTAL[i]!), i <= filled ? money(AVG3[i]!) : ''] : [d, money(TOTAL[i]!)]));
  const tint: Record<number, Tone> = {};
  if (cur !== undefined) tint[cur] = 'accent';
  if (s === 4) tint[3] = 'accent';
  if (s === 5) tint[2] = 'danger';

  const fStart = cur !== undefined ? Math.max(0, cur - 2) : 0;
  const fRows = cur !== undefined ? cur - fStart + 1 : 0;

  // frame vocabulary around current row 3 (03-04)
  const VOCAB: { row: number; text: string; tone: Tone }[] = [
    { row: 0, text: 'UNBOUNDED PRECEDING', tone: 'muted' },
    { row: 1, text: '2 PRECEDING', tone: 'accent' },
    { row: 3, text: 'CURRENT ROW', tone: 'accent' },
    { row: 4, text: '1 FOLLOWING', tone: 'muted' },
    { row: 6, text: 'UNBOUNDED FOLLOWING', tone: 'muted' },
  ];

  return (
    <>
      <SceneTitle sub="the slice of rows used for the current row">Window frames</SceneTitle>

      <CodeBlock x={40} y={140} w={920} lineH={30} lang="sql" code={CODE} highlight={s === 0 ? [] : s === 4 ? [4] : [2, 3, 4, 5]} />

      <Table key={cols.length} x={TX} y={TY} rowH={RH} label={showAvg ? 'result (temporary)' : 'daily_sales (stored table)'} columns={cols} colW={[120, 120, 130]} rows={rows} rowKeys={DAYS} highlightRows={tint} highlightCols={showAvg ? { 2: 'accent' } : {}} dimRows={s === 5 ? [2] : []} />

      {/* the frame box slides */}
      <Box x={TX + TW / 2} y={rowTop(fStart) + (fRows * RH) / 2} w={TW + 16} h={Math.max(fRows * RH - 6, 10)} fill="none" dashed tone="accent" glow={s === 2} show={cur !== undefined} />
      <Label x={NX} y={rowC(fStart) + ((fRows - 1) * RH) / 2} anchor="start" size="sm" mono weight={650} tone="accent" wrap={960 - NX} show={cur !== undefined}>
        {s === 1 ? 'frame: 30 + 60 + 90 → 60.00' : s === 2 ? 'frame: 30 + 60 + 120 → 70.00' : 'frame: 2 rows only → 45.00'}
      </Label>

      <Label x={NX} y={rowC(2)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 0}>
        daily totals jump around: a 3-day moving average smooths them
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 2} delay={0.6}>
        7-day: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
      </Label>
      <Label x={NX} y={rowC(4)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 3} delay={0.5}>
        the first rows have fewer rows before them, so their average covers fewer days
      </Label>

      {VOCAB.map((v, i) => (
        <Label key={v.text} x={NX} y={rowC(v.row)} anchor="start" size="sm" mono weight={650} tone={v.tone} show={s === 4} delay={0.2 + i * 0.15}>
          {v.text}
        </Label>
      ))}

      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="danger" weight={620} wrap={960 - NX} show={s === 5}>
        if 03-03 had no row, 2 PRECEDING from 03-05 would reach back to 03-02
      </Label>
      <Label x={NX} y={rowC(4)} anchor="start" size="sm" tone="success" wrap={960 - NX} show={s === 5} delay={0.5}>
        ROWS counts rows, not days: fill missing days, or use RANGE with an INTERVAL
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A frame that slides',
  steps: [
    { caption: 'Daily sales jump around: 30, 60, 90, 30... A **moving average** smooths them: on each day, the average of the last 3 days.', duration: 7000 },
    { caption: '`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` sets the **frame**: the slice of rows used for the current row. On 03-03 it holds 03-01 to 03-03: (30 + 60 + 90) / 3 = **60**.', duration: 10500 },
    {
      caption: 'Each row gets its own frame, so the box **slides down** one row at a time. On 03-06 it holds 03-04, 03-05 and 03-06. A **7-day** average is the same with `6 PRECEDING`.',
      duration: 10500,
      checkpoint: {
        prompt: 'On 03-06 the frame holds totals 30, 60 and 120. What is avg_3d?',
        options: ['70.00', '60.00', '120.00'],
        answer: 0,
        explanation: '(30 + 60 + 120) / 3 = 70. The frame is the current row plus the 2 rows before it.',
      },
    },
    { caption: 'At the **start** there are not enough rows: 03-02\'s frame has only 2 rows, so its average is 45. If only full windows count, also compute `COUNT(*)` over the frame and keep rows where it is 3.', duration: 10000 },
    { caption: 'Frame edges are measured from the **current row**: `UNBOUNDED PRECEDING`, `n PRECEDING`, `CURRENT ROW`, `n FOLLOWING`, `UNBOUNDED FOLLOWING`. With ORDER BY and no frame clause, the default is first row to current row: a running total.', duration: 11500 },
    { caption: 'Careful: **ROWS counts rows, not days**. A missing day makes the frame reach further back in time. Interview line: a frame is the slice of rows for the current row; `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` slides a 7-day window.', duration: 11500 },
  ],
  Scene,
});
