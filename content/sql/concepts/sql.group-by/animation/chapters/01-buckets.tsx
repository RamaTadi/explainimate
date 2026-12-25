'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, string, string, number];
const ORIGINAL: Row[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
  [6, 'Fay', 'Sales', 5000],
];
const GROUPED: Row[] = [0, 2, 5, 1, 3, 4].map((i) => ORIGINAL[i]!);
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };

const Q = 'SELECT dept, COUNT(*) AS n, SUM(salary) AS total\nFROM employees\nGROUP BY dept;';
const Q_BAD = 'SELECT dept, name, COUNT(*)\nFROM employees\nGROUP BY dept;';

const TX = 40;
const TY = 310;
const RH = 50;
const TW = 360;
const RX = 600;
const rowTop = (i: number) => TY + RH * (i + 1);

const BUCKETS = [
  { dept: 'Sales', from: 0, n: 3, total: 12000 },
  { dept: 'IT', from: 3, n: 2, total: 11000 },
  { dept: 'HR', from: 5, n: 1, total: 2000 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grouped = c.at(2);
  const rows = grouped ? GROUPED : ORIGINAL;
  const tint: Record<number, Tone> = {};
  if (c.during(1, 4)) rows.forEach((r, i) => (tint[i] = TONE[r[2]] ?? 'ink'));
  if (s === 5) [0, 1, 2].forEach((i) => (tint[i] = 'danger'));
  const highlight = c.pick<number[]>({ 0: [], 1: [3], 3: [1], 4: [1], 5: [1], 6: [] });
  return (
    <>
      <SceneTitle sub="rows go into buckets; each bucket becomes one row">GROUP BY</SceneTitle>

      <CodeBlock x={TX} y={130} w={920} lineH={38} lang="sql" code={s === 5 ? Q_BAD : Q} highlight={highlight} highlightTone={s === 5 ? 'danger' : 'accent'} focus={highlight.length > 0} show={c.at(1)} />

      <Table
        columns={['id', 'name', 'dept', 'salary']}
        rows={rows}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        colW={[60, 90, 100, 110]}
        label="employees"
        highlightRows={tint}
        highlightCols={s === 1 ? { 2: 'accent' } : s === 5 ? { 1: 'danger' } : {}}
        dimRows={s === 5 ? [3, 4, 5] : []}
      />

      {/* buckets */}
      {BUCKETS.map((b, bi) => {
        const top = rowTop(b.from);
        const h = b.n * RH;
        const ry = rowTop(bi) + RH / 2;
        return (
          <g key={b.dept}>
            <Box x={TX + TW / 2} y={top + h / 2} w={TW + 16} h={h - 6} fill="none" dashed tone={TONE[b.dept]} show={c.during(2, 4)} delay={0.4 + bi * 0.15} />
            <Label x={TX + TW + 22} y={top + h / 2} anchor="start" size="xs" mono weight={650} tone={TONE[b.dept]} show={c.during(2, 2)} delay={0.4 + bi * 0.15}>
              {`${b.dept} bucket`}
            </Label>
            <Arrow from={[TX + TW + 10, top + h / 2]} to={[RX - 8, ry]} tone={TONE[b.dept]} show={c.during(3, 4)} delay={bi * 0.2} />
          </g>
        );
      })}

      <Table
        columns={['dept', 'n', 'total']}
        rows={BUCKETS.map((b) => [b.dept, b.n, b.total])}
        rowKeys={BUCKETS.map((b) => b.dept)}
        x={RX}
        y={TY}
        colW={[110, 70, 110]}
        label="result: 3 rows"
        highlightRows={{ 0: 'accent', 1: 'info', 2: 'success' }}
        highlightCols={s === 4 ? { 1: 'accent', 2: 'accent' } : {}}
        stagger={0.2}
        show={c.during(3, 4) || c.at(6)}
      />
      <Label x={RX} y={TY + RH * 4 + 80} anchor="start" size="sm" tone="muted" wrap={360} show={c.during(4, 4)}>
        dept is the same in the whole bucket; COUNT and SUM squeeze each bucket into one value
      </Label>

      {/* the error */}
      <Box x={RX + 170} y={TY + 110} w={410} h={110} label="ERROR" sub="name must be grouped or aggregated" tone="danger" fill="soft" show={s === 5} />
      <Label x={RX + 170} y={TY + 240} size="sm" weight={620} tone="danger" wrap={360} show={s === 5}>
        the Sales bucket has 3 names but makes 1 row: which name?
      </Label>
      <Label x={RX} y={TY + RH * 4 + 50} anchor="start" size="sm" tone="muted" wrap={340} show={c.at(6)}>
        no ORDER BY: the group rows can come back in any order
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows into buckets, buckets into rows',
  steps: [
    { caption: '`SUM(salary)` alone gives one total for the whole table. But the question is "total salary **per department**": one answer for each `dept`.' },
    { caption: '`GROUP BY dept` says: rows with the **same `dept` value** belong together. Each row is tinted by its department.' },
    { caption: 'The database drops each row into the **bucket** for its value. Six rows become three buckets: Sales, IT and HR.', duration: 6500 },
    {
      caption: 'Now `COUNT(*)` and `SUM(salary)` run **once per bucket**, and each bucket collapses into **exactly one output row**: Sales 3 people and 12000, IT 2 and 11000, HR 1 and 2000.',
      duration: 9000,
      checkpoint: {
        prompt: '6 employees in 3 departments, GROUP BY dept. How many rows does the result have?',
        options: ['6 rows', '3 rows', '1 row'],
        answer: 1,
        explanation: 'GROUP BY returns one row per group. There are 3 distinct dept values, so 3 rows.',
      },
    },
    { caption: '`dept` can sit in `SELECT` because every row in a bucket has the **same** `dept`. `COUNT` and `SUM` are fine because they squeeze a bucket into one value.' },
    { caption: 'Add `name` and it fails. The Sales bucket holds Ana, Cy and Fay but makes one row, so PostgreSQL rejects it: **every selected column must be grouped or aggregated**.', duration: 8500 },
    { caption: 'Without `ORDER BY` the group rows come back in no guaranteed order. The interview line: GROUP BY puts rows with the same key into a group and returns **one row per group**.' },
  ],
  Scene,
});
