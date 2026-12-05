'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, string, string, string];
const ORIGINAL: Row[] = [
  [1, 'Ana', 'Sales', 'London'],
  [2, 'Ben', 'IT', 'Paris'],
  [3, 'Cy', 'Sales', 'London'],
  [4, 'Di', 'IT', 'London'],
  [5, 'Eve', 'Sales', 'Paris'],
  [6, 'Fay', 'IT', 'Paris'],
  [7, 'Gus', 'Sales', 'Berlin'],
];
const GROUPED: Row[] = [0, 2, 4, 6, 3, 1, 5].map((i) => ORIGINAL[i]!);
const GROUPS = [
  { dept: 'Sales', city: 'London', from: 0, n: 2 },
  { dept: 'Sales', city: 'Paris', from: 2, n: 1 },
  { dept: 'Sales', city: 'Berlin', from: 3, n: 1 },
  { dept: 'IT', city: 'London', from: 4, n: 1 },
  { dept: 'IT', city: 'Paris', from: 5, n: 2 },
];
const gTone = (i: number): Tone => (i % 2 === 0 ? 'accent' : 'info');

const Q = 'SELECT dept, city, COUNT(*) AS n\nFROM employees\nGROUP BY dept, city;';
const Q_SWAP = 'SELECT dept, city, COUNT(*) AS n\nFROM employees\nGROUP BY city, dept;';
const Q_YEAR = 'SELECT EXTRACT(YEAR FROM created_at) AS yr, SUM(amount)\nFROM orders\nGROUP BY EXTRACT(YEAR FROM created_at);';

const TX = 40;
const TY = 312;
const RH = 46;
const TW = 360;
const RX = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grouped = c.at(2);
  const rows = grouped ? GROUPED : ORIGINAL;
  const years = c.at(6);
  const code = c.pick<string>({ 0: Q, 5: Q_SWAP, 6: Q_YEAR });
  const highlight = c.pick<number[]>({ 0: [], 1: [3], 3: [], 5: [3], 6: [1, 3], 7: [] });
  const tint: Record<number, Tone> = {};
  if (c.during(2, 5)) GROUPS.forEach((g, gi) => Array.from({ length: g.n }, (_, k) => (tint[g.from + k] = gTone(gi))));
  return (
    <>
      <SceneTitle sub="a group is one combination of values">GROUP BY several columns</SceneTitle>

      <CodeBlock x={TX} y={130} w={920} lineH={38} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.at(1)} />

      {/* employees */}
      <Table
        columns={['id', 'name', 'dept', 'city']}
        rows={rows}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[50, 80, 105, 125]}
        label="employees"
        highlightRows={tint}
        highlightCols={s === 1 ? { 2: 'accent', 3: 'accent' } : {}}
        show={!years}
      />
      {GROUPS.map((g, gi) => {
        const top = TY + RH * (g.from + 1);
        const h = g.n * RH;
        return (
          <Box key={`${g.dept}-${g.city}`} x={TX + TW / 2} y={top + h / 2} w={TW + 14} h={h - 6} fill="none" dashed tone={gTone(gi)} show={c.during(2, 5)} delay={0.4 + gi * 0.12} />
        );
      })}
      <Label x={TX + TW + 30} y={TY + RH * 4} anchor="start" size="sm" weight={650} tone="accent" wrap={250} show={c.during(2, 2)} delay={1}>
        5 groups: one per (dept, city) pair
      </Label>

      {/* result */}
      <Table
        columns={['dept', 'city', 'n']}
        rows={GROUPS.map((g) => [g.dept, g.city, g.n])}
        rowKeys={GROUPS.map((g) => `${g.dept}-${g.city}`)}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[100, 120, 60]}
        label="result: 5 rows"
        highlightRows={Object.fromEntries(GROUPS.map((_, i) => [i, gTone(i)]))}
        stagger={0.15}
        show={c.during(3, 5)}
      />
      <Box x={RX + 140} y={TY + RH * 7 + 30} w={300} h={70} dashed fill="none" tone="faint" label="IT · Berlin" sub="no rows, so no group" labelSize="sm" show={c.during(4, 4)} />
      <Label x={RX + 140} y={TY + RH * 7 + 30} size="sm" weight={650} tone="success" wrap={300} show={c.during(5, 5)}>
        same 5 groups
      </Label>

      {/* grouping by an expression */}
      <Table
        columns={['id', 'created_at', 'amount', 'yr']}
        rows={[
          [1, '2025-01-10', 50, 2025],
          [2, '2025-03-02', 30, 2025],
          [3, '2026-02-14', 70, 2026],
          [4, '2026-06-30', 20, 2026],
        ]}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[50, 160, 100, 90]}
        label="orders (+ the computed year)"
        highlightRows={{ 0: 'accent', 1: 'accent', 2: 'info', 3: 'info' }}
        highlightCols={{ 3: 'accent' }}
        show={years}
      />
      <Table columns={['yr', 'sum']} rows={[[2025, 80], [2026, 90]]} x={RX + 60} y={TY} rowH={RH} colW={[100, 90]} label="result" highlightRows={{ 0: 'accent', 1: 'info' }} show={years} delay={0.5} />
    </>
  );
}

export default defineChapter({
  title: 'One group per combination',
  steps: [
    { caption: '`GROUP BY dept` alone gives two groups, Sales and IT. But the question is "how many people per department **in each city**?"' },
    { caption: 'List two columns: `GROUP BY dept, city`. Now a group is a **combination**, a (dept, city) pair. Two rows share a group only if **both** values match.' },
    {
      caption: 'The rows gather by pair. Ana and Cy are both (Sales, London), so they share a group. Eve is (Sales, Paris): a different group.',
      duration: 8000,
      checkpoint: {
        prompt: '2 departments and 3 cities, but nobody works in IT in Berlin. How many groups does GROUP BY dept, city make?',
        options: ['2', '5', '6'],
        answer: 1,
        explanation: 'One group per distinct (dept, city) pair that appears in the data. Five pairs appear.',
      },
    },
    { caption: 'Each group collapses into one row, as usual. **5 groups, 5 rows**: one per distinct pair that appears in the data.' },
    { caption: 'Why not 2 × 3 = 6? IT in Berlin has no rows, so it has **no group** and no row with a zero. GROUP BY never invents combinations.', duration: 7000 },
    { caption: 'The order you list the columns does not matter for grouping: `GROUP BY city, dept` makes the same five groups.' },
    { caption: 'A key can also be an **expression**. `EXTRACT(YEAR FROM created_at)` pulls the year out of each date; rows are grouped by that computed year, whatever the day.', duration: 8000 },
    { caption: 'The interview line: with several GROUP BY columns, a group is a **distinct combination** of their values, so the number of groups is the number of distinct combinations present, not the product.' },
  ],
  Scene,
});
