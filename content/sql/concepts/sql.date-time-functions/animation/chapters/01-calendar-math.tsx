'use client';
import { CodeBlock, Label, Matrix, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ORDERS = [
  [101, '2026-01-05'],
  [102, '2026-01-07'],
  [103, '2026-02-11'],
  [104, '2026-02-14'],
] as const;

// February 2026, weeks starting on Monday (1 Feb is a Sunday)
const FEB: (number | string)[][] = [
  ['', '', '', '', '', '', 1],
  [2, 3, 4, 5, 6, 7, 8],
  [9, 10, 11, 12, 13, 14, 15],
  [16, 17, 18, 19, 20, 21, 22],
  [23, 24, 25, 26, 27, 28, ''],
];
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const CAL_X = 548;
const CAL_Y = 385;
const CELL = 56;

const CODE: Record<number, string> = {
  0: "SELECT CURRENT_DATE;\n-- 2026-02-15 (today, in this lesson)",
  1: "SELECT CURRENT_DATE - INTERVAL '7 days';\n-- 2026-02-08 00:00:00",
  2: "SELECT id, ordered_on\nFROM orders\nWHERE ordered_on >= CURRENT_DATE - INTERVAL '7 days';",
  3: 'SELECT id, ordered_on,\n       EXTRACT(MONTH FROM ordered_on) AS month\nFROM orders;',
  4: "SELECT id, ordered_on,\n       DATE_TRUNC('month', ordered_on) AS month_start\nFROM orders;",
  5: "SELECT id, ordered_on,\n       ordered_on + INTERVAL '30 days' AS due_on\nFROM orders;",
};

const EXTRA: Record<number, { col: string; w: number; vals: string[] }> = {
  3: { col: 'month', w: 110, vals: ['1', '1', '2', '2'] },
  4: { col: 'month_start', w: 340, vals: ['2026-01-01 00:00:00+00', '2026-01-01 00:00:00+00', '2026-02-01 00:00:00+00', '2026-02-01 00:00:00+00'] },
  5: { col: 'due_on', w: 290, vals: ['2026-02-04 00:00:00', '2026-02-06 00:00:00', '2026-03-13 00:00:00', '2026-03-16 00:00:00'] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cal = s <= 2;
  const extra = EXTRA[s];

  const calHl: { r: number; c: number; tone?: Tone }[] = [];
  if (s >= 1) {
    calHl.push({ r: 1, c: 6, tone: 'accent' });
    if (s === 2) for (let d = 0; d < 6; d++) calHl.push({ r: 2, c: d, tone: d === 2 || d === 5 ? 'success' : 'info' });
  }
  calHl.push({ r: 2, c: 6, tone: 'warning' });

  const rowTint: Record<number, Tone> = s === 2 ? { 2: 'success', 3: 'success' } : {};
  const rows = ORDERS.map((o, i) => (extra ? [o[0], o[1], extra.vals[i]!] : [o[0], o[1]]));
  const extraHl: Record<number, Tone> = extra ? { 2: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="compare, shift and take apart dates">Date and time functions</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={38} lang="sql" code={CODE[s] ?? ''} highlight={s === 2 ? [3] : s >= 3 ? [2] : [1]} />

      <Table
        key={extra ? extra.col : 'base'}
        x={40}
        y={360}
        label={s >= 2 ? 'result (temporary)' : 'orders (stored table)'}
        columns={extra ? ['id', 'ordered_on', extra.col] : ['id', 'ordered_on']}
        colW={extra ? [80, 170, extra.w] : [80, 170]}
        rows={rows}
        rowKeys={[101, 102, 103, 104]}
        highlightRows={rowTint}
        highlightCols={extraHl}
        dimRows={s === 2 ? [0, 1] : []}
      />

      {/* calendar */}
      {DAYS.map((d, i) => (
        <Label key={d} x={CAL_X + i * CELL + CELL / 2} y={CAL_Y - 22} size="xs" mono tone="faint" show={cal}>
          {d}
        </Label>
      ))}
      <Label x={CAL_X} y={CAL_Y - 64} anchor="start" size="sm" mono tone="muted" show={cal}>
        February 2026
      </Label>
      <Matrix x={CAL_X} y={CAL_Y} data={FEB} cell={CELL} brackets={false} highlight={calHl} show={cal} />
      <Label x={CAL_X} y={CAL_Y + 5 * CELL + 40} anchor="start" size="sm" tone="warning" weight={620} show={s === 0}>
        15 = today
      </Label>
      <Label x={CAL_X} y={CAL_Y + 5 * CELL + 40} anchor="start" size="sm" tone="accent" weight={620} wrap={420} show={s === 1}>
        15 minus 7 days = 8
      </Label>
      <Label x={CAL_X} y={CAL_Y + 5 * CELL + 40} anchor="start" size="sm" tone="success" weight={620} wrap={420} show={s === 2}>
        orders on 11 and 14 fall inside
      </Label>

      <Label x={40} y={665} anchor="start" size="sm" tone="muted" wrap={900} show={s === 3}>
        only the month number: January of any year is 1
      </Label>
      <Label x={40} y={665} anchor="start" size="sm" tone="muted" wrap={900} show={s === 4}>
        rounded down to the 1st, year kept: ready for GROUP BY
      </Label>
      <Label x={40} y={665} anchor="start" size="sm" tone="muted" wrap={900} show={s === 5}>
        date + interval = a timestamp (date and time), here at midnight
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Doing arithmetic with dates',
  steps: [
    { caption: 'Question: which orders came in the **last 7 days**? `CURRENT_DATE` is today\'s date. In this lesson, today is **15 February 2026**.' },
    { caption: 'An **interval** is a length of time, such as `INTERVAL \'7 days\'`. Subtract it from today and you move back a week, to the **8th**.', duration: 8000 },
    {
      caption: '`WHERE ordered_on >= CURRENT_DATE - INTERVAL \'7 days\'` keeps every order on or after the 8th: **103 and 104**. Because it uses `CURRENT_DATE`, it stays right on any day it runs.',
      duration: 9500,
      checkpoint: {
        prompt: 'Today is 2026-02-15. Which orders pass WHERE ordered_on >= CURRENT_DATE - INTERVAL \'7 days\'?',
        options: ['103 and 104', 'Only 104', 'All four'],
        answer: 0,
        explanation: 'The cut-off is 2026-02-08. Orders 103 (11 Feb) and 104 (14 Feb) are on or after it; the January orders are not.',
      },
    },
    { caption: '**`EXTRACT(MONTH FROM ordered_on)`** takes one part out of a date as a number: 1 for January, 2 for February. `YEAR` and `DAY` work the same way.', duration: 8000 },
    { caption: '**`DATE_TRUNC(\'month\', ordered_on)`** rounds a date **down** to the start of its month and keeps the year. Every February order becomes 1 February, so you can group by it for per-month totals.', duration: 9500 },
    { caption: 'Add an interval to move **forward**: `ordered_on + INTERVAL \'30 days\'` is a due date 30 days later. Keep dates in date columns, never text, so this arithmetic follows the calendar.', duration: 9000 },
  ],
  Scene,
});
