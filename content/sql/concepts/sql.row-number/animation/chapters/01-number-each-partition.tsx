'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Emp = readonly [number, string, string, number];
const EMP: Emp[] = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'IT', 5000],
  [3, 'Cy', 'Sales', 4000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
  [6, 'Fay', 'Sales', 5000],
];
const pick = (ids: number[]) => ids.map((id) => EMP.find((e) => e[0] === id)!);
const GROUPED = pick([1, 3, 6, 2, 4, 5]);
const SORTED = pick([6, 3, 1, 4, 2, 5]);
const SORTED_RN = [1, 2, 3, 1, 2, 1];
const COMPANY = pick([4, 2, 6, 3, 1, 5]);
const TONE: Record<string, Tone> = { Sales: 'accent', IT: 'info', HR: 'success' };
const PARTS = [
  { dept: 'Sales', from: 0, n: 3 },
  { dept: 'IT', from: 3, n: 2 },
  { dept: 'HR', from: 5, n: 1 },
];

const PART_CODE = 'SELECT name, dept, salary,\n       ROW_NUMBER() OVER (PARTITION BY dept\n                          ORDER BY salary DESC) AS rn\nFROM employees;';
const CODE: Record<number, string> = {
  0: PART_CODE,
  4: 'SELECT name, dept, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn\nFROM employees;',
  5: PART_CODE,
};

const TX = 40;
const TY = 360;
const RH = 50;
const rowTop = (i: number) => TY + RH * (i + 1);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const base = s === 0 ? EMP : s === 1 ? GROUPED : s === 4 ? COMPANY : SORTED;
  const numbered = s >= 3;
  const TW = numbered ? 390 : 300;
  const rn = (i: number) => (s === 4 ? i + 1 : SORTED_RN[i]!);
  const cols = numbered ? ['name', 'dept', 'salary', 'rn'] : ['name', 'dept', 'salary'];
  const rows = base.map((e, i) => (numbered ? [e[1], e[2], e[3], rn(i)] : [e[1], e[2], e[3]]));

  const tint: Record<number, Tone> = {};
  if (s >= 1 && s !== 4) base.forEach((e, i) => (tint[i] = TONE[e[2]]!));
  if (s === 4) {
    tint[1] = 'warning';
    tint[2] = 'warning';
  }
  const dim = s === 5 ? [1, 2, 4] : [];
  const codeHl = s === 1 ? [2] : s === 2 ? [3] : s === 4 ? [2] : [2, 3];

  return (
    <>
      <SceneTitle sub="number the rows 1, 2, 3 in the order you choose">ROW_NUMBER</SceneTitle>

      <CodeBlock key={CODE[s] ? s : 'k'} x={40} y={140} w={920} lineH={38} lang="sql" code={CODE[s] ?? PART_CODE} highlight={codeHl} highlightTone={s === 4 ? 'warning' : 'accent'} />

      <Table
        key={numbered ? 'rn' : 'plain'}
        x={TX}
        y={TY}
        label={s === 0 ? 'employees (stored table)' : 'result (temporary)'}
        columns={cols}
        colW={numbered ? [90, 100, 110, 90] : [90, 100, 110]}
        rows={rows}
        rowKeys={base.map((e) => e[0])}
        highlightRows={tint}
        highlightCols={numbered ? { 3: s === 4 ? 'warning' : 'accent' } : s === 2 ? { 2: 'accent' } : {}}
        dimRows={dim}
      />

      {PARTS.map((p, pi) => {
        const top = rowTop(p.from);
        const h = p.n * RH;
        return (
          <g key={p.dept}>
            <Box x={TX + TW / 2} y={top + h / 2} w={TW + 16} h={h - 6} fill="none" dashed tone={TONE[p.dept]} show={s >= 1 && s <= 3} delay={0.4 + pi * 0.15} />
            <Label x={TX + TW + 30} y={top + h / 2} anchor="start" size="sm" mono weight={650} tone={TONE[p.dept]} show={s === 1} delay={0.4 + pi * 0.15}>
              {`${p.dept} partition`}
            </Label>
            <Label x={TX + TW + 30} y={top + h / 2} anchor="start" size="sm" mono weight={650} tone={TONE[p.dept]} show={s === 3} delay={0.3 + pi * 0.25}>
              {p.n === 1 ? 'restart: 1' : `restart: 1 to ${p.n}`}
            </Label>
          </g>
        );
      })}

      <Label x={500} y={TY + 100} anchor="start" size="sm" tone="muted" wrap={460} show={s === 0}>
        goal: number the employees inside each department, highest salary first
      </Label>
      <Label x={500} y={TY + 100} anchor="start" size="sm" tone="accent" weight={620} wrap={460} show={s === 2}>
        ORDER BY salary DESC inside OVER lines up each partition: this order decides who gets number 1
      </Label>
      <Label x={500} y={TY + 100} anchor="start" size="sm" tone="warning" weight={620} wrap={460} show={s === 4}>
        Ben and Fay tie at 5000: one gets 2, the other 3, and which one is arbitrary
      </Label>
      <Label x={500} y={TY + 230} anchor="start" size="sm" mono tone="success" weight={620} wrap={460} show={s === 4} delay={0.6}>
        fix: ORDER BY salary DESC, id
      </Label>
      <Label x={500} y={TY + 100} anchor="start" size="sm" tone="success" weight={620} wrap={460} show={s === 5}>
        keep rn = 1: the top earner of each department (Fay, Di, Eve)
      </Label>
      <Label x={500} y={TY + 230} anchor="start" size="sm" tone="muted" wrap={460} show={s === 5} delay={0.5}>
        window functions are not allowed in WHERE, so compute rn in a subquery and filter outside
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Number the rows in each partition',
  steps: [
    { caption: 'Goal: number the employees **inside each department**, highest salary first. `ROW_NUMBER()` hands out 1, 2, 3 in the order written inside `OVER`.', duration: 8000 },
    { caption: 'First **`PARTITION BY dept`** splits the rows into partitions: Sales, IT and HR. Each partition will be numbered on its own.' },
    { caption: 'Then **`ORDER BY salary DESC`** inside `OVER` sorts each partition. This order is what decides who gets number 1: Fay in Sales, Di in IT.', duration: 8000 },
    {
      caption: 'Now the rows are counted **1, 2, 3** down each partition, and the count **restarts at 1** in the next one. Six rows in, six rows out, each with its number.',
      duration: 9000,
      checkpoint: {
        prompt: 'Di is the first IT row, right after the three Sales rows. What rn does Di get?',
        options: ['4', '1', '2'],
        answer: 1,
        explanation: 'The numbering restarts at 1 in every partition. Di has the highest IT salary, so Di is 1 in the IT partition.',
      },
    },
    { caption: 'Without `PARTITION BY` the whole company is one list. Ben and Fay **tie** at 5000, but `ROW_NUMBER` never repeats a number: one gets 2, the other 3, **arbitrarily**. Add a tiebreaker such as `id` to make it fixed.', duration: 10000 },
    { caption: 'Keep only **rn = 1** and you get each department\'s top earner. Interview line: ROW_NUMBER numbers rows in the OVER order, restarts per partition, and **breaks ties arbitrarily** unless you add a tiebreaker.', duration: 10000 },
  ],
  Scene,
});
