'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, string, string, number];
const ROWS: readonly Row[] = [
  [1, 'Asha', 'Sales', 52000],
  [2, 'Ben', 'IT', 61000],
  [3, 'Chen', 'Sales', 45000],
  [4, 'Dana', 'HR', 48000],
  [5, 'Eli', 'IT', 70000],
];

const base = (where: string) => `SELECT name, salary\nFROM employees\n${where}`;
type Key = 'eq' | 'and' | 'or' | 'not';
const CONDS: Record<Key, { code: string; test: (r: Row) => boolean }> = {
  eq: { code: base("WHERE dept = 'Sales';"), test: (r) => r[2] === 'Sales' },
  and: { code: base("WHERE dept = 'Sales' AND salary > 50000;"), test: (r) => r[2] === 'Sales' && r[3] > 50000 },
  or: { code: base("WHERE dept = 'Sales' OR dept = 'HR';"), test: (r) => r[2] === 'Sales' || r[2] === 'HR' },
  not: { code: base("WHERE NOT dept = 'Sales';"), test: (r) => !(r[2] === 'Sales') },
};

const TY = 330;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const key = c.pick<Key>({ 0: 'eq', 5: 'and', 6: 'or', 7: 'not' });
  const cond = CONDS[key];
  const verdicts = ROWS.map(cond.test);
  const judged = c.at(2);
  const passed = c.at(3);
  const highlightRows: Record<number, Tone> = {};
  if (judged) verdicts.forEach((v, i) => (highlightRows[i] = v ? 'success' : 'danger'));
  const result = ROWS.filter((_, i) => verdicts[i]);
  return (
    <>
      <SceneTitle sub="WHERE keeps a row only when its condition is true">WHERE: the filter gate</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={cond.code} highlight={c.at(1) ? [3] : []} show={c.at(1)} />

      <Table
        x={40}
        y={TY}
        label="employees"
        columns={['id', 'name', 'dept', 'salary']}
        colW={[60, 110, 110, 120]}
        rowH={RH}
        rows={ROWS}
        highlightRows={highlightRows}
        highlightCols={c.during(4, 4) ? { 2: 'accent' } : {}}
        dimRows={passed ? verdicts.flatMap((v, i) => (v ? [] : [i])) : []}
      />

      {/* the gate */}
      <Box x={500} y={TY + (RH * 6) / 2} w={110} h={RH * 6} fill="none" dashed tone={judged ? 'accent' : 'faint'} tag="WHERE" show={c.at(1)} />
      {ROWS.map((r, i) => (
        <Label key={`${key}-${r[0]}`} x={500} y={rowY(i)} size="sm" mono weight={650} tone={verdicts[i] ? 'success' : 'danger'} show={judged}>
          {verdicts[i] ? 'true' : 'false'}
        </Label>
      ))}
      <Arrow from={[560, TY + (RH * 6) / 2]} to={[630, TY + (RH * 6) / 2]} tone="success" show={passed} />

      <Table
        x={650}
        y={TY}
        label="result"
        columns={['name', 'salary']}
        colW={[140, 150]}
        rowH={RH}
        rows={result.map((r) => [r[1], r[3]])}
        rowKeys={result.map((r) => r[1])}
        show={passed}
      />

      <Label x={500} y={700} size="sm" weight={620} tone="accent" wrap={900} show={c.during(4, 4)}>
        WHERE picks rows. SELECT picks columns.
      </Label>
      <Label x={500} y={700} size="sm" weight={620} tone="accent" wrap={900} show={c.at(8)}>
        true: the row is kept · false: the row is left out
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only true rows pass the gate',
  steps: [
    { caption: 'A table can hold thousands of rows, but you usually want only some of them. Here is a small `employees` table. The goal: list only the **Sales** team.' },
    { caption: '`WHERE` adds a **condition** to the query: a test such as `dept = \'Sales\'` that is either true or false for one row.' },
    { caption: 'The database checks the condition against **each row**, one at a time. Asha is in Sales: true. Ben is in IT: false. And so on down the table.' },
    {
      caption: 'Only rows where the condition is **true** pass the gate into the result. The others are simply left out. The table itself is not changed.',
      checkpoint: {
        prompt: 'Which rows make it into the result?',
        options: ['Asha and Chen', 'All five rows, with dept hidden', 'Only Asha, the first match'],
        answer: 0,
        explanation: 'Every row whose condition is true is kept, and here that is both Sales rows.',
      },
      duration: 8000,
    },
    { caption: 'Notice that `dept` is not in the result. WHERE can test **any column** of the table, even one SELECT does not show. WHERE picks rows; SELECT picks columns.' },
    { caption: 'Join two tests with **AND** and a row must pass **both**. Chen is in Sales but earns 45000, so only Asha is left.' },
    { caption: 'With **OR**, a row needs to pass **at least one** of the tests. Sales or HR gives Asha, Chen and Dana.' },
    { caption: '**NOT** flips a test: true becomes false and false becomes true. `NOT dept = \'Sales\'` keeps everyone outside Sales.' },
    { caption: 'In one line: **WHERE** checks its condition on every row and keeps only the rows where it is true. AND, OR and NOT combine tests into one condition.', duration: 8000 },
  ],
  Scene,
});
