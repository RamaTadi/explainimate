'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// partitioned by dept, ordered by salary DESC
const EMP = [
  [6, 'Fay', 'Sales', 5000],
  [3, 'Cy', 'Sales', 4000],
  [1, 'Ana', 'Sales', 3000],
  [4, 'Di', 'IT', 6000],
  [2, 'Ben', 'IT', 5000],
  [5, 'Eve', 'HR', 2000],
] as const;
const FIRST = ['Fay', 'Fay', 'Fay', 'Di', 'Di', 'Eve'];
const LAST_DEFAULT = ['Fay', 'Cy', 'Ana', 'Di', 'Ben', 'Eve'];
const LAST_FULL = ['Ana', 'Ana', 'Ana', 'Ben', 'Ben', 'Eve'];
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };

const LAST_CODE = 'SELECT name, dept, salary,\n       LAST_VALUE(name) OVER (\n           PARTITION BY dept ORDER BY salary DESC\n       ) AS lowest\nFROM employees;';
const CODE: Record<number, string> = {
  0: 'SELECT name, dept, salary\nFROM employees\nORDER BY dept, salary DESC;',
  1: 'SELECT name, dept, salary,\n       FIRST_VALUE(name) OVER (\n           PARTITION BY dept ORDER BY salary DESC\n       ) AS top_earner\nFROM employees;',
  2: LAST_CODE,
  3: LAST_CODE,
  4: 'SELECT name, dept, salary,\n       LAST_VALUE(name) OVER (\n           PARTITION BY dept ORDER BY salary DESC\n           ROWS BETWEEN UNBOUNDED PRECEDING\n                    AND UNBOUNDED FOLLOWING\n       ) AS lowest\nFROM employees;',
  5: 'SELECT name, dept, salary,\n       FIRST_VALUE(name) OVER (\n           PARTITION BY dept ORDER BY salary ASC\n       ) AS lowest\nFROM employees;',
};
const HL: Record<number, number[]> = { 0: [], 1: [2, 3], 2: [2, 3], 3: [3], 4: [4, 5], 5: [2, 3] };

const TX = 40;
const TY = 420;
const RH = 44;
const TW = 80 + 100 + 100 + 150;
const rowTop = (i: number) => TY + RH * (i + 1);
const rowC = (i: number) => rowTop(i) + RH / 2;
const NX = TX + TW + 40;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const extra = s === 1 ? { col: 'top_earner', vals: FIRST } : s === 2 || s === 3 ? { col: 'lowest', vals: LAST_DEFAULT } : s >= 4 ? { col: 'lowest', vals: LAST_FULL } : null;
  const cols = extra ? ['name', 'dept', 'salary', extra.col] : ['name', 'dept', 'salary'];
  const rows = EMP.map((e, i) => (extra ? [e[1], e[2], e[3], extra.vals[i]!] : [e[1], e[2], e[3]]));
  const tint: Record<number, Tone> = {};
  EMP.forEach((e, i) => (tint[i] = TONE[e[2]]!));
  if (s === 2) {
    tint[0] = 'danger';
    tint[1] = 'danger';
    tint[2] = 'danger';
  }
  if (s === 3) tint[1] = 'warning';
  const colTone: Record<number, Tone> = extra ? { 3: s === 2 ? 'danger' : s >= 4 ? 'success' : 'accent' } : {};
  // frame box: step 3 = Cy's default frame (Fay, Cy); step 4 = whole Sales partition
  const frameRows = s === 3 ? 2 : s === 4 ? 3 : 0;
  const codeLines = (CODE[s] ?? '').split('\n').length;

  return (
    <>
      <SceneTitle sub="the first and last row of the frame">FIRST_VALUE and LAST_VALUE</SceneTitle>

      <CodeBlock key={codeLines === 5 && s >= 2 && s <= 3 ? 'last' : s} x={40} y={140} w={920} lineH={30} lang="sql" code={CODE[s]!} highlight={HL[s] ?? []} highlightTone={s === 4 || s === 5 ? 'success' : s === 2 ? 'danger' : 'accent'} />

      <Table key={cols.length} x={TX} y={TY} rowH={RH} label={s === 0 ? 'employees (stored table)' : 'result (temporary)'} columns={cols} colW={[80, 100, 100, 150]} rows={rows} rowKeys={EMP.map((e) => e[0])} highlightRows={tint} highlightCols={colTone} />

      <Box x={TX + TW / 2} y={rowTop(0) + (frameRows * RH) / 2} w={TW + 16} h={Math.max(frameRows * RH - 6, 10)} fill="none" dashed tone={s === 4 ? 'success' : 'warning'} glow={s === 3} show={frameRows > 0} />

      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 0}>
        goal: beside each employee, the top and the lowest earner of their department
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="accent" weight={620} wrap={960 - NX} show={s === 1} delay={0.4}>
        first row of each department: works
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="danger" weight={620} wrap={960 - NX} show={s === 2} delay={0.4}>
        expected Ana on every Sales row, got each row&apos;s own name
      </Label>
      <Label x={NX} y={rowC(0) + RH / 2} anchor="start" size="sm" mono tone="warning" weight={650} wrap={960 - NX} show={s === 3} delay={0.3}>
        Cy&apos;s frame: Fay, Cy
      </Label>
      <Label x={NX} y={rowC(3)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 3} delay={0.7}>
        the default frame with ORDER BY stops at the current row, so its last row is Cy
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" mono tone="success" weight={650} wrap={960 - NX} show={s === 4} delay={0.3}>
        frame: the whole partition
      </Label>
      <Label x={NX} y={rowC(3)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 4} delay={0.7}>
        UNBOUNDED FOLLOWING = up to the last row of the partition
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="success" weight={620} wrap={960 - NX} show={s === 5} delay={0.3}>
        or flip the order: the lowest earner is first when sorted ASC
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Why LAST_VALUE returns the current row',
  steps: [
    { caption: 'Goal: beside each employee, show the **top** and the **lowest** earner of their department. Rows are partitioned by dept and sorted by salary, highest first.', duration: 7500 },
    { caption: '**`FIRST_VALUE(name)`** reads the name from the **first row** of the window: Fay for Sales, Di for IT, Eve for HR. Exactly as expected.', duration: 8000 },
    {
      caption: 'Now **`LAST_VALUE(name)`** with the same `OVER`, hoping for the lowest earner. Instead every row gets **its own name**: Fay, Cy, Ana.',
      duration: 9000,
      checkpoint: {
        prompt: 'LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC). Sales sorted: Fay, Cy, Ana. What does Cy\'s row get?',
        options: ['Ana', 'Cy', 'Fay'],
        answer: 1,
        explanation: 'With ORDER BY and no frame clause, the frame stops at the current row. On Cy\'s row it is Fay and Cy, so the last row is Cy.',
      },
    },
    { caption: 'The reason is the **frame**. With `ORDER BY` and no frame clause, the frame runs from the first row **to the current row**. On Cy\'s row it holds Fay and Cy, so the last one is Cy. FIRST_VALUE only worked because the first row is always inside.', duration: 12000 },
    { caption: 'Fix: **`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`**. Every row\'s frame becomes the **whole partition**, and LAST_VALUE gives Ana for all of Sales and Ben for IT.', duration: 10500 },
    { caption: 'Or flip the sort and use `FIRST_VALUE ... ORDER BY salary ASC`. Interview line: LAST_VALUE reads the last row of the **frame**, and the default frame **stops at the current row**; extend it to UNBOUNDED FOLLOWING.', duration: 11000 },
  ],
  Scene,
});
