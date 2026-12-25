'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the row number, success = kept (odd), info = the even rows, danger = wrong.
const FIRST_TRY = `SELECT id, name
FROM employees
WHERE id % 2 = 1;`;
const QUERY = `SELECT id, name
FROM (
  SELECT id, name,
    ROW_NUMBER() OVER (ORDER BY id) AS rn
  FROM employees
) AS numbered
WHERE rn % 2 = 1
ORDER BY id;`;

const EMPS = [
  [1, 'Ana'],
  [2, 'Ben'],
  [4, 'Cara'],
  [5, 'Dev'],
  [8, 'Eli'],
  [10, 'Fay'],
] as const;

const TX = 40;
const TY = 405;
const RH = 47;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RN_X = TX + 170;
const MOD_X = TX + 250;
const RESULT_X = 660;
const OUT: Point[][] = [0, 2, 4].map((i, k) => [[390, rowY(i)], [RESULT_X + 90, rowY(k)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const numbered = s >= 2;

  const tint: Record<number, Tone> = {};
  EMPS.forEach((e, i) => {
    if (s === 1 && e[0] % 2 === 1) tint[i] = 'danger';
    if (s === 3 || s === 4 || s === 6) if (i % 2 === 0) tint[i] = 'success';
    if (s === 5 && i % 2 === 1) tint[i] = 'info';
  });

  return (
    <>
      <SceneTitle>Every other row</SceneTitle>
      <CodeBlock x={40} y={90} w={470} lineH={38} lang="sql" code={FIRST_TRY} highlight={s === 1 ? [3] : []} highlightTone="danger" show={s === 1} title="first try" />
      <CodeBlock x={40} y={86} w={660} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [4], 3: [7], 6: [1, 8] })} show={s !== 1} />

      <Table
        label={numbered ? 'numbered' : 'employees'}
        columns={numbered ? ['id', 'name', 'rn', 'rn % 2'] : ['id', 'name']}
        rows={EMPS.map((e) => (numbered ? [e[0], e[1], '', ''] : [e[0], e[1]]))}
        rowKeys={EMPS.map((e) => e[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={numbered ? [70, 100, 80, 110] : [70, 100]}
        highlightRows={tint}
        dimRows={s === 4 || s === 6 ? [1, 3, 5] : s === 5 ? [0, 2, 4] : []}
      />
      {EMPS.map((e, i) => (
        <Label key={`rn${e[0]}`} x={RN_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={numbered} delay={s === 2 ? 0.4 + i * 0.35 : 0}>
          {String(i + 1)}
        </Label>
      ))}
      {EMPS.map((e, i) => (
        <Label key={`m${e[0]}`} x={MOD_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={i % 2 === 0 ? 'success' : 'muted'} show={s >= 3} delay={s === 3 ? 0.3 + i * 0.25 : 0}>
          {String((i + 1) % 2)}
        </Label>
      ))}

      <Label x={440} y={rowY(2)} anchor="start" weight={650} tone="accent" wrap={500} show={s === 0}>
        Goal: rows 1, 3 and 5 in id order. Ids 3, 6, 7 and 9 were deleted.
      </Label>
      <Label x={440} y={rowY(2)} anchor="start" weight={650} tone="danger" wrap={500} show={s === 1} delay={0.5}>
        Returns Ana and Dev, who are rows 1 and 4. Cara and Eli are missed.
      </Label>
      <Label x={440} y={rowY(2)} anchor="start" weight={650} tone="accent" wrap={500} show={s === 2} delay={0.4}>
        The position has no holes, even when the ids do
      </Label>
      <Label x={440} y={rowY(2)} anchor="start" weight={650} tone="accent" wrap={500} show={s === 3}>
        rn % 2 is what is left after dividing by 2: 1 for odd, 0 for even
      </Label>
      <Label x={440} y={rowY(2)} anchor="start" weight={650} tone="info" wrap={500} show={s === 5}>
        WHERE rn % 2 = 0 returns the other half: Ben, Dev and Fay
      </Label>

      <Table
        label="result"
        columns={['id', 'name']}
        rows={[[1, 'Ana'], [4, 'Cara'], [8, 'Eli']]}
        x={RESULT_X}
        y={TY}
        rowH={RH}
        colW={[70, 110]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }}
        show={s === 4 || s === 6}
        delay={s === 4 ? 1.4 : 0}
      />
      {s === 4 && [0, 2, 4].map((i, k) => <Travel key={i} path={OUT[k]!} label={EMPS[i]![1]} tone="success" delay={0.3 + k * 0.2} duration={1} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Return every other row of a table',
  steps: [
    { caption: 'Six employees, sorted by id. We want every other row: the 1st, 3rd and 5th. Some ids are missing because people were **deleted**.' },
    {
      caption: 'The first idea is to keep odd ids. It returns ids 1 and 5 only. The id is a **name tag**, not a position, so gaps break this trick.',
      duration: 8500,
      checkpoint: {
        prompt: 'The ids are 1, 2, 4, 5, 8, 10. Does keeping the odd ids give rows 1, 3 and 5?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: 'Only 1 and 5 are odd, and id 5 is in the 4th row. Ids with gaps do not tell you the position.',
      },
    },
    { caption: '`ROW_NUMBER() OVER (ORDER BY id)` counts the rows itself: 1, 2, 3 and so on. Now each row knows its **real position**.' },
    { caption: '`%` gives the **remainder**, what is left after a division. Odd positions leave 1 and even positions leave 0.' },
    { caption: 'The outer query keeps the rows with remainder 1. The filter must be outside, because `WHERE` runs before row numbers exist.', duration: 8500 },
    { caption: 'For the even rows, change the 1 to a 0. For every third row, use `rn % 3`.' },
    { caption: 'The result: Ana, Cara and Eli. Say it as: *number the rows first, then filter on the remainder*.' },
  ],
  Scene,
});
