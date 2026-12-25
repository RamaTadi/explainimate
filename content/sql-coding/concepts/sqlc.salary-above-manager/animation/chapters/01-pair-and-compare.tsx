'use client';
import { CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the employee (e), info = the manager (m), success = earns more, danger = not kept / trap.
const query = (on: string) => `SELECT e.name, e.salary, m.salary AS manager_salary
FROM employee e
JOIN employee m ON ${on}
WHERE e.salary > m.salary
ORDER BY e.name;`;

const EMPS = [
  [1, 'Ana', 9000, null],
  [2, 'Ben', 6000, 1],
  [3, 'Cara', 9500, 1],
  [4, 'Dev', 6500, 2],
  [5, 'Eli', 6000, 2],
] as const;
/** Step → [employee row, manager row, verdict]. */
const PAIRS: Record<number, readonly [e: number, m: number, verdict: string, keep: boolean]> = {
  1: [1, 0, '6000 > 9000: no', false],
  2: [2, 0, '9500 > 9000: yes', true],
  3: [3, 1, '6500 > 6000: yes', true],
  4: [4, 1, '6000 > 6000: no', false],
  6: [0, 1, 'returns Ana: wrong!', false],
};
const RESULT = [
  ['Cara', 9500, 9000],
  ['Dev', 6500, 6000],
] as const;

const TX = 40;
const TY = 375;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const BX = 480;
const RY = 590;
const resY = (i: number) => RY + 42 * (i + 1) + 21;
const TO_RESULT: Point[][] = RESULT.map((_, i) => [[BX + 380, 510], [BX + 50, resY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = PAIRS[s];
  const found = c.pick({ 0: 0, 2: 1, 3: 2 });
  const tint: Record<number, Tone> = {};
  if (pair) {
    tint[pair[0]] = s === 6 ? 'danger' : 'accent';
    tint[pair[1]] = 'info';
  }
  if (s === 5) tint[0] = 'danger';
  if (s === 7) {
    tint[2] = 'success';
    tint[3] = 'success';
  }

  return (
    <>
      <SceneTitle>Paid more than your manager</SceneTitle>
      <CodeBlock x={40} y={92} w={800} lineH={38} lang="sql" code={query(s === 6 ? 'e.id = m.manager_id' : 'e.manager_id = m.id')} focus highlightTone={s === 6 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 5: [3], 7: [1, 5] })} />

      <Table label="employee" columns={['id', 'name', 'salary', 'manager_id']} rows={EMPS.map((e) => [...e])} x={TX} y={TY} rowH={RH} colW={[50, 80, 95, 150]} highlightRows={tint} />

      {pair && (
        <>
          <Meter key={`e${s}`} x={BX} y={412} w={400} h={20} value={EMPS[pair[0]]![2] / 10000} tone={s === 6 ? 'danger' : 'accent'} label={`e: ${EMPS[pair[0]]![1]}`} valueLabel={String(EMPS[pair[0]]![2])} delay={0.3} duration={0.9} />
          <Meter key={`m${s}`} x={BX} y={472} w={400} h={20} value={EMPS[pair[1]]![2] / 10000} tone="info" label={`m: ${EMPS[pair[1]]![1]}`} valueLabel={String(EMPS[pair[1]]![2])} delay={0.3} duration={0.9} />
        </>
      )}
      <Label key={`v${s}`} x={BX} y={524} anchor="start" size="sm" mono weight={700} tone={pair?.[3] ? 'success' : 'danger'} show={!!pair} delay={1.3}>
        {pair?.[2] ?? ''}
      </Label>

      <Label x={BX} y={rowY(1)} anchor="start" size="sm" tone="muted" wrap={450} show={s === 0}>
        Goal: compare each salary with the salary of that person’s direct manager
      </Label>
      <Label x={BX} y={460} anchor="start" size="sm" weight={650} tone="danger" wrap={450} show={s === 5} delay={0.4}>
        manager_id is NULL: no pair, so Ana is left out
      </Label>

      <Table
        label="result"
        columns={['name', 'salary', 'manager_salary']}
        rows={RESULT.slice(0, found).map((r) => [...r])}
        rowKeys={RESULT.slice(0, found).map((r) => r[0])}
        x={BX}
        y={RY}
        rowH={42}
        colW={[90, 100, 200]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={c.at(2) && s !== 6}
        delay={c.during(2, 3) ? 2.4 : 0}
      />
      {c.during(2, 3) && <Travel key={s} path={TO_RESULT[found - 1]!} label={RESULT[found - 1]![0]} tone="success" delay={1.7} duration={0.7} absorb />}
      <Label x={BX} y={630} anchor="start" size="sm" weight={650} tone="danger" wrap={450} show={s === 6} delay={1.6}>
        Now e is the manager and m is the employee
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find employees who earn more than their manager',
  steps: [
    { caption: 'Each row has a salary and the id of the direct manager. Who earns **more than their own manager**? The two salaries are in different rows of the same table.' },
    { caption: 'We join the table to itself: `e` is the employee and `m` is the manager. Ben is paired with Ana. 6000 is not more than 9000, so Ben is out.', duration: 9500 },
    { caption: 'Cara is also paired with Ana. 9500 is more than 9000, so Cara goes into the result.' },
    {
      caption: 'Dev is paired with Ben, the direct manager, and earns more than Ben. Dev is **in**, even though Ana earns more than both.',
      duration: 9000,
      checkpoint: {
        prompt: 'Dev earns 6500. Dev’s manager Ben earns 6000, and Ana, Ben’s manager, earns 9000. Is Dev in the result?',
        options: ['Yes', 'No'],
        answer: 0,
        explanation: 'The query compares each person only with their direct manager, and 6500 is more than 6000.',
      },
    },
    { caption: 'Eli earns exactly the same as Ben. `>` means strictly more, so a tie is not enough.' },
    { caption: 'Ana has no manager, so the `JOIN` finds no pair. That is fine here, because there is no salary to compare with.' },
    { caption: 'The trap is turning the join around. With `e.id = m.manager_id`, `e` becomes the manager, and the query returns Ana for earning more than Ben. Check which side is which.', duration: 11000 },
    { caption: 'The final result: Cara and Dev. Say it as: *pair every employee with their manager using a self join, then compare the two salaries*.', duration: 9000 },
  ],
  Scene,
});
