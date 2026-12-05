'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, string, string, number];
const BY_ID: Record<number, Row> = {
  1: [1, 'Asha', 'Sales', 52000],
  2: [2, 'Ben', 'IT', 61000],
  3: [3, 'Chen', 'Sales', 45000],
  4: [4, 'Dana', 'HR', 48000],
  5: [5, 'Eli', 'IT', 70000],
  6: [6, 'Finn', 'HR', 52000],
};

const SEL = 'SELECT name, dept, salary\nFROM employees';
const CODE: Record<number, string> = {
  0: `${SEL};`,
  1: `${SEL}\nORDER BY salary;  -- ASC (smallest first) by default`,
  3: `${SEL}\nORDER BY salary DESC;  -- largest first`,
  4: `${SEL}\nORDER BY dept, salary DESC;`,
};
const ORDER: Record<number, readonly number[]> = {
  0: [1, 2, 3, 4, 5, 6],
  1: [3, 4, 1, 6, 2, 5],
  3: [5, 2, 1, 6, 4, 3],
  4: [6, 4, 5, 2, 1, 3],
};

const TY = 320;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const order = c.pick(ORDER);
  const rows = order.map((id) => BY_ID[id]!.slice(1) as readonly (string | number)[]);
  const highlightRows: Record<number, Tone> = {};
  if (c.during(2, 3)) order.forEach((id, i) => (id === 1 || id === 6) && (highlightRows[i] = 'warning'));
  const highlightCols: Record<number, Tone> = c.during(1, 3) ? { 2: 'accent' } : c.at(4) ? { 1: 'info', 2: 'accent' } : {};
  const groups = [
    ['HR', 0],
    ['IT', 2],
    ['Sales', 4],
  ] as const;
  return (
    <>
      <SceneTitle sub="ORDER BY sorts the result; without it, no order is promised">ORDER BY: sorting rows</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} highlight={c.at(1) ? [3] : []} />

      <Table x={40} y={TY} label="result" columns={['name', 'dept', 'salary']} colW={[110, 110, 120]} rowH={RH} rows={rows} rowKeys={order} highlightRows={highlightRows} highlightCols={highlightCols} />

      {/* step 0: no promise */}
      <Label x={420} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={520} show={c.during(0, 0)}>
        no ORDER BY: rows come back in whatever order is convenient for the database
      </Label>

      {/* ascending / descending direction */}
      <Arrow from={[410, rowY(0)]} to={[410, rowY(5)]} tone="accent" show={c.during(1, 3)} />
      <Label x={440} y={rowY(0)} anchor="start" size="sm" weight={620} tone="accent" show={c.during(1, 3)}>
        {c.at(3) ? 'largest' : 'smallest'}
      </Label>
      <Label x={440} y={rowY(5)} anchor="start" size="sm" weight={620} tone="accent" show={c.during(1, 3)}>
        {c.at(3) ? 'smallest' : 'largest'}
      </Label>
      <Label x={440} y={(rowY(2) + rowY(3)) / 2} anchor="start" size="sm" weight={620} tone="warning" wrap={480} show={c.during(2, 3)}>
        tie at 52000: Asha and Finn may come back in either order
      </Label>

      {/* step 4+: groups by dept, then salary inside each group */}
      {groups.map(([d, i]) => (
        <Box key={d} x={210} y={(rowY(i) + rowY(i + 1)) / 2} w={350} h={RH * 2 - 6} fill="none" dashed tone="info" show={c.at(5)} />
      ))}
      {groups.map(([d, i]) => (
        <Label key={d} x={410} y={(rowY(i) + rowY(i + 1)) / 2} anchor="start" size="sm" weight={620} tone="info" show={c.at(5)}>
          {`${d}: salary high → low`}
        </Label>
      ))}
      <Label x={500} y={720} size="sm" weight={620} tone="success" show={c.at(6)}>
        Need a fixed order? Say so with ORDER BY, and add a tiebreak column.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows reshuffle by the sort key',
  steps: [
    { caption: 'A table has **no built-in order**. Without ORDER BY, rows come back in whatever order is easiest for the database. It often looks like insert order, but nothing promises that.' },
    { caption: '`ORDER BY salary` sorts the result by the salary column. The default direction is **ASC** (ascending): smallest first.' },
    { caption: 'Asha and Finn both earn 52000. That is a **tie**, and SQL does not say which comes first. Run the query twice and they may swap.' },
    { caption: 'Add **DESC** (descending) after the column to flip the direction: largest first. The tie is still a tie.' },
    {
      caption: '`ORDER BY dept, salary DESC` sorts by **dept** first. The second column only matters **inside a tie** on the first: within each dept, salary goes high to low.',
      checkpoint: {
        prompt: 'With `ORDER BY dept, salary DESC`, who comes first?',
        options: ['Finn (HR, 52000)', 'Dana (HR, 48000)', 'Eli (IT, 70000)'],
        answer: 0,
        explanation: 'HR comes first alphabetically, and within HR the higher salary, Finn, comes first.',
      },
      duration: 8500,
    },
    { caption: 'So the result is grouped HR, IT, Sales. Each direction word applies only to the column right before it: dept is still ascending.' },
    { caption: 'In one line: **only ORDER BY guarantees order**. It sorts ascending by default, DESC flips one column, and extra columns break ties.', duration: 8000 },
  ],
  Scene,
});
