'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const EMP = [
  ['Asha', 'Sales', 'Pune'],
  ['Ben', 'IT', 'Delhi'],
  ['Chen', 'Sales', 'Pune'],
  ['Dana', 'HR', 'Delhi'],
  ['Eli', 'IT', 'Pune'],
  ['Finn', 'Sales', 'Delhi'],
] as const;

const CODE: Record<number, string> = {
  0: 'SELECT dept\nFROM employees;',
  2: 'SELECT DISTINCT dept\nFROM employees;',
  3: 'SELECT dept, city\nFROM employees;',
  4: 'SELECT DISTINCT dept, city\nFROM employees;',
  5: 'SELECT dept\nFROM employees\nGROUP BY dept;',
};

const TY = 320;
const RH = 50;

function Scene() {
  const c = useLessonClock();
  const two = c.during(3, 4);
  // which source rows survive into the result
  const keep = c.pick<readonly number[]>({ 0: [0, 1, 2, 3, 4, 5], 2: [0, 1, 3], 3: [0, 1, 2, 3, 4, 5], 4: [0, 1, 3, 4, 5], 5: [0, 1, 3] });
  const rows = keep.map((i) => (two ? [EMP[i]![1], EMP[i]![2]] : [EMP[i]![1]]));
  const highlightRows: Record<number, Tone> = {};
  const dupes = c.during(1, 1) ? [2, 4, 5] : c.during(3, 3) ? [2] : [];
  keep.forEach((src, i) => dupes.includes(src) && (highlightRows[i] = 'warning'));
  const srcHighlight: Record<number, Tone> = {};
  if (c.during(1, 1)) [2, 4, 5].forEach((i) => (srcHighlight[i] = 'warning'));
  if (c.during(3, 3)) [0, 2].forEach((i) => (srcHighlight[i] = 'warning'));
  const n = rows.length;
  return (
    <>
      <SceneTitle sub="DISTINCT keeps one copy of each different result row">DISTINCT: one copy of each row</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} highlight={c.during(2, 2) || c.during(4, 4) ? [1] : c.during(5, 5) ? [3] : []} highlightTone={c.at(5) ? 'info' : 'accent'} />

      <Table
        x={40}
        y={TY}
        label="employees"
        columns={['name', 'dept', 'city']}
        colW={[110, 110, 110]}
        rowH={RH}
        rows={EMP}
        highlightRows={srcHighlight}
        highlightCols={two ? { 1: 'accent', 2: 'accent' } : { 1: 'accent' }}
      />
      <Arrow from={[390, TY + RH * 3.5]} to={[490, TY + RH * 3.5]} tone="accent" />

      <Table
        x={520}
        y={TY}
        label={`result: ${n} rows`}
        columns={two ? ['dept', 'city'] : ['dept']}
        colW={[120, 120]}
        rowH={RH}
        rows={rows}
        rowKeys={keep.map((k) => `${two ? 'p' : 's'}${k}`)}
        highlightRows={highlightRows}
      />
      <Label x={790} y={TY + RH * 3.5} anchor="start" size="sm" weight={620} tone="warning" wrap={190} show={c.during(1, 1)}>
        Sales 3 times, IT twice
      </Label>
      <Label x={800} y={TY + RH * 3.5} anchor="start" size="sm" weight={620} tone="warning" wrap={180} show={c.during(3, 3)}>
        only Sales, Pune repeats
      </Label>
      <Label x={790} y={TY + RH * 2} anchor="start" size="sm" weight={620} tone="success" wrap={190} show={c.during(2, 2)}>
        each value once
      </Label>
      <Label x={790} y={TY + RH * 2} anchor="start" size="sm" weight={620} tone="info" wrap={190} show={c.at(5)}>
        same 3 rows as DISTINCT
      </Label>
      <Label x={500} y={715} size="sm" weight={620} tone="warning" show={c.at(6)}>
        Unexpected duplicates? Fix their cause, don't hide them.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Duplicate rows merge into one',
  steps: [
    { caption: '`SELECT dept` returns one result row **per employee**, so the same department appears again and again.' },
    { caption: 'Sales shows up three times and IT twice. Often you only want the list of **different** departments.' },
    { caption: '`SELECT DISTINCT dept` removes repeated result rows and keeps **one copy** of each. Six rows become three: Sales, IT, HR.' },
    { caption: 'With two columns, DISTINCT compares the **whole result row**, not each column on its own. Here only Asha and Chen give the same pair: Sales, Pune.' },
    {
      caption: '`DISTINCT dept, city` drops only the exact repeat. Sales still appears three times, because Sales, Pune and Sales, Delhi are different rows.',
      checkpoint: {
        prompt: '`SELECT DISTINCT dept, city` on these six employees: how many rows come back?',
        options: ['3, one per dept', '5, one per different pair', '6, nothing changes'],
        answer: 1,
        explanation: 'DISTINCT compares whole rows. Only the pair Sales, Pune repeats, so one copy of it goes.',
      },
      duration: 8000,
    },
    { caption: '`GROUP BY dept` gives the same three rows. Use DISTINCT just to remove repeats; GROUP BY, a later lesson, is for when you also want a count or a total per group.' },
    { caption: 'DISTINCT is not free: the database must compare rows to find repeats. And if duplicates appear where none should, a mistake earlier in the query is often the cause. Fix that instead of hiding it with DISTINCT.', duration: 9000 },
  ],
  Scene,
});
