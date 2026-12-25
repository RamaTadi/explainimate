'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the value the query is after, danger = thrown away, info = still in play.
const QUERY = `SELECT (
  SELECT DISTINCT salary
  FROM employees
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS second_highest;`;

const EMP = [
  [1, 'Ana', 5000],
  [2, 'Ben', 9000],
  [3, 'Cara', 7000],
  [4, 'Dev', 9000],
  [5, 'Eli', 4000],
] as const;

const TY = 410;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const MID_X = 440;
const RES_X = 730;
/** Row of the "distinct salaries" list each employee's salary lands on (Dev repeats Ben's). */
const LANDS = [0, 1, 2, 1, 3];
const TO_MID: Point[][] = EMP.map((_, i) => [[290, rowY(i)], [MID_X + 60, rowY(LANDS[i]!)]]);
const TO_RESULT: Point[] = [[MID_X + 60, rowY(0)], [RES_X + 60, rowY(0)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nobody = s === 6;

  const mid = c.pick<number[]>({ 0: [], 2: [5000, 9000, 7000, 4000], 3: [9000, 7000, 5000, 4000], 5: [7000], 6: [], 7: [7000] });
  const midTone = c.pick<Record<number, Tone>>({ 0: {}, 4: { 0: 'danger' }, 5: { 0: 'accent' }, 6: {}, 7: { 0: 'accent' } });
  const result = c.pick<(number | null)[]>({ 0: [], 5: [7000], 6: [null], 7: [7000] });
  const note = c.pick<string>({
    0: 'Goal: the second-highest salary value',
    1: 'Read every row',
    2: 'DISTINCT: keep each value once',
    3: 'Sort, biggest first',
    4: 'OFFSET 1: skip one row',
    5: 'LIMIT 1: take the next row',
    6: 'What if everyone earns 9000? No second salary, so NULL',
    7: 'Answer: 7000',
  });

  return (
    <>
      <SceneTitle>Second-highest salary</SceneTitle>
      <CodeBlock x={40} y={92} w={510} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [2], 3: [4], 4: [5], 6: [1, 6], 7: [] })} />
      <Label x={590} y={212} anchor="start" weight={650} wrap={370} tone={s === 4 ? 'danger' : 'accent'}>
        {note}
      </Label>

      <Table
        label="employees"
        columns={['id', 'name', 'salary']}
        rows={EMP.map((e) => [e[0], e[1], nobody ? 9000 : e[2]])}
        x={40}
        y={TY}
        rowH={RH}
        colW={[60, 100, 120]}
        highlightRows={s === 1 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info' } : s === 2 ? { 1: 'warning', 3: 'warning' } : {}}
        dimRows={c.during(3, 5) || s === 7 ? [0, 1, 2, 3, 4] : []}
      />

      <Table
        label={s >= 5 ? 'what is left' : s >= 3 ? 'sorted' : 'distinct salaries'}
        columns={['salary']}
        rows={mid.map((v) => [v])}
        rowKeys={mid}
        x={MID_X}
        y={TY}
        rowH={RH}
        colW={160}
        highlightRows={midTone}
        show={c.at(2)}
        delay={s === 2 ? 1.1 : 0}
      />
      {s === 2 &&
        EMP.map((e, i) => <Travel key={e[0]} path={TO_MID[i]!} label={String(e[2])} tone={i === 3 ? 'danger' : 'info'} delay={i * 0.12} duration={1} absorb />)}
      <Label x={MID_X + 14} y={rowY(0)} anchor="start" size="sm" tone="danger" show={nobody} delay={0.4}>
        no row left
      </Label>

      {s === 5 && <Travel path={TO_RESULT} label="7000" tone="accent" delay={0.6} duration={1} absorb glow />}
      <Table
        label="result"
        columns={['second_highest']}
        rows={result.map((v) => [v])}
        rowKeys={result.map(String)}
        x={RES_X}
        y={TY}
        rowH={RH}
        colW={220}
        highlightRows={nobody ? { 0: 'warning' } : { 0: 'accent' }}
        show={c.at(5)}
        delay={s === 5 ? 1.5 : 0}
      />
    </>
  );
}

export default defineChapter({
  title: 'Remove repeats, sort, skip one',
  steps: [
    { caption: 'Five employees. We want the **second-highest salary**. The query is on top; the tables below show what each line does.' },
    { caption: 'Start with `FROM employees` inside the brackets: the database reads all five rows.' },
    {
      caption: '`DISTINCT` keeps each salary value **once**. Ben and Dev both earn 9000, so the second 9000 is dropped. Four values are left.',
      duration: 8500,
      checkpoint: {
        prompt: 'Ben and Dev both earn 9000. What should the second-highest salary be?',
        options: ['9000', '7000', '5000'],
        answer: 1,
        explanation: 'Two people share the top value, but it is still one value. The next different salary is 7000.',
      },
    },
    { caption: '`ORDER BY salary DESC` sorts the values from biggest to smallest. `DESC` means descending.' },
    { caption: '`OFFSET 1` skips one row: the highest salary, 9000. Without `DISTINCT`, the other 9000 would be next in line, and the answer would be wrong.', duration: 9000 },
    { caption: '`LIMIT 1` takes just one row after the skip. That row is **7000**.' },
    {
      caption: 'Now imagine everyone earns 9000. After the skip, no row is left. The outer `SELECT ( … )` turns "no row" into `NULL`, which means "no value". That is why the brackets are there.',
      duration: 11000,
    },
    { caption: 'Back to our table: the answer is **7000**. Say it as: *remove repeats, sort high to low, skip one, take one*.' },
  ],
  Scene,
});
