'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each department keeps one tone (HR = warning, IT = info, Legal = accent); danger = the trap.
const QUERY = `SELECT d.name AS dept,
  COUNT(e.id) AS headcount,
  ROUND(AVG(e.salary)) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`;

const DEPTS = [
  [1, 'HR'],
  [2, 'IT'],
  [3, 'Legal'],
] as const;
const EMPS = [
  [11, 'Ana', 2, 6000],
  [12, 'Ben', 1, 4000],
  [13, 'Cara', 2, 8000],
  [14, 'Dev', 1, 5000],
  [15, 'Eli', 2, 7000],
] as const;
const JOINED = [
  ['HR', 12, 4000],
  ['HR', 14, 5000],
  ['IT', 11, 6000],
  ['IT', 13, 8000],
  ['IT', 15, 7000],
  ['Legal', null, null],
] as const;
const NAMES = ['HR', 'IT', 'Legal'];
const TONES: Tone[] = ['warning', 'info', 'accent'];
const COUNTS = ['2', '3', '0'];
const AVGS = ['4500', '7000', 'NULL'];

const TX = 40;
const TY = 388;
const RH = 47;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EX = 400;
const RX = 500;
const COL = [100, 140, 160];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const joined = s >= 2;
  const tint: Record<number, Tone> = {};
  JOINED.forEach((r, i) => {
    if (c.during(3, 5)) tint[i] = TONES[NAMES.indexOf(r[0])]!;
    if (s === 2 && i === 5) tint[i] = 'accent';
    if (s === 6 && i === 5) tint[i] = 'danger';
  });
  const deptTint: Record<number, Tone> = s === 1 ? { 0: TONES[0]!, 1: TONES[1]!, 2: TONES[2]! } : {};
  const empTint: Record<number, Tone> = {};
  if (s === 1) EMPS.forEach((e, i) => (empTint[i] = TONES[e[2] - 1]!));
  const to = (i: number): Point[] => {
    const d = NAMES.indexOf(JOINED[i]![0]);
    return s === 4 ? [[TX + 190, rowY(i)], [RX + 140, rowY(d)]] : [[TX + 290, rowY(i)], [RX + 280, rowY(d)]];
  };

  return (
    <>
      <SceneTitle>Headcount, including empty departments</SceneTitle>
      <CodeBlock x={40} y={90} w={690} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 3: [6], 4: [2], 5: [3], 6: [2], 7: [] })} highlightTone={s === 6 ? 'danger' : 'accent'} />

      <Table label="departments d" columns={['id', 'name']} rows={DEPTS} x={TX} y={TY} rowH={RH} colW={[60, 110]} highlightRows={deptTint} show={!joined} />
      <Table label="employees e" columns={['id', 'name', 'dept_id', 'salary']} rows={EMPS} x={EX} y={TY} rowH={RH} colW={[70, 100, 110, 100]} highlightRows={empTint} show={!joined} />
      {EMPS.map((e, i) => (
        <Arrow key={e[0]} from={[TX + 170, rowY(e[2] - 1)]} to={[EX, rowY(i)]} tone={TONES[e[2] - 1]!} trim={[4, 6]} show={s === 1} delay={0.3 + i * 0.25} />
      ))}
      <Label x={TX} y={rowY(3) + 10} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 1} delay={1.8}>
        Legal has no match
      </Label>

      <Table label="after LEFT JOIN" columns={['d.name', 'e.id', 'e.salary']} rows={JOINED} x={TX} y={TY} rowH={RH} colW={[110, 100, 130]} highlightRows={tint} show={joined} />
      <Table label={s === 7 ? 'result' : 'one row per dept'} columns={['dept', 'headcount', 'avg_salary']} rows={NAMES.map((n) => [n, '', ''])} x={RX} y={TY} rowH={RH} colW={COL} highlightRows={s === 7 ? { 2: 'accent' } : {}} show={s >= 4} />
      {NAMES.map((n, i) => (
        <Label key={`${n}-c`} x={RX + 114} y={rowY(i)} anchor="start" size="sm" mono weight={700} show={s >= 4 && !(s === 6 && i === 2)} delay={s === 4 ? 1.4 + i * 0.3 : 0}>
          {COUNTS[i]!}
        </Label>
      ))}
      {NAMES.map((n, i) => (
        <Label key={`${n}-a`} x={RX + 254} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={i === 2 ? 'muted' : 'ink'} show={s >= 5} delay={s === 5 ? 1.4 + i * 0.3 : 0}>
          {AVGS[i]!}
        </Label>
      ))}
      <Label x={RX + 114} y={rowY(2)} anchor="start" size="sm" mono weight={700} tone="danger" show={s === 6} delay={1.4}>
        1
      </Label>
      {c.during(4, 5) &&
        JOINED.map((r, i) =>
          r[1] === null ? null : <Travel key={`${s}-${r[1]}`} path={to(i)} label={s === 4 ? '+1' : String(r[2])} tone={TONES[NAMES.indexOf(r[0])]!} delay={0.3 + NAMES.indexOf(r[0]) * 0.3} duration={1} absorb />,
        )}
      {s === 6 && <Travel path={[[TX + 190, rowY(5)], [RX + 140, rowY(2)]]} label="+1" tone="danger" delay={0.3} duration={1} absorb />}

      <Label x={RX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="accent" wrap={460} show={s === 2} delay={0.6}>
        Legal stays, with NULL for the missing employee
      </Label>
      <Label x={RX} y={rowY(4) + 10} anchor="start" size="sm" weight={650} tone="accent" wrap={460} show={s === 4} delay={2.2}>
        NULL is not counted, so Legal gets 0
      </Label>
      <Label x={RX} y={rowY(4) + 10} anchor="start" size="sm" weight={650} tone="danger" wrap={460} show={s === 6} delay={1.8}>
        COUNT(*) counts the NULL row as a person
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep every department, then count',
  steps: [
    { caption: 'Three departments and five employees. We want the headcount and the average salary for **every** department, even one with nobody in it.' },
    { caption: 'Each employee is matched to a department by its id. HR has two matches, IT has three, and **Legal has none**.', duration: 8000 },
    { caption: '`LEFT JOIN` keeps every row of the left table. Legal stays, and its employee columns are filled with **NULL** ("no value").' },
    { caption: '`GROUP BY` puts the rows of each department into one group. Legal is a group with a single row.' },
    {
      caption: '`COUNT(e.id)` counts employee ids that are not NULL: 2 for HR, 3 for IT and **0** for Legal.',
      duration: 8500,
      checkpoint: {
        prompt: 'Legal has one row, and its `e.id` is NULL. What does `COUNT(e.id)` return for Legal?',
        options: ['1', '0', 'NULL'],
        answer: 1,
        explanation: 'COUNT of a column skips NULLs. With nothing to count, it returns 0, not NULL.',
      },
    },
    { caption: '`AVG` also skips NULLs. HR averages 4500 and IT 7000. Legal has no salaries at all, so its average is **NULL**, meaning unknown.', duration: 8500 },
    { caption: 'The trap is `COUNT(*)`. It counts **rows**, and the row that `LEFT JOIN` kept for Legal is a row. An empty department would show 1 person.', duration: 9500 },
    { caption: 'The final result has all three departments. Say it as: *start from departments, left join, and count the employee id*.' },
  ],
  Scene,
});
