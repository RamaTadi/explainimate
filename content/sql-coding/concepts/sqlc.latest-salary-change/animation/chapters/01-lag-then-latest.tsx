'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = the earlier salary that is read, accent = the raise, warning = the row number, success = the current row, danger = the trap.
const QUERY = `WITH steps AS (
  SELECT name, salary,
    salary - LAG(salary) OVER (
      PARTITION BY name ORDER BY from_date) AS raise,
    ROW_NUMBER() OVER (
      PARTITION BY name ORDER BY from_date DESC) AS rn
  FROM salary_history
)
SELECT name, salary, raise FROM steps WHERE rn = 1;`;

type Row = readonly [name: string, salary: number, from: string, raise: string, rn: number];
const ROWS: Row[] = [
  ['Ana', 5000, '2024-01-01', 'NULL', 3],
  ['Ana', 5500, '2025-01-01', '500', 2],
  ['Ana', 6200, '2026-01-01', '700', 1],
  ['Ben', 7000, '2024-06-01', 'NULL', 2],
  ['Ben', 7300, '2025-06-01', '300', 1],
  ['Cara', 4800, '2026-02-01', 'NULL', 1],
];
const STORED = [1, 3, 5, 0, 4, 2];
const LATEST = [2, 4, 5];

const TX = 24;
const TY = 418;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RAISE_X = TX + 86 + 96 + 166 + 14;
const RN_X = RAISE_X + 96;
const SAL_X = TX + 86 + 42;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const final = s === 7;
  const order = s === 0 ? STORED : trap || final ? LATEST : [0, 1, 2, 3, 4, 5];
  const work = c.during(1, 5);

  const tint: Record<number, Tone> = {};
  if (s === 1) order.forEach((r, i) => (tint[i] = r < 3 ? 'info' : r < 5 ? 'warning' : 'success'));
  if (s === 2) [0, 1, 2].forEach((i) => (tint[i] = 'accent'));
  if (s === 3) [3, 4, 5].forEach((i) => (tint[i] = 'accent'));
  if (s === 5) order.forEach((r, i) => (tint[i] = ROWS[r]![4] === 1 ? 'success' : 'danger'));
  if (final) LATEST.forEach((_, i) => (tint[i] = 'success'));
  const hops = s === 2 ? [[0, 1], [1, 2]] : s === 3 ? [[3, 4]] : [];
  const cols = work ? ['name', 'salary', 'from_date', 'raise', 'rn'] : final || trap ? ['name', 'salary', 'raise'] : ['name', 'salary', 'from_date'];
  const cells = (r: Row) => (work ? [r[0], r[1], r[2], '', ''] : final ? [r[0], r[1], r[3] === 'NULL' ? null : r[3]] : trap ? [r[0], r[1], ''] : [r[0], r[1], r[2]]);

  return (
    <>
      <SceneTitle>{trap ? 'The trap: filtering before LAG' : 'Current salary and last raise'}</SceneTitle>
      <CodeBlock x={24} y={86} w={856} lineH={29} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3, 4], 4: [5, 6], 5: [9], 6: [3, 9], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table
        key={trap ? 'trap' : 'main'}
        label={s === 0 ? 'salary_history' : trap ? 'only the newest rows are left' : final ? 'result' : 'steps'}
        columns={cols}
        rows={order.map((r) => cells(ROWS[r]!))}
        rowKeys={order}
        x={TX}
        y={TY}
        rowH={RH}
        colW={work ? [86, 96, 166, 96, 60] : final || trap ? [86, 96, 110] : [86, 96, 166]}
        highlightRows={tint}
      />
      {ROWS.map((r, i) => (
        <Label key={`r${i}`} x={RAISE_X} y={rowY(i)} anchor="start" mono size="sm" weight={700} tone={r[3] === 'NULL' ? 'faint' : 'accent'} show={work && s >= (i < 3 ? 2 : 3)} delay={(s === 2 && i < 3) || (s === 3 && i >= 3) ? [0.4, 1.9, 3.1, 0.4, 1.9, 0.4][i] : 0}>
          {r[3]}
        </Label>
      ))}
      {ROWS.map((r, i) => (
        <Label key={`n${i}`} x={RN_X} y={rowY(i)} anchor="start" mono size="sm" weight={700} tone={r[4] === 1 ? 'success' : 'muted'} show={work && s >= 4} delay={s === 4 ? 0.4 + (r[4] - 1) * 0.6 + (i > 2 ? 0.2 : 0) : 0}>
          {String(r[4])}
        </Label>
      ))}
      {hops.map(([a, b], n) => (
        <Travel key={`${s}h${n}`} path={[[SAL_X, rowY(a!)], [RAISE_X + 26, rowY(b!)]]} label={String(ROWS[a!]![1])} tone="info" delay={0.7 + n * 1.2} duration={1.1} absorb />
      ))}
      {trap &&
        LATEST.map((_, i) => (
          <Label key={`x${i}`} x={TX + 86 + 96 + 14} y={rowY(i)} anchor="start" mono size="sm" weight={700} tone="danger" delay={1 + i * 0.25}>
            NULL
          </Label>
        ))}

      <Label key={`t${s}`} x={work ? 560 : 420} y={rowY(2)} anchor="start" weight={650} tone={trap ? 'danger' : final ? 'success' : s === 4 ? 'warning' : 'accent'} wrap={work ? 420 : 540} delay={s === 2 ? 3 : 0.3}>
        {c.pick<string>({
          0: 'What does each person earn now, and how big was the last raise?',
          1: 'One group per person, oldest first',
          2: '5500 - 5000 = 500\n6200 - 5500 = 700',
          3: 'Ben: 300.\nThe first salary has nothing before it: NULL.',
          4: 'Newest first this time, so 1 is the current salary',
          5: 'Keep rn = 1: the current row, with its raise already on it',
          6: 'No earlier row is left, so LAG finds nothing',
          7: 'Cara has no raise yet, but still appears',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Current salary and last raise from a salary history',
  steps: [
    { caption: 'Each row is one salary and the date it started. For every person, show the **current salary** and the size of the **last raise**.' },
    { caption: '`PARTITION BY name` makes one group per person. Inside a group, `ORDER BY from_date` puts the oldest salary first.' },
    { caption: '`LAG(salary)` reads the salary from the **row before**. For Ana, 5500 minus 5000 is a raise of 500, and 6200 minus 5500 is 700.', duration: 9500 },
    { caption: 'Ben’s raise is 300. The first salary of each person has no row before it, so `LAG` gives `NULL`, which means "no value".', duration: 8500 },
    { caption: 'We also need the current row. `ROW_NUMBER` with `ORDER BY from_date DESC` counts from the newest, so the current salary gets **number 1**.', duration: 8500 },
    { caption: 'The outer query keeps `rn = 1`. The older rows can go now, because the raise is already written on the current row.', duration: 8000 },
    {
      caption: 'The order of the steps matters. If you keep the newest rows **first** and use `LAG` after that, each person has one row, and every raise is `NULL`.',
      duration: 10000,
      checkpoint: {
        prompt: 'Suppose we keep only each person’s newest row first, and then use LAG. What is Ana’s raise?',
        options: ['700', '500', 'NULL'],
        answer: 2,
        explanation: 'Only one row per person is left, so there is no row before it for `LAG` to read.',
      },
    },
    { caption: 'Say it as: *I compute the raise with LAG on the full history, number the rows from newest to oldest, and then keep number 1*.', duration: 8500 },
  ],
  Scene,
});
