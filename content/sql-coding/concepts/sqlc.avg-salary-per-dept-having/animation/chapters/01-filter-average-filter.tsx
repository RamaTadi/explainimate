'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each department keeps one tone (HR = warning, IT = info, Sales = accent); danger = removed, success = kept.
const QUERY = `SELECT dept, ROUND(AVG(salary)) AS avg_salary
FROM employees
WHERE hire_date < '2024-01-01'
GROUP BY dept
HAVING AVG(salary) > 5000
ORDER BY dept;`;

type Emp = readonly [name: string, dept: string, hired: string, salary: number];
const STORED: Emp[] = [
  ['Ana', 'IT', '2021-03-01', 6000],
  ['Ben', 'IT', '2022-07-01', 7000],
  ['Cara', 'IT', '2025-02-01', 2000],
  ['Dev', 'Sales', '2020-05-01', 4000],
  ['Eli', 'Sales', '2023-09-01', 5000],
  ['Fay', 'Sales', '2024-06-01', 9000],
  ['Gil', 'HR', '2019-01-01', 5500],
];
const pick = (names: string[]) => names.map((n) => STORED.find((e) => e[0] === n)!);
const EARLY = pick(['Gil', 'Ana', 'Ben', 'Dev', 'Eli']);
const ALL = pick(['Gil', 'Ana', 'Ben', 'Cara', 'Dev', 'Eli', 'Fay']);
const TONE: Record<string, Tone> = { HR: 'warning', IT: 'info', Sales: 'accent' };
const DEPTS = ['HR', 'IT', 'Sales'];
const AVG = ['5500', '6500', '4500'];
const AVG_ALL = ['5500', '5000', '6000'];

const TX = 40;
const TY = 376;
const RH = 43;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const GX = 640;
const VX = GX + 100;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 1 ? STORED : s === 6 ? ALL : EARLY;
  const tint: Record<number, Tone> = {};
  rows.forEach((e, i) => {
    if (s === 1 && e[2] >= '2024') tint[i] = 'danger';
    if (c.during(2, 3)) tint[i] = TONE[e[1]]!;
    if (s === 6) tint[i] = e[2] >= '2024' ? 'danger' : TONE[e[1]]!;
  });
  const final = s === 5 || s === 7;
  const depts = final ? ['HR', 'IT'] : DEPTS;
  const vals = s === 6 ? AVG_ALL : AVG;
  const groupTint: Record<number, Tone> = s === 3 ? { 0: 'warning', 1: 'info', 2: 'accent' } : s === 4 ? { 0: 'success', 1: 'success', 2: 'danger' } : s === 6 ? { 0: 'success', 1: 'danger', 2: 'success' } : final ? { 0: 'success', 1: 'success' } : {};
  const fly = (i: number, d: number): Point[] => [[TX + 375, rowY(i)], [VX + 40, rowY(d)]];

  return (
    <>
      <SceneTitle>Average salary of earlier hires</SceneTitle>
      <CodeBlock x={40} y={90} w={720} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [1], 4: [5], 5: [6], 6: [3], 7: [] })} highlightTone={s === 6 ? 'danger' : 'accent'} />

      <Table label={s <= 1 ? 'employees' : s === 6 ? 'all rows, no WHERE' : 'rows left after WHERE'} columns={['name', 'dept', 'hire_date', 'salary']} rows={rows.map((e) => [...e])} rowKeys={rows.map((e) => e[0])} x={TX} y={TY} rowH={RH} colW={[85, 90, 170, 90]} highlightRows={tint} />

      <Table label={s === 6 ? 'wrong averages' : final ? 'result' : 'one row per dept'} columns={['dept', 'avg_salary']} rows={depts.map((d) => [d, ''])} rowKeys={depts} x={GX} y={TY} rowH={RH} colW={[100, 160]} highlightRows={groupTint} show={s >= 3} />
      {depts.map((d, i) => (
        <Label key={`${d}-${s === 6 ? 'all' : 'early'}`} x={VX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} show={s >= 3} delay={s === 3 || s === 6 ? 1.5 + i * 0.35 : 0}>
          {vals[i]!}
        </Label>
      ))}
      {(s === 3 || s === 6) &&
        rows.map((e, i) => (
          <Travel key={`${s}-${e[0]}`} path={fly(i, DEPTS.indexOf(e[1]))} label={String(e[3])} tone={TONE[e[1]]!} delay={0.3 + DEPTS.indexOf(e[1]) * 0.35} duration={1} absorb />
        ))}

      <Label x={GX - 100} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={410} show={s === 0}>
        Goal: average salary of people hired before 2024, only where it is above 5000
      </Label>
      <Label x={GX - 100} y={rowY(2)} anchor="start" size="sm" weight={650} tone="danger" wrap={410} show={s === 1} delay={0.6}>
        Cara and Fay were hired in 2024 or later
      </Label>
      <Label x={GX - 100} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={410} show={s === 2}>
        Three groups: HR has 1 person, IT has 2, Sales has 2
      </Label>
      <Label x={GX - 100} y={rowY(4) + 10} anchor="start" size="sm" weight={650} tone="danger" wrap={440} show={s === 4} delay={0.5}>
        4500 is not above 5000
      </Label>
      <Label x={GX - 100} y={rowY(5)} anchor="start" size="sm" weight={650} tone="danger" wrap={440} show={s === 6} delay={2.8}>
        IT is lost and Sales gets in: the wrong departments
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filter rows, average, filter groups',
  steps: [
    { caption: 'Seven employees with their hire dates. We want the average salary per department for people hired **before 2024**, and only averages above 5000.' },
    { caption: '`WHERE` runs first and tests each row. Cara and Fay were hired too late, so both rows are removed.' },
    { caption: '`GROUP BY dept` puts the five rows that are left into one group per department.' },
    { caption: '`AVG` now uses only the rows in each group. IT is (6000 + 7000) / 2 = **6500**. Sales is (4000 + 5000) / 2 = **4500**.', duration: 9000 },
    { caption: '`HAVING` tests each **group**. HR and IT are above 5000. Sales is not, so it is dropped.' },
    { caption: 'The result has two departments, sorted by name.' },
    {
      caption: 'Without `WHERE`, Cara pulls IT down to 5000 and Fay lifts Sales to 6000. The query then returns HR and **Sales**. The filter changes the averages themselves.',
      duration: 11000,
      checkpoint: {
        prompt: 'We forget the `WHERE` line. Cara (IT, 2000) and Fay (Sales, 9000) are now included. What happens?',
        options: ['The same result', 'IT drops out and Sales gets in', 'All three departments pass'],
        answer: 1,
        explanation: 'IT becomes 15000 / 3 = 5000, which is not above 5000. Sales becomes 18000 / 3 = 6000, which is.',
      },
    },
    { caption: 'The correct answer is HR and IT. Say it as: *WHERE decides who goes into the average, HAVING decides which averages I keep*.' },
  ],
  Scene,
});
