'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, string, string | null, number | null];
const ROWS: Row[] = [
  [1, 'Ana', 'Sales', 100],
  [2, 'Ben', 'IT', null],
  [3, 'Cy', 'Sales', 300],
  [4, 'Di', null, 200],
  [5, 'Eve', null, null],
];
const SORTED: Row[] = [0, 3, 2, 1, 4].map((i) => ROWS[i]!);

const TX = 40;
const TY = 310;
const RH = 50;
const RX = 500;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const CODE: Record<number, string> = {
  0: 'SELECT SUM(bonus), AVG(bonus)\nFROM employees;',
  2: 'SELECT AVG(COALESCE(bonus, 0))\nFROM employees;',
  3: 'SELECT dept, COUNT(*)\nFROM employees\nGROUP BY dept;',
  4: 'SELECT name, bonus\nFROM employees\nORDER BY bonus;',
  5: "SELECT name FROM employees\nWHERE dept NOT IN ('IT', NULL);",
  7: "SELECT name FROM employees\nWHERE dept NOT IN ('IT');",
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.during(4, 4) ? SORTED : ROWS;
  const tint: Record<number, Tone> = {};
  if (s === 0) [1, 3, 4].forEach((i) => (tint[i] = 'warning'));
  if (s === 3) {
    tint[0] = 'accent';
    tint[2] = 'accent';
    tint[1] = 'info';
    tint[3] = 'warning';
    tint[4] = 'warning';
  }
  if (s === 4) {
    tint[3] = 'warning';
    tint[4] = 'warning';
  }
  if (s === 7) {
    tint[0] = 'success';
    tint[2] = 'success';
  }
  const cols: Record<number, Tone> = c.during(1, 2) || s === 4 ? { 3: 'accent' } : c.during(3, 3) || c.during(5, 7) ? { 2: 'accent' } : {};
  return (
    <>
      <SceneTitle sub="skipped, put in one bucket, or UNKNOWN">NULL in aggregates, sorting and NOT IN</SceneTitle>

      <CodeBlock x={TX} y={130} w={920} lineH={38} lang="sql" code={c.pick(CODE)} show={c.during(1, 7)} />

      <Table columns={['id', 'name', 'dept', 'bonus']} rows={rows} rowKeys={rows.map((r) => r[0])} x={TX} y={TY} colW={[50, 80, 100, 100]} label="employees" highlightRows={tint} highlightCols={cols} dimRows={s === 1 ? [1, 4] : s === 7 ? [1, 3, 4] : []} />
      <Label x={RX - 40} y={TY + RH * 3} anchor="start" size="sm" weight={620} tone="warning" wrap={440} show={s === 0}>
        each NULL cell is a missing dept or a missing bonus
      </Label>

      {/* 1. aggregates skip */}
      {[1, 4].map((i) => (
        <Label key={i} x={TX + 345} y={rowY(i)} anchor="start" size="xs" mono weight={650} tone="faint" show={s === 1}>
          skipped
        </Label>
      ))}
      <Table columns={['sum', 'avg']} rows={[[600, 200]]} x={RX + 30} y={TY} colW={[110, 110]} label="result" highlightCols={{ 1: 'accent' }} show={s === 1} />
      <Label x={RX + 30} y={TY + 160} anchor="start" size="sm" tone="accent" weight={650} show={s === 1}>
        AVG = 600 / 3 known values
      </Label>
      <Table columns={['avg']} rows={[[120]]} x={RX + 30} y={TY} colW={[140]} label="result" highlightCols={{ 0: 'success' }} show={s === 2} />
      <Label x={RX + 30} y={TY + 170} anchor="start" size="sm" tone="muted" wrap={420} show={s === 2}>
        COALESCE(bonus, 0): use 0 when bonus is NULL. Now 600 / 5 = 120.
      </Label>

      {/* 2. one bucket */}
      <Table columns={['dept', 'count']} rows={[['Sales', 2], ['IT', 1], [null, 2]]} x={RX + 30} y={TY} colW={[130, 100]} label="result" highlightRows={{ 0: 'accent', 1: 'info', 2: 'warning' }} show={s === 3} />
      <Label x={RX + 30} y={TY + 250} anchor="start" size="sm" tone="warning" weight={650} wrap={420} show={s === 3}>
        both NULL depts land in one group
      </Label>
      <Label x={RX + 30} y={TY + 130} anchor="start" size="sm" tone="muted" wrap={430} show={s === 4}>
        PostgreSQL: NULLs go last when ascending, first when descending
      </Label>
      <Label x={RX + 30} y={TY + 230} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 4}>
        ORDER BY bonus NULLS FIRST
      </Label>

      {/* 3. UNKNOWN */}
      <Table columns={['name']} rows={[]} x={RX + 30} y={TY} colW={[160]} label="result: 0 rows" show={s === 5} />
      <Label x={RX + 30} y={TY + 110} anchor="start" size="sm" tone="danger" weight={650} show={s === 5}>
        empty: no row passes
      </Label>
      {[
        { text: "'Sales' <> 'IT'", out: 'TRUE', tone: 'success' as Tone },
        { text: "'Sales' <> NULL", out: 'UNKNOWN', tone: 'warning' as Tone },
        { text: 'TRUE AND UNKNOWN', out: 'UNKNOWN', tone: 'warning' as Tone },
      ].map((l, i) => (
        <g key={l.text}>
          <Label x={RX - 10} y={TY + 30 + i * 70} anchor="start" size="sm" mono show={s === 6} delay={i * 0.5}>
            {l.text}
          </Label>
          <Label x={RX + 300} y={TY + 30 + i * 70} anchor="start" size="sm" mono weight={700} tone={l.tone} show={s === 6} delay={i * 0.5 + 0.25}>
            {`→ ${l.out}`}
          </Label>
        </g>
      ))}
      <Label x={RX - 10} y={TY + 250} anchor="start" size="sm" tone="danger" weight={650} wrap={470} show={s === 6} delay={1.6}>
        WHERE keeps only TRUE rows, so Ana is dropped, and so is every other row
      </Label>
      <Table columns={['name']} rows={[['Ana'], ['Cy']]} x={RX + 30} y={TY} colW={[160]} label="result" highlightRows={{ 0: 'success', 1: 'success' }} show={s === 7} />
      <Label x={RX + 30} y={TY + 200} anchor="start" size="sm" tone="muted" wrap={430} show={s === 7}>
        no NULL in the list: it works. Di and Eve still drop out: NULL &lt;&gt; &apos;IT&apos; is UNKNOWN.
      </Label>

      {/* joins */}
      <Box x={RX + 50} y={TY + 110} w={140} h={70} label="NULL" mono tone="warning" fill="soft" tag="key in table A" show={s === 8} />
      <Box x={RX + 360} y={TY + 110} w={140} h={70} label="NULL" mono tone="warning" fill="soft" tag="key in table B" show={s === 8} />
      <Arrow from={[RX + 125, TY + 110]} to={[RX + 285, TY + 110]} head="both" dashed tone="danger" label="= ?" show={s === 8} />
      <Label x={RX + 205} y={TY + 220} size="sm" tone="danger" weight={650} wrap={440} show={s === 8}>
        NULL = NULL is UNKNOWN: the rows never match
      </Label>

      {/* summary */}
      {[
        { label: 'skipped', sub: 'SUM, AVG, MIN, MAX, COUNT(col)', tone: 'accent' as Tone },
        { label: 'one bucket', sub: 'GROUP BY, DISTINCT, ORDER BY', tone: 'info' as Tone },
        { label: 'UNKNOWN', sub: "=, <>, NOT IN, join keys", tone: 'warning' as Tone },
      ].map((b, i) => (
        <Box key={b.label} x={RX + 230} y={TY + 40 + i * 110} w={420} h={90} label={b.label} sub={b.sub} tone={b.tone} fill="soft" show={s === 9} delay={i * 0.2} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Skipped, bucketed or UNKNOWN',
  steps: [
    { caption: 'Two employees have no department and two have no bonus: those cells are **NULL**, meaning "unknown". Each part of SQL handles NULL in one of three ways.' },
    { caption: 'Way one: aggregates **skip** NULLs. `SUM(bonus)` adds the three known bonuses: 600. `AVG(bonus)` divides by those three, so it is **200, not 120**.', notes: 'PostgreSQL prints the average with decimal places (200.0000…); the value is the same.' },
    { caption: 'If a missing bonus should count as zero, say so: `COALESCE(bonus, 0)` means "use 0 when bonus is NULL". Now the average is 600 / 5 = 120.' },
    { caption: 'Way two: grouping puts all NULLs in **one bucket**. `GROUP BY dept` makes a single NULL group holding Di and Eve. `DISTINCT` likewise keeps one NULL.' },
    { caption: 'Sorting keeps NULLs together too. PostgreSQL puts them **last** when ascending and first when descending; `NULLS FIRST` or `NULLS LAST` lets you choose. Some databases, such as MySQL, put them first.' },
    {
      caption: "Way three: comparisons. `dept NOT IN ('IT', NULL)` returns **no rows at all**, not even Ana in Sales.",
      checkpoint: {
        prompt: "Ana's dept is Sales. Does she pass WHERE dept NOT IN ('IT', NULL)?",
        options: ['Yes: Sales is not IT', 'No: the NULL in the list blocks every row'],
        answer: 1,
        explanation: 'NOT IN means "<> each item, all ANDed together", and any comparison with NULL is UNKNOWN, so the condition is never TRUE.',
      },
    },
    { caption: "`NOT IN` means `dept <> 'IT' AND dept <> NULL`. A comparison with NULL is **UNKNOWN**, and TRUE AND UNKNOWN is UNKNOWN. `WHERE` keeps only TRUE.", duration: 9000 },
    { caption: 'Without the NULL it works. In real queries the NULL hides in a subquery list, so filter NULLs out of the list or use `NOT EXISTS`.' },
    { caption: 'The same rule hits **joins**, which combine tables by matching equal key values (a later lesson). `NULL = NULL` is UNKNOWN, so a NULL key never matches anything.' },
    { caption: 'The interview line: aggregates **skip** NULLs, grouping and sorting put them in **one bucket**, and comparisons with NULL are **UNKNOWN**, which empties NOT IN and blocks join matches.' },
  ],
  Scene,
});
