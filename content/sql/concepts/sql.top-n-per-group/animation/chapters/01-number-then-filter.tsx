'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Emp = readonly [number, string, string, number];
const EMP: Emp[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
  [6, 'Fay', 'Sales', 5000],
];
const byId = (ids: number[]) => ids.map((id) => EMP.find((e) => e[0] === id)!);
const BY_SALARY = byId([4, 2, 6, 3, 1, 5]);
const GROUPED = byId([5, 4, 2, 6, 3, 1]);
const RN: Record<number, number> = { 5: 1, 4: 1, 2: 2, 6: 1, 3: 2, 1: 3 };
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };

const Q_LIMIT = `SELECT name, dept, salary
FROM employees
ORDER BY salary DESC
LIMIT 2;`;
const Q_RANK = `SELECT name, dept, salary,
  ROW_NUMBER() OVER (
    PARTITION BY dept
    ORDER BY salary DESC) AS rn
FROM employees;`;
const Q_WHERE = `SELECT name, dept, salary
FROM employees
WHERE ROW_NUMBER() OVER (
    PARTITION BY dept
    ORDER BY salary DESC) <= 2;`;
const Q_FULL = `SELECT name, dept, salary
FROM (
  SELECT name, dept, salary,
    ROW_NUMBER() OVER (
      PARTITION BY dept
      ORDER BY salary DESC) AS rn
  FROM employees
) AS ranked
WHERE rn <= 2;`;

const TX = 600;
const TY = 160;
const RH = 46;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_LIMIT, 2: Q_RANK, 3: Q_WHERE, 4: Q_FULL });
  const highlight = c.pick<number[]>({ 0: [], 1: [3, 4], 2: [2, 3, 4], 3: [3, 4, 5], 4: [9], 5: [2, 8], 6: [], 7: [] });

  const withRn = c.during(2, 5);
  let base: Emp[] = EMP;
  if (s === 1) base = BY_SALARY;
  if (c.during(2, 5)) base = GROUPED;
  if (s === 5) base = GROUPED.filter((e) => (RN[e[0]] ?? 9) <= 2);
  const rows = base.map((e) => (withRn ? [e[1], e[2], e[3], RN[e[0]] ?? 0] : [e[1], e[2], e[3]]));
  const tint: Record<number, Tone> = {};
  base.forEach((e, i) => {
    if (s === 1 && i < 2) tint[i] = 'danger';
    if (s === 2 || s === 3) tint[i] = TONE[e[2]] ?? 'muted';
    if (s === 4) tint[i] = (RN[e[0]] ?? 9) <= 2 ? 'success' : 'danger';
    if (s === 5) tint[i] = 'success';
  });

  return (
    <>
      <SceneTitle sub="number the rows inside each group, then keep numbers 1..N">Top-N per group</SceneTitle>

      <CodeBlock x={20} y={130} w={560} lineH={34} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 5)} />

      <Table
        columns={withRn ? ['name', 'dept', 'salary', 'rn'] : ['name', 'dept', 'salary']}
        rows={rows}
        rowKeys={base.map((e) => e[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={withRn ? [80, 100, 100, 60] : [90, 110, 110]}
        label={s === 5 ? 'result (temporary)' : 'employees (stored table)'}
        highlightRows={tint}
        highlightCols={s === 2 ? { 3: 'accent' } : {}}
        show={s <= 5}
      />

      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="muted" wrap={360} show={s === 0}>
        goal: the 2 highest-paid people in EACH department
      </Label>
      <Label x={20} y={340} anchor="start" size="sm" tone="danger" weight={650} wrap={540} show={s === 1}>
        LIMIT 2 keeps 2 rows in total: Di and Ben, both IT. Sales and HR are missing.
      </Label>
      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="accent" weight={650} wrap={360} show={s === 2}>
        numbering restarts at 1 in every department
      </Label>
      <Label x={20} y={650} anchor="start" size="sm" tone="danger" mono weight={650} wrap={940} show={s === 3}>
        ERROR: window functions are not allowed in WHERE
      </Label>
      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="danger" weight={650} wrap={360} show={s === 4}>
        Ana is number 3 in Sales: dropped
      </Label>
      <Label x={TX} y={TY + RH * 6 + 70} anchor="start" size="sm" tone="muted" wrap={360} show={s === 5}>
        HR has only Eve: a group smaller than N returns all its rows
      </Label>

      <Table
        columns={['name', 'salary', 'ROW_NUMBER', 'DENSE_RANK']}
        rows={[
          ['Fay', 5000, 1, 1],
          ['Cy', 4000, 2, 2],
          ['Ana', 4000, 3, 2],
        ]}
        x={130}
        y={240}
        rowH={RH}
        colW={[110, 130, 190, 190]}
        label="Sales, if Ana also earned 4000"
        highlightRows={{ 1: 'warning', 2: 'warning' }}
        highlightCols={{ 2: 'danger', 3: 'success' }}
        show={s === 6}
      />
      <Label x={130} y={500} anchor="start" size="sm" tone="danger" weight={650} wrap={740} show={s === 6}>
        ROW_NUMBER: Cy or Ana gets 3 and is dropped, and which one is arbitrary
      </Label>
      <Label x={130} y={590} anchor="start" size="sm" tone="success" weight={650} wrap={740} show={s === 6}>
        DENSE_RANK: both tied people get 2, so rn &lt;= 2 keeps both
      </Label>

      <Label x={500} y={440} size="md" tone="accent" weight={650} wrap={860} show={s === 7}>
        ROW_NUMBER() OVER (PARTITION BY group ORDER BY value DESC) in a subquery, then WHERE rn &lt;= N outside.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Number inside each group, then filter',
  steps: [
    { caption: 'Six employees in three departments. The task: the **two highest-paid people in each department**.' },
    { caption: 'The first try, `ORDER BY salary DESC LIMIT 2`, sorts the **whole table** and keeps two rows in total. Both are in IT; Sales and HR vanish. LIMIT is per query, not per group.', duration: 8000 },
    { caption: '`ROW_NUMBER()` with `PARTITION BY dept` numbers the rows **inside each department**, and `ORDER BY salary DESC` gives the best-paid person number 1. Every department starts again at 1.', duration: 8500 },
    { caption: 'Now keep numbers 1 and 2. Filtering in `WHERE` fails: WHERE runs **before** window functions are computed, so the number does not exist yet.', duration: 7500 },
    {
      caption: 'So compute `rn` in a **subquery** and filter outside with `WHERE rn <= 2`. Numbers 1 and 2 of every department pass; Ana, number 3 in Sales, does not.',
      duration: 8000,
      checkpoint: {
        prompt: 'Sales has 3 people, IT has 2 and HR has 1. How many rows does WHERE rn <= 2 return?',
        options: ['2', '5', '6'],
        answer: 1,
        explanation: 'Two from Sales, two from IT and the only one in HR: 5 rows. Only Ana (rn 3) is dropped.',
      },
    },
    { caption: 'The result: the top two of every department. HR has only Eve, so it returns one row: a group smaller than N simply returns all its rows.' },
    { caption: '**Ties** are the follow-up question. If Cy and Ana both earn 4000, ROW_NUMBER still numbers them 2 and 3 and drops one arbitrarily. Add a tiebreaker (`ORDER BY salary DESC, id`) or use `DENSE_RANK` to keep both.', duration: 9500 },
    { caption: 'The interview line: number rows inside each group with **ROW_NUMBER over PARTITION BY**, filter `rn <= N` in an outer query, and say how you handle ties.' },
  ],
  Scene,
});
