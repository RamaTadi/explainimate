'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// employees sorted by salary DESC: [id, name, salary, rn, rank, dense_rank]
const ROWS = [
  [4, 'Di', 6000, 1, 1, 1],
  [2, 'Ben', 5000, 2, 2, 2],
  [6, 'Fay', 5000, 3, 2, 2],
  [3, 'Cy', 4000, 4, 4, 3],
  [1, 'Ana', 3000, 5, 5, 4],
  [5, 'Eve', 2000, 6, 6, 5],
] as const;

const CODE =
  'SELECT name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,\n       RANK()       OVER (ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS dr\nFROM employees;';

const TX = 40;
const TY = 392;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const NX = 530;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nCols = s === 0 ? 2 : Math.min(s + 2, 5);
  const allCols = ['name', 'salary', 'rn', 'rnk', 'dr'];
  const cols = allCols.slice(0, nCols);
  const rows = ROWS.map((r) => [r[1], r[2], r[3], r[4], r[5]].slice(0, nCols));
  const colTone: Record<number, Tone> = {};
  if (s >= 1 && s <= 3) colTone[s + 1] = 'accent';
  if (s === 4) colTone[4] = 'success';

  const tint: Record<number, Tone> = {};
  if (s <= 3 || s === 5) {
    tint[1] = 'warning';
    tint[2] = 'warning';
  }
  if (s === 3 || s === 5) tint[3] = 'accent';
  if (s === 4) {
    tint[3] = 'success';
  }
  const hl = s === 0 ? [] : s <= 3 ? [s + 1] : s === 4 ? [4] : [2, 3, 4];

  return (
    <>
      <SceneTitle sub="the same answer until two rows tie">RANK vs DENSE_RANK vs ROW_NUMBER</SceneTitle>

      <CodeBlock x={40} y={140} w={920} lineH={34} lang="sql" code={CODE} highlight={hl} highlightTone={s === 4 ? 'success' : 'accent'} />

      <Table key={nCols} x={TX} y={TY} rowH={RH} label="result (temporary)" columns={cols} colW={[90, 110, 80, 80, 80].slice(0, nCols)} rows={rows} rowKeys={ROWS.map((r) => r[0])} highlightRows={tint} highlightCols={colTone} />

      <Label x={NX} y={rowY(1.5)} anchor="start" size="sm" tone="warning" weight={620} wrap={430} show={s === 0}>
        Ben and Fay tie at 5000: what number should each get?
      </Label>

      <Label x={NX} y={rowY(1.5)} anchor="start" size="sm" tone="accent" weight={620} wrap={430} show={s === 1}>
        ROW_NUMBER never repeats: 2 and 3, in an arbitrary order
      </Label>

      <Label x={NX} y={rowY(1.5)} anchor="start" size="sm" tone="accent" weight={620} wrap={430} show={s === 2}>
        RANK: tied rows share 2, then it skips to 4
      </Label>
      <Label x={NX} y={rowY(3.6)} anchor="start" size="sm" tone="muted" wrap={430} show={s === 2} delay={0.5}>
        like a race with two silver medals and no bronze: rank = 1 + rows ahead
      </Label>

      <Label x={NX} y={rowY(1.5)} anchor="start" size="sm" tone="accent" weight={620} wrap={430} show={s === 3}>
        DENSE_RANK: tied rows share 2, and Cy is 3: no gap
      </Label>
      <Label x={NX} y={rowY(3.6)} anchor="start" size="sm" tone="muted" wrap={430} show={s === 3} delay={0.5}>
        dense rank = 1 + different values ahead
      </Label>

      <Label x={NX} y={rowY(0)} anchor="start" size="sm" weight={650} wrap={430} show={s === 4}>
        third-highest salary?
      </Label>
      <Label x={NX} y={rowY(1.2)} anchor="start" size="sm" mono tone="danger" wrap={430} show={s === 4} delay={0.3}>
        rn = 3   → Fay 5000 (wrong)
      </Label>
      <Label x={NX} y={rowY(2.2)} anchor="start" size="sm" mono tone="danger" wrap={430} show={s === 4} delay={0.6}>
        rnk = 3  → no rows
      </Label>
      <Label x={NX} y={rowY(3.2)} anchor="start" size="sm" mono tone="success" weight={650} wrap={430} show={s === 4} delay={0.9}>
        dr = 3   → Cy 4000
      </Label>
      <Label x={NX} y={rowY(4.6)} anchor="start" size="sm" tone="muted" wrap={430} show={s === 4} delay={1.2}>
        compute the rank in a subquery, then filter outside
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to number ties',
  steps: [
    { caption: 'Rank everyone by salary, highest first. Di is clearly 1st. But **Ben and Fay tie** at 5000. What number should each get, and who comes next?', duration: 8000 },
    { caption: '**`ROW_NUMBER`** never repeats a number: Ben and Fay get 2 and 3, and which one gets which is **arbitrary**. Cy is 4.', duration: 8000 },
    { caption: '**`RANK`** gives tied rows the **same** number, then **skips**: two people share 2nd place, so nobody is 3rd and Cy is 4th. Like a race with two silver medals and no bronze.', duration: 9500 },
    {
      caption: '**`DENSE_RANK`** also shares the number on a tie, but **never leaves a gap**: Cy is **3**. It counts the different salaries ahead, not the rows.',
      duration: 9500,
      checkpoint: {
        prompt: 'Ben and Fay share DENSE_RANK 2. What DENSE_RANK does Cy (4000) get?',
        options: ['3', '4', '2'],
        answer: 0,
        explanation: 'DENSE_RANK never skips: only two different salaries (6000 and 5000) are ahead of Cy, so Cy is 3. RANK would give 4.',
      },
    },
    { caption: 'Why it matters: the **third-highest salary** is the third *different* salary, 4000. Only **`DENSE_RANK = 3`** finds it. `RANK = 3` returns nothing, and `ROW_NUMBER = 3` returns a tied 5000.', duration: 11000 },
    { caption: 'Interview line: all three number rows in the OVER order; on ties **ROW_NUMBER** gives different numbers, **RANK** shares then skips, **DENSE_RANK** shares with no gap. For the Nth highest value, use DENSE_RANK.', duration: 10000 },
  ],
  Scene,
});
