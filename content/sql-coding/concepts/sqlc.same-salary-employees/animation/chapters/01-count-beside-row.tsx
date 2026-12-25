'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = the 5000 group, warning = the 6000 group, success = the 7000 group, accent = the count, danger = dropped or repeated.
const QUERY = `SELECT name, salary
FROM (
  SELECT name, salary,
    COUNT(*) OVER (PARTITION BY salary) AS same_pay
  FROM employees
) AS counted
WHERE same_pay > 1
ORDER BY salary, name;`;
const JOIN = `SELECT a.name, a.salary
FROM employees a
JOIN employees b
  ON a.salary = b.salary
 AND a.id <> b.id;`;

type Emp = readonly [name: string, salary: number, samePay: number];
const STORED: Emp[] = [
  ['Ana', 5000, 3],
  ['Ben', 7000, 2],
  ['Cara', 5000, 3],
  ['Dev', 6000, 1],
  ['Eli', 7000, 2],
  ['Fay', 5000, 3],
];
const SORTED = [0, 2, 5, 3, 1, 4].map((i) => STORED[i]!);
const KEPT = SORTED.filter((e) => e[2] > 1);
const JOINED = [
  ['Ana', 'Cara'],
  ['Ana', 'Fay'],
  ['Cara', 'Ana'],
  ['Cara', 'Fay'],
  ['Fay', 'Ana'],
  ['Fay', 'Cara'],
  ['Ben', 'Eli'],
  ['Eli', 'Ben'],
] as const;

const TX = 40;
const TY = 418;
const RH = 42;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const CX = TX + 230;
const GROUPS: { rows: number[]; count: number; tone: Tone; step: number }[] = [
  { rows: [0, 1, 2], count: 3, tone: 'info', step: 2 },
  { rows: [3], count: 1, tone: 'warning', step: 3 },
  { rows: [4, 5], count: 2, tone: 'success', step: 3 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 6;
  const rows = s === 0 ? STORED : final ? KEPT : SORTED;
  const tint: Record<number, Tone> = {};
  if (s === 1) GROUPS.forEach((g) => g.rows.forEach((r) => (tint[r] = g.tone)));
  if (s === 2) [0, 1, 2].forEach((r) => (tint[r] = 'info'));
  if (s === 3) GROUPS.slice(1).forEach((g) => g.rows.forEach((r) => (tint[r] = g.tone)));
  if (s === 4) rows.forEach((e, i) => (tint[i] = e[2] > 1 ? 'success' : 'danger'));
  if (final) rows.forEach((_, i) => (tint[i] = 'success'));
  const note = c.pick<string>({
    0: 'Whose salary does somebody else earn too?',
    1: 'One group for each salary. Every row is still there.',
    2: 'COUNT(*) = 3',
    3: 'One person with 6000.\nTwo people with 7000.',
    4: 'Dev is alone in the 6000 group: dropped',
    5: '',
    6: 'Everyone who shares a salary, once each',
  });

  return (
    <>
      <SceneTitle>{s === 5 ? 'The trap: a self-join repeats people' : 'Who earns the same salary?'}</SceneTitle>
      <CodeBlock x={40} y={90} w={s === 5 ? 560 : 830} lineH={32} lang="sql" code={s === 5 ? JOIN : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 4: [7], 5: [3, 4, 5], 6: [1, 8] })} highlightTone={s === 5 ? 'danger' : 'accent'} />

      <Table
        label={s === 0 ? 'employees' : final ? 'result' : 'counted'}
        columns={s === 0 || final ? ['name', 'salary'] : ['name', 'salary', 'same_pay']}
        rows={rows.map((e) => (s === 0 || final ? [e[0], e[1]] : [e[0], e[1], '']))}
        rowKeys={rows.map((e) => e[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s === 0 || final ? [100, 110] : [100, 110, 130]}
        highlightRows={tint}
        show={s !== 5}
      />
      {GROUPS.flatMap((g) =>
        g.rows.map((r) => (
          <Label key={`c${r}`} x={CX} y={rowY(r)} anchor="start" size="sm" mono weight={700} tone={s === 4 && g.count === 1 ? 'danger' : 'ink'} show={s >= g.step && s <= 4} delay={s === g.step ? 1.9 : 0}>
            {String(g.count)}
          </Label>
        )),
      )}
      {GROUPS.filter((g) => g.step === s).flatMap((g, n) =>
        g.rows.map((r) => (
          <Travel key={`${s}t${r}`} path={[[540, rowY(g.rows[0]!) + ((g.rows.length - 1) * RH) / 2], [CX + 8, rowY(r)]]} label={String(g.count)} tone={g.tone} delay={0.7 + n * 0.2} duration={1} absorb />
        )),
      )}

      <Label key={`n${s}`} x={600} y={s === 2 ? rowY(1) : rowY(2) + RH / 2} anchor="start" weight={650} tone={s === 4 ? 'danger' : s === 2 ? 'info' : final ? 'success' : 'accent'} wrap={note.includes('\n') ? undefined : 360} show={s !== 5} delay={0.2}>
        {note}
      </Label>

      <Table label="joined rows" columns={['a.name', 'b.name']} rows={JOINED} x={640} y={150} rowH={RH} colW={[130, 130]} highlightRows={Object.fromEntries(JOINED.map((_, i) => [i, i < 2 ? 'accent' : i < 4 ? 'warning' : i < 6 ? 'info' : 'success']))} show={s === 5} delay={0.4} stagger={0.12} />
      <Label x={40} y={430} anchor="start" weight={650} tone="danger" wrap={520} show={s === 5} delay={1.8}>
        Three people earn 5000, so each of them finds two partners and appears twice
      </Label>
      <Label x={40} y={560} anchor="start" size="sm" tone="muted" wrap={540} show={s === 5} delay={2.4}>
        SELECT DISTINCT a.id, a.name, a.salary would remove the repeats
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'List employees who share a salary with someone else',
  steps: [
    { caption: 'Six employees. We want everyone whose salary is **also earned by another person**.' },
    { caption: '`PARTITION BY salary` puts equal salaries into one group. The rows are not merged, so we keep every name.' },
    {
      caption: '`COUNT(*)` counts the rows of a group and writes the answer **beside each row** of it. Three people earn 5000, so all three get 3.',
      duration: 9000,
      checkpoint: {
        prompt: 'Ana, Cara and Fay all earn 5000. What does `COUNT(*) OVER (PARTITION BY salary)` put on Ana’s row?',
        options: ['1', '2', '3'],
        answer: 2,
        explanation: 'It counts all rows in the group, including Ana’s own row: 3.',
      },
    },
    { caption: 'The same for the other groups: 1 beside Dev, and 2 beside Ben and Eli.' },
    { caption: 'The outer query keeps `same_pay > 1`. The count includes the person themselves, so 1 means "nobody else". Dev is dropped.', duration: 8500 },
    { caption: 'Another way is to join the table to itself. But this returns one row for **each partner**: 8 rows for 5 people. You must add `DISTINCT` to remove the repeats.', duration: 10500 },
    { caption: 'Five people share a salary. Say it as: *I count the rows per salary with a window function and keep the counts above 1*.', duration: 8500 },
  ],
  Scene,
});
