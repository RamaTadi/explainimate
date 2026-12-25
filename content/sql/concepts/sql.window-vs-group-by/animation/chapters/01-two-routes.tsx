'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Emp = readonly [number, string, string, number];
const EMP: Emp[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
  [6, 'Fay', 'Sales', 5000],
];
const AVG: Record<string, number> = { Sales: 4000, IT: 5500, HR: 2000 };
const DEPTS = ['Sales', 'IT', 'HR'];
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };

const CODE: Record<number, string> = {
  0: 'SELECT name, dept, salary, AVG(salary)\nFROM employees\nGROUP BY dept;',
  1: 'SELECT dept, AVG(salary) AS avg_salary\nFROM employees\nGROUP BY dept;',
  2: 'SELECT e.name, e.dept, e.salary, d.avg_salary\nFROM employees AS e\nJOIN (SELECT dept, AVG(salary) AS avg_salary\n      FROM employees\n      GROUP BY dept) AS d\n  ON d.dept = e.dept;',
  3: 'SELECT name, dept, salary,\n       AVG(salary) OVER (PARTITION BY dept) AS avg_salary\nFROM employees;',
  4: 'SELECT name, dept, salary,\n       AVG(salary) OVER (PARTITION BY dept) AS avg_salary\nFROM employees;',
  5: 'SELECT dept, AVG(salary) AS avg_salary\nFROM employees\nGROUP BY dept;',
};
const HL: Record<number, number[]> = { 0: [1], 1: [3], 2: [3, 4, 5, 6], 3: [2], 4: [2], 5: [3] };

const TY = 410;
const RH = 44;
const rowC = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showResult = s >= 2 && s <= 4;
  const showGroups = s === 1 || s === 5;
  const tint: Record<number, Tone> = {};
  if (showResult) EMP.forEach((e, i) => (tint[i] = TONE[e[2]]!));

  return (
    <>
      <SceneTitle sub="each row next to its group's number">Window function vs GROUP BY + join</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={32} lang="sql" code={CODE[s]!} highlight={HL[s] ?? []} highlightTone={s === 0 ? 'danger' : s >= 3 && s <= 4 ? 'success' : 'accent'} />

      {/* step 0: the error */}
      <Table x={40} y={TY} rowH={RH} label="employees (stored table)" columns={['name', 'dept', 'salary']} colW={[90, 100, 110]} rows={EMP.map((e) => [e[1], e[2], e[3]])} rowKeys={EMP.map((e) => e[0])} show={s === 0 || s === 1} />
      <Label x={380} y={TY + 140} anchor="start" size="sm" mono tone="danger" wrap={580} show={s === 0} delay={0.4}>
        ERROR: column &quot;employees.name&quot; must appear in the GROUP BY clause or be used in an aggregate function
      </Label>
      <Label x={380} y={TY + 250} anchor="start" size="sm" tone="muted" wrap={580} show={s === 0} delay={0.8}>
        GROUP BY collapses each department into one row: six names cannot fit
      </Label>

      {/* step 1 / 5: one row per group */}
      <Table x={560} y={TY} rowH={RH} label={s === 5 ? 'result (temporary)' : 'd: one row per dept'} columns={['dept', 'avg_salary']} colW={[110, 150]} rows={DEPTS.map((d) => [d, AVG[d]!])} rowKeys={DEPTS} highlightRows={{ 0: 'accent', 1: 'info', 2: 'success' }} show={showGroups} delay={0.3} />
      {DEPTS.map((d, i) => (
        <Arrow key={d} from={[340, rowC(EMP.findIndex((e) => e[2] === d))]} to={[555, rowC(i)]} bend={0.1} tone={TONE[d]} show={s === 1} delay={0.6 + i * 0.2} />
      ))}

      {/* steps 2-4: the 6-row report */}
      <Table
        x={40}
        y={TY}
        rowH={RH}
        label="result (temporary)"
        columns={['name', 'dept', 'salary', 'avg_salary']}
        colW={[90, 100, 110, 150]}
        rows={EMP.map((e) => [e[1], e[2], e[3], AVG[e[2]]!])}
        rowKeys={EMP.map((e) => `r${e[0]}`)}
        highlightRows={tint}
        highlightCols={{ 3: s >= 3 ? 'success' : 'accent' }}
        show={showResult}
      />
      <Label x={540} y={TY + 70} anchor="start" size="sm" tone="accent" weight={620} wrap={420} show={s === 2} delay={0.4}>
        route 1: group, then join each employee back to their department&apos;s row
      </Label>
      <Label x={540} y={TY + 190} anchor="start" size="sm" tone="muted" wrap={420} show={s === 2} delay={0.8}>
        two steps, and a wrong ON would multiply or drop rows
      </Label>
      <Label x={540} y={TY + 70} anchor="start" size="sm" tone="success" weight={620} wrap={420} show={s === 3} delay={0.4}>
        route 2: one window function, the same six rows
      </Label>
      <Label x={540} y={TY + 190} anchor="start" size="sm" tone="muted" wrap={420} show={s === 3} delay={0.8}>
        PARTITION BY does the grouping; no join needed
      </Label>
      <Label x={540} y={TY + 70} anchor="start" size="sm" tone="success" weight={620} wrap={420} show={s === 4}>
        every row plus a group number: use a window function
      </Label>
      <Label x={540} y={TY + 190} anchor="start" size="sm" tone="muted" wrap={420} show={s === 4} delay={0.5}>
        share of total, difference from average, rank within group
      </Label>
      <Label x={40} y={TY + 120} anchor="start" size="sm" tone="accent" weight={620} wrap={460} show={s === 5} delay={0.4}>
        one row per group, a summary: GROUP BY is the right tool
      </Label>
      <Label x={40} y={TY + 220} anchor="start" size="sm" tone="muted" wrap={460} show={s === 5} delay={0.7}>
        DISTINCT on a window query to squash rows is a sign you wanted GROUP BY
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two routes to the same report',
  steps: [
    { caption: 'The report: each employee **beside their department\'s average**. Plain `GROUP BY dept` fails: it collapses each department into one row, so the six names have nowhere to go.', duration: 9000 },
    { caption: '**Route 1, part one:** compute the averages with `GROUP BY` on their own. Sales 4000, IT 5500, HR 2000: one row per department.', duration: 8000 },
    { caption: '**Route 1, part two:** put that query in a subquery and **join it back** to employees `ON d.dept = e.dept`. Every employee finds their department\'s row: six rows, each with its average.', duration: 10000 },
    {
      caption: '**Route 2:** one window function, `AVG(salary) OVER (PARTITION BY dept)`. It keeps every row and writes the group\'s answer beside it.',
      duration: 9000,
      checkpoint: {
        prompt: 'The window version has no GROUP BY and no join. How many rows does it return from the 6 employees?',
        options: ['3, one per department', '6, one per employee', '18, every pairing'],
        answer: 1,
        explanation: 'A window function never collapses rows: all 6 employees come back, each with their department\'s average, the same result as route 1.',
      },
    },
    { caption: 'Same result, shorter query, no join condition to get wrong. Whenever you need **every row plus a group number**, reach for the window function.', duration: 8500 },
    { caption: 'But when you want **one row per group**, a summary, `GROUP BY` is right. Interview line: GROUP BY **collapses** rows; a window function **keeps** them and replaces a GROUP BY subquery plus a join back.', duration: 10500 },
  ],
  Scene,
});
