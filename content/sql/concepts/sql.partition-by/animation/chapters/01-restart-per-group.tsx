'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Emp = readonly [number, string, string, number];
const EMP: Emp[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
  [6, 'Fay', 'Sales', 5000],
];
const GROUPED: Emp[] = [0, 2, 5, 1, 3, 4].map((i) => EMP[i]!);
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };
const TOTAL: Record<string, number> = { Sales: 12000, IT: 11000, HR: 2000 };
const PARTS = [
  { dept: 'Sales', from: 0, n: 3 },
  { dept: 'IT', from: 3, n: 2 },
  { dept: 'HR', from: 5, n: 1 },
];

const CODE: Record<number, string> = {
  0: 'SELECT name, dept, salary,\n       SUM(salary) OVER () AS total\nFROM employees;',
  1: 'SELECT name, dept, salary,\n       SUM(salary) OVER (PARTITION BY dept) AS dept_total\nFROM employees;',
  4: 'SELECT dept, SUM(salary) AS total\nFROM employees\nGROUP BY dept;',
  5: 'SELECT name, dept, salary,\n       ROUND(AVG(salary) OVER (PARTITION BY dept)) AS avg\nFROM employees;',
};
const AVG: Record<string, number> = { Sales: 4000, IT: 5500, HR: 2000 };

const TX = 40;
const TY = 340;
const RH = 50;
const TW = 460;
const rowTop = (i: number) => TY + RH * (i + 1);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grouped = s >= 2;
  const base = grouped ? GROUPED : EMP;
  const showGroupBy = s === 4;

  let col = 'total';
  let val = (_e: Emp): string | number => 25000;
  if (s >= 1 && s <= 2) {
    col = '';
  }
  if (s === 3 || s === 4) {
    col = 'dept_total';
    val = (e) => TOTAL[e[2]]!;
  }
  if (s === 5) {
    col = 'avg';
    val = (e) => AVG[e[2]]!;
  }
  const cols = col ? ['name', 'dept', 'salary', col] : ['name', 'dept', 'salary'];
  const rows = base.map((e) => (col ? [e[1], e[2], e[3], val(e)] : [e[1], e[2], e[3]]));
  const tint: Record<number, Tone> = {};
  if (s >= 1) base.forEach((e, i) => (tint[i] = TONE[e[2]]!));

  return (
    <>
      <SceneTitle sub="split the window into groups; the calculation restarts in each">PARTITION BY</SceneTitle>

      <CodeBlock key={CODE[s] ? s : 'k'} x={40} y={140} w={920} lineH={38} lang="sql" code={CODE[s] ?? CODE[1]!} highlight={s === 4 ? [3] : [2]} highlightTone={s === 4 ? 'warning' : 'accent'} />

      <Table
        key={col || 'none'}
        x={TX}
        y={TY}
        label={s === 4 ? 'PARTITION BY dept: 6 rows' : s === 0 || s >= 3 ? 'result (temporary)' : 'employees (stored table)'}
        columns={cols}
        colW={col ? [90, 100, 110, 160] : [90, 100, 110]}
        rows={rows}
        rowKeys={base.map((e) => e[0])}
        highlightRows={tint}
        highlightCols={col ? { 3: s === 0 ? 'warning' : 'accent' } : s === 1 ? { 1: 'accent' } : {}}
      />

      {PARTS.map((p, pi) => {
        const top = rowTop(p.from);
        const h = p.n * RH;
        return (
          <g key={p.dept}>
            <Box x={TX + (s === 2 ? 300 : TW) / 2} y={top + h / 2} w={(s === 2 ? 300 : TW) + 16} h={h - 6} fill="none" dashed tone={TONE[p.dept]} show={c.during(2, 3)} delay={0.4 + pi * 0.15} />
            <Label x={TX + 326} y={top + h / 2} anchor="start" size="sm" mono weight={650} tone={TONE[p.dept]} show={s === 2} delay={0.4 + pi * 0.15}>
              {`${p.dept} partition`}
            </Label>
            <Label x={TX + TW + 26} y={top + h / 2} anchor="start" size="sm" mono weight={650} tone={TONE[p.dept]} show={s === 3} delay={0.3 + pi * 0.2}>
              {`SUM restarts: ${TOTAL[p.dept]}`}
            </Label>
          </g>
        );
      })}

      <Label x={560} y={TY + 75} anchor="start" size="sm" tone="warning" weight={620} wrap={400} show={s === 0}>
        one window, all rows: everyone gets the company total
      </Label>
      <Label x={560} y={TY + 75} anchor="start" size="sm" tone="muted" wrap={400} show={s === 1}>
        rows with the same dept will share a partition
      </Label>

      {/* step 4: GROUP BY collapses */}
      <Table x={640} y={TY} label="GROUP BY dept: 3 rows" columns={['dept', 'total']} colW={[110, 140]} rows={PARTS.map((p) => [p.dept, TOTAL[p.dept]!])} rowKeys={['Sales', 'IT', 'HR']} highlightRows={{ 0: 'accent', 1: 'info', 2: 'success' }} show={showGroupBy} delay={0.3} />
      <Label x={640} y={TY + 250} anchor="start" size="sm" tone="muted" wrap={320} show={showGroupBy} delay={0.5}>
        PARTITION BY: same groups, all 6 rows kept
      </Label>

      <Label x={560} y={TY + 75} anchor="start" size="sm" tone="success" weight={620} wrap={400} show={s === 5}>
        each row beside its own group: Fay earns 5000, the Sales average is 4000
      </Label>
      <Label x={560} y={TY + 200} anchor="start" size="sm" tone="muted" wrap={400} show={s === 5}>
        grouping does not sort the output: add ORDER BY for that
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Restart in every partition',
  steps: [
    { caption: '`SUM(salary) OVER ()` has **one** window: all rows. Everyone gets the company total, 25000. But the question is each person\'s **department** total.', duration: 8000 },
    { caption: 'Add **`PARTITION BY dept`** inside `OVER`. It splits the window into groups called **partitions**: rows with the same `dept` belong together.' },
    { caption: 'Picture the rows gathering into their partitions: **Sales** (Ana, Cy, Fay), **IT** (Ben, Di) and **HR** (Eve). Each partition is a separate little window.', duration: 8000 },
    {
      caption: 'The `SUM` **restarts in every partition**, and each row gets the answer from **its own** partition: 12000 for Sales, 11000 for IT, 2000 for HR. Six rows in, six rows out.',
      duration: 9500,
      checkpoint: {
        prompt: 'Di works in IT (salary 6000). What does SUM(salary) OVER (PARTITION BY dept) give on Di\'s row?',
        options: ['6000', '11000', '25000'],
        answer: 1,
        explanation: 'The sum restarts inside the IT partition, which holds Ben (5000) and Di (6000): 11000. 25000 would be OVER () with no partition.',
      },
    },
    { caption: '**`GROUP BY dept`** forms the same groups but **collapses** each into one row: 3 rows, and the names are gone. **`PARTITION BY`** keeps all 6 rows and puts the group\'s answer beside each.', duration: 9500 },
    { caption: 'So row-versus-group questions take one step: each salary sits beside its department\'s average, ready to compare. Interview line: PARTITION BY groups rows **without collapsing them**, and the window function restarts in each group.', duration: 10000 },
  ],
  Scene,
});
