'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const BY_ID: Record<number, readonly [string, number]> = {
  1: ['Asha', 52000],
  2: ['Ben', 61000],
  3: ['Chen', 45000],
  4: ['Dana', 48000],
  5: ['Eli', 70000],
  6: ['Finn', 55000],
};
const SORTED = [5, 2, 6, 1, 4, 3];
const STORED = [1, 2, 3, 4, 5, 6];

const HEAD = 'SELECT name, salary\nFROM employees';
const CODE: Record<number, string> = {
  0: `${HEAD}\nORDER BY salary DESC;`,
  1: `${HEAD}\nORDER BY salary DESC\nLIMIT 3;`,
  3: `${HEAD}\nLIMIT 3;     -- no ORDER BY`,
  4: `${HEAD}\nORDER BY salary DESC\nLIMIT 3 OFFSET 3;`,
};

const TY = 370;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const DIALECTS = [
  ['LIMIT 3', 'PostgreSQL, MySQL, SQLite'],
  ['TOP 3', 'SQL Server (after SELECT)'],
  ['FETCH FIRST 3 ROWS ONLY', 'the SQL standard'],
] as const;

function Scene() {
  const c = useLessonClock();
  const unsorted = c.during(3, 3);
  const order = unsorted ? STORED : SORTED;
  const start = c.at(4) ? 3 : 0;
  const cut = c.during(1, 5);
  const dim = cut ? [0, 1, 2, 3, 4, 5].filter((i) => i < start || i >= start + 3) : [];
  const final = c.at(6);
  const codeLines = c.pick(CODE).split('\n').length;
  return (
    <>
      <SceneTitle sub="sort first, then keep a slice of the rows">LIMIT and OFFSET</SceneTitle>

      <CodeBlock x={40} y={130} w={600} lineH={40} lang="sql" code={c.pick(CODE)} highlight={cut ? [codeLines] : []} highlightTone={unsorted ? 'warning' : 'accent'} show={!final} />

      <Table
        x={40}
        y={TY}
        label="result"
        columns={['name', 'salary']}
        colW={[130, 140]}
        rowH={RH}
        rows={order.map((id) => BY_ID[id]!)}
        rowKeys={order}
        dimRows={dim}
        show={!final}
      />

      {/* the window */}
      <Box
        x={175}
        y={(rowY(start) + rowY(start + 2)) / 2}
        w={290}
        h={RH * 3 + 10}
        fill="none"
        tone={unsorted ? 'warning' : 'accent'}
        strokeWidth="bold"
        glow={c.during(4, 4)}
        show={cut}
      />
      <Label x={350} y={(rowY(start) + rowY(start + 2)) / 2} anchor="start" size="sm" weight={650} tone={unsorted ? 'warning' : 'accent'} wrap={600} show={cut}>
        {unsorted ? 'LIMIT 3: some 3 rows, which ones is not defined' : start ? 'LIMIT 3: then take the next 3' : 'LIMIT 3: keep the first 3'}
      </Label>
      <Label x={350} y={rowY(1)} anchor="start" size="sm" weight={620} tone="muted" show={c.during(4, 5)}>
        OFFSET 3: skip these 3
      </Label>
      <Label x={660} y={170} anchor="start" size="sm" weight={620} tone="muted" wrap={300} show={c.during(2, 2)}>
        {'1. ORDER BY sorts\n2. LIMIT cuts'}
      </Label>
      <Label x={660} y={210} anchor="start" size="sm" weight={620} tone="muted" wrap={300} show={c.during(5, 5)}>
        the skipped rows are still found and stepped over
      </Label>

      {/* dialects */}
      {DIALECTS.map(([kw, who], i) => (
        <Box key={kw} x={500} y={250 + i * 130} w={620} h={100} tone={i === 0 ? 'accent' : 'ink'} fill="soft" show={final} delay={i * 0.15}>
          <Label y={-14} size="md" mono weight={600}>
            {kw}
          </Label>
          <Label y={26} size="sm" tone="muted">
            {who}
          </Label>
        </Box>
      ))}
      <Label x={500} y={660} size="sm" weight={620} tone="success" show={final} delay={0.5}>
        Same idea everywhere: sort, then keep a slice.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A window over the sorted rows',
  steps: [
    { caption: 'Who are the **top 3** earners? First sort the result with the highest salary on top.' },
    { caption: '`LIMIT 3` keeps only the **first 3 rows** of the result and drops the rest. Think of it as a window laid over the top of the list.' },
    { caption: 'LIMIT is applied **after** ORDER BY: the database sorts first, then cuts. That is why this query gives the top 3 and not just any 3.' },
    { caption: 'Remove ORDER BY and LIMIT 3 still returns 3 rows, but **which 3 is not defined**. A "top N" query always needs ORDER BY.', duration: 7500 },
    {
      caption: '**OFFSET 3** skips the first 3 rows, then LIMIT takes the next 3. This is page 2 of a list shown 3 rows at a time.',
      checkpoint: {
        prompt: '`ORDER BY salary DESC LIMIT 3 OFFSET 3`: which rows come back?',
        options: ['Asha, Dana, Chen', 'Eli, Ben, Finn', 'Finn, Asha, Dana'],
        answer: 0,
        explanation: 'OFFSET skips the 3 highest earners, then LIMIT keeps the next 3.',
      },
      duration: 8000,
    },
    { caption: 'Skipped rows are not free: the database still finds and steps over them. A very large OFFSET, deep in a long list, gets slow.' },
    { caption: 'Databases spell it differently: **LIMIT** in PostgreSQL, MySQL and SQLite, **TOP** in SQL Server, and **FETCH FIRST n ROWS ONLY** in the SQL standard. Same idea: sort, then keep a slice.', duration: 8500 },
  ],
  Scene,
});
