'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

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
const BUCKETS = [
  { dept: 'Sales', from: 0, n: 3, tone: 'accent' as Tone },
  { dept: 'IT', from: 3, n: 2, tone: 'info' as Tone },
  { dept: 'HR', from: 5, n: 1, tone: 'success' as Tone },
];

const Q_GROUP = 'SELECT dept, COUNT(*) AS n\nFROM employees\nGROUP BY dept;';
const Q_HAVING = 'SELECT dept, COUNT(*) AS n\nFROM employees\nGROUP BY dept\nHAVING COUNT(*) >= 2;';
const Q_WHERE = 'SELECT dept, COUNT(*) AS n\nFROM employees\nWHERE COUNT(*) >= 2\nGROUP BY dept;';
const Q_NOGROUP = 'SELECT COUNT(*)\nFROM employees\nHAVING COUNT(*) > 10;';

const TX = 40;
const TY = 340;
const RH = 50;
const TW = 360;
const RX = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grouped = c.at(1) && s !== 4;
  const rows = grouped ? GROUPED : ORIGINAL;
  const code = c.pick<string>({ 0: Q_GROUP, 2: Q_HAVING, 4: Q_WHERE, 5: Q_NOGROUP, 6: Q_HAVING });
  const highlight = c.pick<number[]>({ 0: [], 1: [3], 2: [4], 4: [3], 5: [3], 6: [] });
  const dropped = c.during(3, 3) || s === 6;
  const groupRows = dropped ? BUCKETS.slice(0, 2) : BUCKETS;
  const tint: Record<number, Tone> = {};
  if (grouped && s !== 5) BUCKETS.forEach((b) => Array.from({ length: b.n }, (_, k) => (tint[b.from + k] = b.tone)));
  return (
    <>
      <SceneTitle sub="WHERE filters rows; HAVING filters groups">HAVING</SceneTitle>

      <CodeBlock x={TX} y={128} w={920} lineH={36} lang="sql" code={code} highlight={highlight} highlightTone={s === 4 ? 'danger' : 'accent'} focus={c.at(1)} />

      <Table columns={['id', 'name', 'dept', 'salary']} rows={rows} rowKeys={rows.map((r) => r[0])} x={TX} y={TY} colW={[60, 90, 100, 110]} label="employees" highlightRows={tint} dimRows={dropped ? [5] : []} />

      {BUCKETS.map((b, bi) => {
        const top = TY + RH * (b.from + 1);
        const h = b.n * RH;
        const gone = b.dept === 'HR' && dropped;
        return <Box key={b.dept} x={TX + TW / 2} y={top + h / 2} w={TW + 16} h={h - 6} fill="none" dashed tone={gone ? 'faint' : b.tone} show={grouped && s !== 5} delay={s === 1 ? 0.3 + bi * 0.15 : 0} />;
      })}
      <Box x={TX + TW / 2} y={TY + RH + (6 * RH) / 2} w={TW + 16} h={6 * RH - 6} fill="none" dashed tone="accent" show={s === 5} />
      <Label x={TX} y={TY + RH * 7 + 28} anchor="start" size="sm" tone="accent" weight={650} show={s === 5}>
        no GROUP BY: the whole table is one group
      </Label>

      {/* group results */}
      <Table
        columns={['dept', 'n']}
        rows={groupRows.map((b) => [b.dept, b.n])}
        rowKeys={groupRows.map((b) => b.dept)}
        x={RX}
        y={TY}
        colW={[110, 70]}
        label={dropped ? 'result: 2 rows' : 'groups'}
        highlightRows={Object.fromEntries(groupRows.map((b, i) => [i, b.tone]))}
        stagger={0.15}
        show={c.during(1, 3) || s === 6}
      />
      {BUCKETS.map((b, i) => {
        const pass = b.n >= 2;
        return (
          <Label key={b.dept} x={RX + 200} y={TY + RH * (i + 1) + RH / 2} anchor="start" size="sm" mono weight={650} tone={pass ? 'success' : 'danger'} show={s === 2} delay={0.3 + i * 0.4}>
            {`${b.n} >= 2 ${pass ? 'keep' : 'drop'}`}
          </Label>
        );
      })}
      <Label x={RX} y={TY + RH * 4 + 40} anchor="start" size="sm" tone="danger" weight={650} wrap={360} show={s === 3}>
        HR&apos;s whole group is dropped: it never becomes a result row
      </Label>

      {/* WHERE with an aggregate */}
      <Box x={RX + 150} y={TY + 100} w={480} h={110} label="ERROR" sub="aggregate functions are not allowed in WHERE" tone="danger" fill="soft" show={s === 4} />
      <Label x={RX + 150} y={TY + 230} size="sm" tone="danger" weight={620} wrap={420} show={s === 4}>
        WHERE sees one row at a time: no groups and no counts exist yet
      </Label>

      {/* HAVING without GROUP BY */}
      <Table columns={['count']} rows={[]} x={RX} y={TY} colW={[150]} label="result: 0 rows" show={s === 5} />
      <Label x={RX} y={TY + 110} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 5}>
        6 &gt; 10? no: drop
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A second filter, for whole groups',
  steps: [
    { caption: 'Question: which departments have **at least 2 employees**? The test is on a count, and a count only exists once the rows are grouped.' },
    { caption: '`GROUP BY dept` forms three groups and computes each one\'s `COUNT(*)`: Sales 3, IT 2, HR 1.' },
    {
      caption: '`HAVING COUNT(*) >= 2` is a second filter. It checks its condition **once per group**, using the group\'s aggregate.',
      checkpoint: {
        prompt: 'Counts are Sales 3, IT 2, HR 1. Which groups pass HAVING COUNT(*) >= 2?',
        options: ['Only Sales', 'Sales and IT', 'All three'],
        answer: 1,
        explanation: '3 >= 2 and 2 >= 2 are true; 1 >= 2 is false, so HR fails.',
      },
    },
    { caption: 'HR fails, so its **whole group is dropped**: it never becomes a result row. Sales and IT remain.', duration: 6500 },
    { caption: 'Why not `WHERE COUNT(*) >= 2`? `WHERE` runs **before** grouping and sees one row at a time. No groups exist yet, so PostgreSQL rejects it.', duration: 8000 },
    { caption: '`HAVING` even works without `GROUP BY`: the whole table is then one group. Six rows, and 6 > 10 is false, so the result has **no rows**.' },
    { caption: 'The interview line: `WHERE` filters **rows** before grouping and cannot use aggregates; `HAVING` filters **groups** after `GROUP BY`, so it can test `COUNT`, `SUM` and friends.' },
  ],
  Scene,
});
