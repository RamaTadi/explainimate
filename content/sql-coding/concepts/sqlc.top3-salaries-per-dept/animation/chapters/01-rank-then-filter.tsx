'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: IT = info, Sales = success, accent = the rank being given, warning = a tie, danger = dropped.
const QUERY = `SELECT dept, name, salary
FROM (
  SELECT dept, name, salary,
    DENSE_RANK() OVER (
      PARTITION BY dept ORDER BY salary DESC) AS rnk
  FROM employees
) AS ranked
WHERE rnk <= 3
ORDER BY dept, salary DESC, name;`;

type Emp = readonly [name: string, dept: string, salary: number, rnk: number];
const STORED: Emp[] = [
  ['Ana', 'IT', 8000, 2],
  ['Ben', 'IT', 9000, 1],
  ['Cara', 'Sales', 6000, 1],
  ['Dev', 'IT', 9000, 1],
  ['Eli', 'Sales', 5000, 2],
  ['Gil', 'IT', 7000, 3],
  ['Hal', 'IT', 6000, 4],
];
const pickEmp = (names: string[]) => names.map((n) => STORED.find((e) => e[0] === n)!);
const PARTED = pickEmp(['Ana', 'Ben', 'Dev', 'Gil', 'Hal', 'Cara', 'Eli']);
const SORTED = pickEmp(['Ben', 'Dev', 'Ana', 'Gil', 'Hal', 'Cara', 'Eli']);
const KEPT = SORTED.filter((e) => e[3] <= 3);

const TX = 40;
const TY = 412;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RNK_X = TX + 280 + 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s === 0 ? STORED : s === 1 ? PARTED : s >= 8 ? KEPT : SORTED;
  /** How many sorted rows have their rank by this step (IT = 5 rows, then Sales = 2). */
  const ranked = c.pick({ 0: 0, 3: 2, 4: 5, 5: 7, 8: 0 });

  const tint: Record<number, Tone> = {};
  rows.forEach((e, i) => {
    if (c.during(1, 2) || s === 5) tint[i] = e[1] === 'IT' ? 'info' : 'success';
    if (s === 3 && i < 2) tint[i] = 'warning';
    if (s === 4 && i >= 2 && i < 5) tint[i] = 'accent';
    if (s === 6) tint[i] = e[3] <= 3 ? 'success' : 'danger';
    if (s === 7 && e[0] === 'Gil') tint[i] = 'accent';
    if (s === 8) tint[i] = e[1] === 'IT' ? 'info' : 'success';
  });
  const note = c.pick<string>({
    0: 'Goal: everyone on one of the top 3 salary levels in their department',
    1: 'PARTITION BY dept: two separate groups',
    2: 'ORDER BY salary DESC: highest first, inside each group',
    3: 'Same salary, same rank: both get 1',
    4: 'Next salary, next number.\nNo gaps.',
    5: 'New department, so the ranking starts again at 1',
    6: 'Hal has rank 4: dropped',
    7: '',
    8: 'IT returns 4 people because of the tie. Sales has only 2.',
  });

  return (
    <>
      <SceneTitle>Top 3 salaries in each department</SceneTitle>
      <CodeBlock x={40} y={86} w={830} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5], 3: [4], 6: [8], 7: [4], 8: [1, 9] })} />

      <Table
        label={s === 0 ? 'employees' : s === 8 ? 'result' : 'ranked'}
        columns={s === 0 || s === 8 ? ['dept', 'name', 'salary'] : ['dept', 'name', 'salary', 'rnk']}
        rows={rows.map((e) => (s === 0 || s === 8 ? [e[1], e[0], e[2]] : [e[1], e[0], e[2], '']))}
        rowKeys={rows.map((e) => e[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s === 0 || s === 8 ? [90, 90, 100] : [90, 90, 100, 60]}
        highlightRows={tint}
        dimRows={s === 7 ? [5, 6] : []}
      />
      {SORTED.map((e, i) => (
        <Label key={e[0]} x={RNK_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s === 6 && e[3] > 3 ? 'danger' : 'ink'} show={i < ranked} delay={c.during(3, 5) ? 0.4 + (i - c.pick({ 3: 0, 4: 2, 5: 5 })) * 0.45 : 0} opacity={s === 7 && i > 4 ? 0.3 : 1}>
          {String(e[3])}
        </Label>
      ))}

      <Label x={440} y={rowY(2) + RH / 2} anchor="start" weight={650} tone={s === 6 ? 'danger' : s === 3 ? 'warning' : 'accent'} wrap={500} show={s !== 7}>
        {note}
      </Label>

      <Table
        label="IT with three ranking functions"
        columns={['name', 'ROW_NUMBER', 'RANK', 'DENSE_RANK']}
        rows={[
          ['Ben', 1, 1, 1],
          ['Dev', 2, 1, 1],
          ['Ana', 3, 3, 2],
          ['Gil', 4, 4, 3],
          ['Hal', 5, 5, 4],
        ]}
        x={440}
        y={TY}
        rowH={RH}
        colW={[90, 150, 90, 160]}
        highlightCols={{ 3: 'accent' }}
        show={s === 7}
      />
      <Label x={440} y={rowY(6)} anchor="start" size="sm" weight={650} tone="accent" wrap={545} show={s === 7} delay={0.6}>
        Gil is in the top 3 only with DENSE_RANK
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rank inside each department, then filter',
  steps: [
    { caption: 'Seven employees in two departments. We want everyone who earns one of the **top three salaries** in their own department. Equal salaries share a place.' },
    { caption: 'The inner query runs first. `PARTITION BY dept` splits the rows into one group per department. No rows are merged or lost.' },
    { caption: '`ORDER BY salary DESC` sorts each group from the highest salary down.' },
    { caption: '`DENSE_RANK` now numbers the salaries. Ben and Dev both earn 9000, so they **share rank 1**.' },
    {
      caption: 'Ana gets rank **2**, Gil 3 and Hal 4. After a tie, `DENSE_RANK` goes on with the very next number.',
      duration: 8000,
      checkpoint: {
        prompt: 'Ben and Dev share rank 1. Which rank does `DENSE_RANK` give Ana, who earns 8000?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: '"Dense" means no gaps: the next different salary gets the next number, 2. The function RANK would jump to 3.',
      },
    },
    { caption: 'Sales is a new partition, so the ranking **starts again at 1**.' },
    { caption: 'The outer query keeps `rnk <= 3`. Hal has rank 4, so that row is dropped. This filter must be outside, because `WHERE` runs before ranks exist.', duration: 9500 },
    {
      caption: 'Why not another function? `ROW_NUMBER` splits the tie and `RANK` leaves a gap after it. Both give Gil a 4, and the third-highest salary would be missing.',
      duration: 11000,
    },
    { caption: 'The final result: four people from IT and two from Sales. Say it as: *dense-rank salaries inside each department, then keep ranks up to 3*.', duration: 8500 },
  ],
  Scene,
});
