'use client';
import { BarChart, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Bar, type Tone } from '@/lesson';

const BOTTOM = 722;

const Q_START = "SELECT *\nFROM orders\nWHERE DATE_TRUNC('month', ordered_on)\n      = '2026-01-01';";
const Q_COLS = "SELECT id, amount\nFROM orders\nWHERE DATE_TRUNC('month', ordered_on)\n      = '2026-01-01';";
const Q_RANGE = "SELECT id, amount\nFROM orders\nWHERE ordered_on >= '2026-01-01'\n  AND ordered_on <  '2026-02-01';";

const ITEMS = ['1. measure: EXPLAIN ANALYZE', '2. select only needed columns', '3. filter in the database, early', '4. index-friendly filter + index', '5. avoid N+1 (one query per row)', '6. re-measure after each change'];

const BARS: Bar[] = [
  { label: 'start', value: 3.2, tone: 'danger' },
  { label: 'columns', value: 2.6, tone: 'warning' },
  { label: '+ index', value: 2.6, tone: 'warning' },
  { label: 'rewrite', value: 0.04, tone: 'success' },
];

/** status of each checklist item per step: tone */
function itemTone(i: number, s: number): Tone {
  const doneAt = [1, 2, 3, 5, 6, 6];
  const activeAt = [0, 1, 2, 3, 6, 6];
  if (i === 3 && s === 3) return 'warning';
  if (s >= doneAt[i]!) return 'success';
  if (s === activeAt[i]) return 'accent';
  if (i >= 4 && s === 5) return 'accent';
  return 'muted';
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_START, 1: Q_COLS, 4: Q_RANGE });
  const nBars = s === 0 ? 1 : s <= 2 ? 2 : s === 3 ? 3 : 4;

  return (
    <>
      <SceneTitle sub="an order of work, not a bag of tricks">Optimizing a slow query</SceneTitle>

      <CodeBlock x={40} y={130} w={570} lineH={34} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [3], 3: [3], 4: [3, 4], 5: [] })} highlightTone={s === 3 ? 'warning' : s === 4 ? 'success' : 'accent'} />
      <Label x={40} y={318} anchor="start" size="sm" mono weight={650} tone={s === 3 ? 'warning' : 'success'} show={s >= 3}>
        CREATE INDEX ON orders (ordered_on);
      </Label>

      <BarChart x={660} y={190} w={300} h={180} max={3.2} yLabel="seconds (illustrative)" format={(v) => `${v}`} bars={BARS.slice(0, nBars)} />

      {ITEMS.map((t, i) => (
        <Label key={i} x={60} y={390 + i * 50} anchor="start" size="sm" weight={itemTone(i, s) === 'muted' ? 450 : 650} tone={itemTone(i, s)}>
          {t}
        </Label>
      ))}

      <Label x={560} y={440} anchor="start" size="sm" tone="danger" wrap={400} show={s === 0}>
        plan: full table scan, every row read to keep one month
      </Label>
      <Label x={560} y={440} anchor="start" size="sm" tone="muted" wrap={400} show={s === 1}>
        less data per row: a bit faster
      </Label>
      <Label x={560} y={490} anchor="start" size="sm" tone="muted" wrap={400} show={s === 2}>
        already in WHERE: not fetched and filtered in app code
      </Label>
      <Label x={560} y={540} anchor="start" size="sm" tone="warning" wrap={400} show={s === 3}>
        plan: still a full scan. The function hides the column from the index
      </Label>
      <Label x={560} y={540} anchor="start" size="sm" tone="success" wrap={400} show={s === 4}>
        a range on the bare column: the index is used
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        start from evidence, change one thing, measure again
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One change at a time',
  steps: [
    { caption: 'A monthly report on a million-row `orders` table takes 3.2 seconds. Step 1 is always the same: **measure**. `EXPLAIN ANALYZE` shows a full table scan reading every row to keep one month.', duration: 9000 },
    { caption: 'Step 2: **select only the columns you need**. `SELECT *` reads and sends every column; `id, amount` moves less data. A bit faster. Re-measure after every change, so you know what helped.', duration: 8500 },
    { caption: 'Step 3: **filter in the database, early**. Row conditions belong in `WHERE`, so fewer rows are joined, grouped and sent. This query already does that; fetching the whole table to filter in application code would be far worse.', duration: 9500 },
    { caption: 'Step 4: the filter keeps one month out of years, so add an index on `ordered_on`. Re-measure: **still 2.6 seconds**. The plan still reads every row. Why is the index ignored?', duration: 8500 },
    {
      caption: '`DATE_TRUNC(...)` wraps the column, so the database cannot search the index for it. Rewrite the filter as a **range on the bare column**: now the index is used and the query takes **0.04 s**.',
      checkpoint: {
        prompt: 'An index on ordered_on exists, but WHERE DATE_TRUNC(\'month\', ordered_on) = \'2026-01-01\' still scans the whole table. What fixes it?',
        options: ['Add a second index on ordered_on', 'Rewrite it as ordered_on >= \'2026-01-01\' AND ordered_on < \'2026-02-01\'', 'Select fewer columns'],
        answer: 1,
        explanation: 'The index is sorted by ordered_on itself, not by DATE_TRUNC of it. A range on the bare column lets the database search the index.',
      },
      duration: 10500,
    },
    { caption: 'Step 5: avoid **N+1**, one query for a list plus one more per row (next lesson). Step 6: **re-measure**. Interview line: measure first, change one thing at a time, and check an index is actually used before calling it fixed.', duration: 10500 },
  ],
  Scene,
});
