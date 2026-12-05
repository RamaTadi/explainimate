'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ROWS = [
  [1, 'Ana', 'Sales'],
  [2, 'Ben', 'IT'],
  [3, 'Cy', 'Sales'],
  [4, 'Di', null],
  [5, 'Eve', 'IT'],
  [6, 'Fay', null],
] as const;
const NULLS = [3, 5];
const REPEATS = [2, 4];

const TX = 40;
const TY = 300;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

type Mark = { text: string; tone: Tone };
const PLUS: Mark = { text: '+1', tone: 'success' };
const SKIP: Mark = { text: 'NULL: skip', tone: 'danger' };
const SEEN: Mark = { text: 'seen: skip', tone: 'warning' };
const MARKS: Record<number, Mark[]> = {
  1: ROWS.map(() => PLUS),
  2: ROWS.map((_, i) => (NULLS.includes(i) ? SKIP : PLUS)),
  3: ROWS.map((_, i) => (NULLS.includes(i) ? SKIP : REPEATS.includes(i) ? SEEN : PLUS)),
  5: ROWS.map(() => PLUS),
};

const CARDS = [
  { expr: 'COUNT(*)', value: 6, from: 1, means: 'rows' },
  { expr: 'COUNT(dept)', value: 4, from: 2, means: 'non-NULL dept' },
  { expr: 'COUNT(DISTINCT dept)', value: 2, from: 3, means: 'different depts' },
  { expr: 'COUNT(1)', value: 6, from: 5, means: 'rows again' },
];
const CX = 470;
const CW = 490;
const cardY = (i: number) => 340 + i * 108;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({
    0: 'SELECT COUNT(*)\nFROM employees;',
    2: 'SELECT COUNT(dept)\nFROM employees;',
    3: 'SELECT COUNT(DISTINCT dept)\nFROM employees;',
    4: 'SELECT COUNT(*), COUNT(dept), COUNT(DISTINCT dept)\nFROM employees;',
    5: 'SELECT COUNT(1)\nFROM employees;',
  });
  const marks = MARKS[s];
  const active = c.pick<number>({ 0: -1, 1: 0, 2: 1, 3: 2, 4: -1, 5: 3, 6: -1 });
  const nullRows: Record<number, Tone> = s === 0 ? { 3: 'warning', 5: 'warning' } : {};
  const dim = s === 2 ? NULLS : s === 3 ? [...NULLS, ...REPEATS] : [];
  return (
    <>
      <SceneTitle sub="same table, three different answers">Three ways to COUNT</SceneTitle>

      <CodeBlock x={TX} y={140} w={920} lang="sql" code={code} show={c.during(1, 5)} />

      <Table columns={['id', 'name', 'dept']} rows={ROWS} x={TX} y={TY} colW={[60, 90, 110]} label="employees" highlightRows={nullRows} highlightCols={s === 2 || s === 3 ? { 2: 'accent' } : {}} dimRows={dim} />
      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="warning" weight={620} wrap={400} show={c.during(0, 0)}>
        two rows have no department: NULL
      </Label>

      {marks?.map((m, i) => (
        <Label key={`${s}-${i}`} x={TX + 280} y={rowY(i)} anchor="start" size="xs" mono weight={650} tone={m.tone} delay={i * 0.12}>
          {m.text}
        </Label>
      ))}

      {CARDS.map((k, i) => {
        const on = active === i;
        const shown = c.at(k.from);
        return (
          <g key={k.expr}>
            <Box x={CX + CW / 2} y={cardY(i)} w={CW} h={92} tone={on ? 'accent' : 'faint'} fill={on ? 'soft' : 'surface'} glow={on && s !== 1} show={shown} />
            <Label x={CX + 24} y={cardY(i) - 14} anchor="start" size="sm" mono weight={650} tone={on ? 'accent' : 'ink'} show={shown}>
              {k.expr}
            </Label>
            <Label x={CX + 24} y={cardY(i) + 22} anchor="start" size="xs" tone="muted" show={shown}>
              {`counts ${k.means}`}
            </Label>
            <Counter x={CX + CW - 30} y={cardY(i) + 14} value={k.value} anchor="end" size="xl" tone={on ? 'accent' : 'ink'} show={shown} />
          </g>
        );
      })}
    </>
  );
}

export default defineChapter({
  title: 'Three ways to count',
  steps: [
    { caption: 'Six employees. The `dept` column has repeats (Sales twice, IT twice) and two **NULLs**: employees with no department yet.' },
    { caption: '`COUNT(*)` adds one for **every row**. It never looks inside a column, so the NULL rows count too: **6**.' },
    {
      caption: '`COUNT(dept)` looks at `dept` in each row. A value adds one; a **NULL is skipped**. Two rows have no department, so the answer is **4**.',
      duration: 7500,
      checkpoint: {
        prompt: 'COUNT(dept) on this table: what does it return?',
        options: ['6', '4', '2'],
        answer: 1,
        explanation: 'COUNT(column) skips the rows where that column is NULL: 6 rows minus 2 NULLs = 4.',
      },
    },
    { caption: '`COUNT(DISTINCT dept)` also skips NULLs, and adds one only for a value it **has not seen yet**. Sales and IT each count once: **2**.', duration: 7500 },
    { caption: 'Same table, three answers: rows, rows with a department, departments in use. Pick the one that matches the **question in words**; the wrong one gives a wrong number with no error.' },
    { caption: '`COUNT(1)`: the constant `1` is never NULL, so every row counts. Same answer as `COUNT(*)`, and **not faster**: the database counts rows either way.' },
    { caption: 'The interview line: `COUNT(*)` counts rows, `COUNT(col)` counts non-NULL values, `COUNT(DISTINCT col)` counts different non-NULL values. `COUNT(1)` is just `COUNT(*)`.' },
  ],
  Scene,
});
