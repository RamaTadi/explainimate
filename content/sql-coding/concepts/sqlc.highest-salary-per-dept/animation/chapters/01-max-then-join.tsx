'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each department keeps one tone (HR = warning, IT = info, Sales = accent); success = match, danger = no match.
const FIRST_TRY = `SELECT dept, name, MAX(salary)
FROM employees
GROUP BY dept;`;
const QUERY = `SELECT e.dept, e.name, e.salary
FROM employees e
JOIN (
  SELECT dept, MAX(salary) AS top_salary
  FROM employees
  GROUP BY dept
) m ON e.dept = m.dept AND e.salary = m.top_salary
ORDER BY e.dept, e.name;`;

type Emp = readonly [name: string, dept: string, salary: number];
const STORED: Emp[] = [
  ['Ana', 'Sales', 4000],
  ['Ben', 'IT', 9000],
  ['Cara', 'Sales', 6000],
  ['Dev', 'IT', 7000],
  ['Eli', 'HR', 5000],
  ['Fay', 'Sales', 6000],
];
const pickEmp = (names: string[]) => names.map((n) => STORED.find((e) => e[0] === n)!);
const GROUPED = pickEmp(['Eli', 'Ben', 'Dev', 'Ana', 'Cara', 'Fay']);
const WINNERS = pickEmp(['Eli', 'Ben', 'Cara', 'Fay']);
const TONE: Record<string, Tone> = { HR: 'warning', IT: 'info', Sales: 'accent' };
const MAXES = [
  ['HR', 5000],
  ['IT', 9000],
  ['Sales', 6000],
] as const;

const TY = 420;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EX = 30;
const E_END = EX + 280;
const MX = 400;
const RX = 700;
/** Row in the grouped employees table → row of its department in m. */
const MATCH: readonly (readonly [emp: number, max: number])[] = [
  [0, 0],
  [1, 1],
  [4, 2],
  [5, 2],
];
const TO_M: Point[][] = MATCH.map(([e, m]) => [[E_END - 40, rowY(e)], [MX + 150, rowY(m)]]);
const TO_RESULT: Point[][] = WINNERS.map((_, i) => [[E_END - 40, rowY(MATCH[i]![0])], [E_END + 45, 725], [RX - 30, 725], [RX + 40, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.at(2) ? GROUPED : STORED;

  const tint: Record<number, Tone> = {};
  rows.forEach((e, i) => {
    const won = WINNERS.includes(e);
    if (c.during(2, 3)) tint[i] = TONE[e[1]]!;
    if (s === 4 && e[0] === 'Ana') tint[i] = 'danger';
    if (s === 5) tint[i] = won ? 'success' : 'danger';
    if (s === 6 && won) tint[i] = 'success';
  });
  const maxTint: Record<number, Tone> = c.during(3, 5) ? { 0: TONE.HR!, 1: TONE.IT!, 2: TONE.Sales! } : {};

  return (
    <>
      <SceneTitle>Top earner in each department</SceneTitle>
      <CodeBlock x={30} y={92} w={510} lineH={36} lang="sql" code={FIRST_TRY} highlight={[1]} highlightTone="danger" show={s === 1} title="first try" />
      <CodeBlock x={30} y={92} w={810} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [5, 6], 3: [4], 4: [7], 6: [1, 8] })} show={s !== 1} />

      <Label x={570} y={170} anchor="start" size="sm" weight={650} tone="danger" wrap={390} show={s === 1} delay={0.5}>
        {'ERROR: column "employees.name" must appear in the GROUP BY clause or be used in an aggregate function'}
      </Label>

      <Table
        label="employees e"
        columns={['name', 'dept', 'salary']}
        rows={rows.map((e) => [e[0], e[1], e[2]])}
        rowKeys={rows.map((e) => e[0])}
        x={EX}
        y={TY}
        rowH={RH}
        colW={[90, 90, 100]}
        highlightRows={tint}
        dimRows={s === 4 ? [0, 1, 2, 4, 5] : s === 6 ? [2, 3] : []}
      />
      <Label x={400} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={520} show={s === 0}>
        Goal: for each department, the highest salary and everyone who earns it
      </Label>
      <Label x={400} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={520} show={s === 1} delay={0.8}>
        Sales has three names and one maximum. Which name should the row show?
      </Label>
      <Label x={400} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={520} show={s === 2}>
        One group per department
      </Label>

      <Table
        label="m: one row per dept"
        columns={['dept', 'top_salary']}
        rows={MAXES}
        x={MX}
        y={TY}
        rowH={RH}
        colW={[90, 150]}
        highlightRows={maxTint}
        show={c.at(3)}
        delay={s === 3 ? 1.2 : 0}
      />
      {s === 3 &&
        MATCH.slice(0, 3).map(([e, m]) => (
          <Travel key={m} path={TO_M[m]!} label={String(MAXES[m]![1])} tone={TONE[MAXES[m]![0]]!} delay={0.4 + m * 0.15} duration={0.9} absorb />
        ))}

      <Arrow from={[E_END, rowY(3)]} to={[MX, rowY(2)]} tone="danger" dashed trim={[4, 6]} show={s === 4} delay={0.3} />
      <Label x={MX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="danger" show={s === 4} delay={0.7}>
        4000 is not 6000: no match
      </Label>
      {MATCH.map(([e, m], i) => (
        <Arrow key={e} from={[E_END, rowY(e)]} to={[MX, rowY(m)]} tone="success" trim={[4, 6]} show={s === 5} delay={0.3 + i * 0.25} />
      ))}
      <Label x={MX + 14} y={rowY(4)} anchor="start" size="sm" weight={650} tone="success" wrap={480} show={s === 5} delay={1.3}>
        Cara and Fay both match the Sales maximum
      </Label>

      {s === 6 && WINNERS.map((e, i) => <Travel key={e[0]} path={TO_RESULT[i]!} label={e[0]} tone="success" delay={0.2 + i * 0.15} duration={1.2} absorb />)}
      <Table
        label="result"
        columns={['dept', 'name', 'salary']}
        rows={WINNERS.map((e) => [e[1], e[0], e[2]])}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[85, 85, 100]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }}
        show={s === 6}
        delay={1.3}
      />
    </>
  );
}

export default defineChapter({
  title: 'Find each maximum, then find who earns it',
  steps: [
    { caption: 'Six employees in three departments. For each department we want the **highest salary** and **who earns it**.' },
    {
      caption: 'A common first try puts `name` next to `MAX(salary)`. It fails: a department has several names, and the database will not guess which one to show.',
      duration: 9500,
    },
    { caption: 'So work in two passes. The inner query runs first: `GROUP BY dept` puts rows of the same department together.' },
    { caption: '`MAX(salary)` keeps the biggest salary of each group. Now we have a small table called `m`, with **one row per department**.' },
    { caption: 'Pass two joins the employees back to `m`. Ana is in Sales, but her 4000 is not the Sales maximum of 6000. Both conditions must be true, so she is out.', duration: 9500 },
    {
      caption: 'Eli, Ben, Cara and Fay match on department **and** salary. Cara and Fay share the top Sales salary, so both stay.',
      duration: 9000,
      checkpoint: {
        prompt: 'Cara and Fay both earn 6000, the Sales maximum. How many Sales rows will the join return?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'Each employee row is checked on its own. Cara matches and Fay matches, so both rows are returned.',
      },
    },
    { caption: 'The final result has four rows. Say it as: *get the maximum per department, then join back to find who earns it*.', duration: 7500 },
  ],
  Scene,
});
