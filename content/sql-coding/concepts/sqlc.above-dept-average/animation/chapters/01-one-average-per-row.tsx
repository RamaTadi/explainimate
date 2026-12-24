'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the outer row being checked, info = rows the inner query averages, success = kept, danger = not kept / trap.
const QUERY = `SELECT e.name, e.dept, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(x.salary)
  FROM employees x
  WHERE x.dept = e.dept
)
ORDER BY e.name;`;

type Emp = readonly [name: string, dept: string, salary: number, keep: boolean];
const EMPS: Emp[] = [
  ['Ana', 'IT', 8000, true],
  ['Ben', 'IT', 6000, false],
  ['Cara', 'IT', 7000, false],
  ['Dev', 'Sales', 5000, true],
  ['Eli', 'Sales', 3000, false],
  ['Fay', 'HR', 9000, false],
];
const KEPT = EMPS.filter((e) => e[3]);

const TX = 40;
const TY = 408;
const RH = 43;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const MID: Point = [535, 500];
const RX = 700;
const SALARY_X = TX + 215;
const toMid = EMPS.map((_, i): Point[] => [[SALARY_X, rowY(i)], [MID[0] - 40, MID[1]]]);
const TO_RESULT: Point[][] = [[MID, [RX + 50, rowY(0)]], [MID, [RX + 50, rowY(1)]]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Rows that already have a verdict. */
  const judged = c.pick({ 0: 0, 3: 1, 4: 3, 5: 5, 6: 6, 7: 0, 8: 6 });
  const fresh = c.pick({ 0: 0, 3: 0, 4: 1, 5: 3, 6: 5 });
  const kept = c.pick({ 0: 0, 3: 1, 5: 2, 7: 0, 8: 2 });
  /** Rows whose salaries go into the average on this step. */
  const averaged = c.pick<number[]>({ 0: [], 2: [0, 1, 2], 3: [], 5: [3, 4], 6: [5], 7: [0, 1, 2, 3, 4, 5], 8: [] });

  const tint: Record<number, Tone> = {};
  averaged.forEach((i) => (tint[i] = s === 7 ? 'danger' : 'info'));
  if (c.during(1, 3)) tint[0] = 'accent';
  if (s === 4) {
    tint[1] = 'accent';
    tint[2] = 'accent';
  }
  if (s === 8) EMPS.forEach((e, i) => e[3] && (tint[i] = 'success'));

  const avg = c.pick<string>({ 0: '', 2: 'IT average 7000', 5: 'Sales average 4000', 6: 'HR average 9000', 7: 'overall average 6333' });
  const test = c.pick<string>({ 0: '', 3: '8000 > 7000: yes', 4: '6000 > 7000: no\n7000 > 7000: no', 5: 'Dev 5000: yes\nEli 3000: no', 6: '9000 > 9000: no', 7: 'Ana, Cara, Fay' });

  return (
    <>
      <SceneTitle>Earning more than the department average</SceneTitle>
      <CodeBlock x={40} y={90} w={600} lineH={31} lang="sql" code={QUERY} focus highlightTone={s === 7 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 5, 6], 3: [3], 5: [3, 4, 5, 6], 7: [6], 8: [1, 8] })} />

      <Table
        label="employees"
        columns={['name', 'dept', 'salary', 'keep?']}
        rows={EMPS.map((e) => [e[0], e[1], e[2], ''])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[80, 90, 95, 80]}
        highlightRows={tint}
      />
      {EMPS.map((e, i) => (
        <Label key={e[0]} x={TX + 279} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={e[3] ? 'success' : 'danger'} show={i < judged} delay={c.during(3, 6) && i >= fresh ? (c.during(5, 6) ? 2 : 0.9) : 0}>
          {e[3] ? 'yes' : 'no'}
        </Label>
      ))}

      <Box x={MID[0]} y={MID[1]} w={280} h={150} tone={s === 7 ? 'danger' : 'accent'} tag="inner query" show={c.during(1, 7)} />
      <Label x={MID[0]} y={MID[1]} size="sm" weight={600} show={s === 1} delay={0.5}>
        {'current row: Ana\ne.dept = IT'}
      </Label>
      <Label key={`avg${avg}`} x={MID[0]} y={MID[1] - 40} size="sm" weight={650} tone={s === 7 ? 'danger' : 'info'} show={c.during(2, 7)} delay={1.3}>
        {avg}
      </Label>
      <Label key={`test${s}`} x={MID[0]} y={MID[1] + 24} size="sm" weight={600} show={c.during(3, 7)} delay={c.during(5, 7) ? 1.9 : 0.5}>
        {test}
      </Label>

      <Table
        label="result"
        columns={['name', 'dept', 'salary']}
        rows={KEPT.slice(0, kept).map((e) => [e[0], e[1], e[2]])}
        rowKeys={KEPT.slice(0, kept).map((e) => e[0])}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[80, 90, 95]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={c.at(3) && s !== 7}
        delay={s === 3 ? 1.9 : s === 5 ? 3 : 0}
      />
      {averaged.map((i, n) => (
        <Travel key={`${s}-${i}`} path={toMid[i]!} label={String(EMPS[i]![2])} tone={s === 7 ? 'danger' : 'info'} delay={0.3 + n * 0.08} duration={0.8} absorb />
      ))}
      {s === 3 && <Travel path={TO_RESULT[0]!} label="Ana" tone="success" delay={1.1} duration={0.8} absorb />}
      {s === 5 && <Travel path={TO_RESULT[1]!} label="Dev" tone="success" delay={2.2} duration={0.8} absorb />}

      <Label x={405} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={540} show={s === 0}>
        Goal: people who earn more than the average of their own department
      </Label>
      <Label x={405} y={650} anchor="start" size="sm" tone="muted" wrap={540} show={s === 8} delay={0.3}>
        Dev earns less than Ben, but Dev is above the Sales average.
      </Label>
      <Label x={405} y={650} anchor="start" size="sm" weight={650} tone="danger" wrap={540} show={s === 7} delay={2.3}>
        Without line 6, everyone is compared with one number for the whole company
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find employees who earn more than their department average',
  steps: [
    { caption: 'Six employees in three departments. We want the people who earn **more than the average of their own department**.' },
    { caption: 'The outer query looks at one employee at a time. It starts with Ana, so `e.dept` is IT.' },
    { caption: 'For Ana, the inner query runs with `x.dept = e.dept`. It averages the IT salaries only: 8000, 6000 and 7000 give **7000**.' },
    { caption: 'Now the comparison: 8000 is more than 7000, so Ana goes into the result.' },
    { caption: 'Ben and Cara are also in IT, so their average is 7000 too. Ben earns less. Cara earns *exactly* the average, and `>` means strictly more, so Cara is out.', duration: 10000 },
    {
      caption: 'The next rows are in Sales, so the inner query gives a new average, **4000**. Dev is above it and Eli is below it.',
      duration: 9000,
      checkpoint: {
        prompt: 'Dev earns 5000 in Sales. The Sales salaries are 5000 and 3000. Is Dev in the result?',
        options: ['Yes', 'No'],
        answer: 0,
        explanation: 'The Sales average is 4000 and 5000 is more than that. The higher IT salaries do not matter for Dev.',
      },
    },
    { caption: 'Fay is alone in HR. The average of one salary is that same salary, so Fay can never be above it.' },
    { caption: 'The trap: forget line 6 and the inner query averages **the whole company**, 6333. Now Cara and Fay get in, and Dev is lost.', duration: 10000 },
    { caption: 'The correct result is Ana and Dev. Say it as: *for each employee, work out the average of their department, and keep the ones above it*.', duration: 9000 },
  ],
  Scene,
});
