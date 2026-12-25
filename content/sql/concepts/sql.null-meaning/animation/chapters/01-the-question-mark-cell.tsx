'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const EMP = [
  ['Asha', 0, 'Ash'],
  ['Ben', null, "''"],
  ['Chen', 500, null],
] as const;

const CODE: Record<number, string> = {
  3: 'SELECT name, bonus + 100 AS new_bonus\nFROM employees;',
  4: 'SELECT name, bonus\nFROM employees\nWHERE bonus = 0;',
  5: 'SELECT name, bonus\nFROM employees\nWHERE bonus IS NULL;',
};
const RESULT: Record<number, { cols: string[]; rows: (string | number | null)[][] }> = {
  3: { cols: ['name', 'new_bonus'], rows: [['Asha', 100], ['Ben', null], ['Chen', 600]] },
  4: { cols: ['name', 'bonus'], rows: [['Asha', 0]] },
  5: { cols: ['name', 'bonus'], rows: [['Ben', null]] },
};

const TY = 330;
const RH = 60;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const KINDS = [
  { v: '0', title: 'zero', sub: 'a known number', tone: 'info' as Tone },
  { v: "''", title: 'empty text', sub: 'known: no characters', tone: 'info' as Tone },
  { v: '?', title: 'NULL', sub: 'unknown or missing', tone: 'accent' as Tone },
];

function Scene() {
  const c = useLessonClock();
  const intro = c.during(0, 2);
  const step = c.pick<number>({ 0: 0, 3: 3, 4: 4, 5: 5, 6: 6 });
  const res = RESULT[step];
  const highlightRows: Record<number, Tone> = {};
  if (c.during(0, 0)) highlightRows[1] = 'accent';
  if (c.during(3, 3)) highlightRows[1] = 'accent';
  return (
    <>
      <SceneTitle sub="NULL means no value is known: not 0, not empty text">What NULL is</SceneTitle>

      {/* the three kinds of "nothing" */}
      {KINDS.map((k, i) => (
        <Box key={k.title} x={180 + i * 320} y={210} w={290} h={130} tone={k.tone} fill="soft" glow={i === 2 && (c.during(1, 1) || c.at(6))} show={c.during(1, 2) || c.at(6)} delay={i * 0.2}>
          <Label y={-30} size="lg" mono weight={650} tone={k.tone}>
            {k.v}
          </Label>
          <Label y={14} size="sm" weight={650}>
            {k.title}
          </Label>
          <Label y={44} size="xs" tone="muted">
            {k.sub}
          </Label>
        </Box>
      ))}

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={CODE[step] ?? CODE[5]!} highlight={[step === 3 ? 1 : 3]} show={!!res} />

      <Table x={40} y={TY} label="employees" columns={['name', 'bonus', 'nickname']} colW={[110, 110, 130]} rowH={RH} rows={EMP} highlightRows={highlightRows} highlightCols={c.during(4, 5) ? { 1: 'accent' } : {}} />

      <Label x={420} y={rowY(1)} anchor="start" size="sm" weight={620} tone="accent" show={c.during(0, 0)}>
        Ben's bonus: NULL, no value recorded
      </Label>
      {intro && c.at(2) && (
        <>
          <Label x={420} y={rowY(0)} anchor="start" size="sm" tone="info" weight={600}>
            bonus is known: zero
          </Label>
          <Label x={420} y={rowY(1)} anchor="start" size="sm" tone="accent" weight={600} wrap={620}>
            bonus unknown · nickname known to be empty
          </Label>
          <Label x={420} y={rowY(2)} anchor="start" size="sm" tone="accent" weight={600}>
            nickname unknown
          </Label>
        </>
      )}

      <Table
        x={560}
        y={TY}
        label="result"
        columns={res?.cols ?? []}
        colW={[130, 160]}
        rowH={RH}
        rows={res?.rows ?? []}
        rowKeys={(res?.rows ?? []).map((r) => `${step}-${r[0]}`)}
        highlightRows={step === 3 ? { 1: 'accent' } : step === 5 ? { 0: 'success' } : {}}
        show={!!res}
      />
      <Label x={560} y={TY + RH * 2 + 40} anchor="start" size="sm" weight={620} tone="muted" wrap={400} show={c.during(4, 4)}>
        Ben is not here: his bonus might be 0, nobody knows
      </Label>

      <Label x={420} y={rowY(0)} anchor="start" size="md" weight={650} tone="accent" show={c.at(6)}>
        NULL = unknown or missing
      </Label>
      <Label x={420} y={rowY(1) + 10} anchor="start" size="sm" tone="muted" show={c.at(6)}>
        arithmetic with NULL gives NULL
      </Label>
      <Label x={420} y={rowY(2)} anchor="start" size="sm" tone="muted" show={c.at(6)}>
        find it with IS NULL, never = NULL
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The question-mark cell',
  steps: [
    { caption: 'Ben\'s bonus has not been decided yet, so the database stores **NULL** in that cell. NULL is a marker that means *no value is known here*.' },
    { caption: 'NULL is easy to confuse with two real values. `0` is a known number. `\'\'`, the **empty string**, is known text with no characters. NULL is neither: think of it as a **question mark**.', duration: 8000 },
    { caption: 'So the cells say different things. Asha\'s bonus is known to be zero. Ben\'s bonus is unknown, but his nickname is known to be empty. Chen\'s nickname is unknown.' },
    {
      caption: 'Arithmetic with an unknown gives an unknown. `bonus + 100` is 100 for Asha and 600 for Chen, but for Ben it is **NULL**: unknown plus 100 is still unknown.',
      checkpoint: {
        prompt: 'Ben\'s bonus is NULL. What is `bonus + 100` for Ben?',
        options: ['100', 'NULL', 'an error'],
        answer: 1,
        explanation: 'NULL is not 0. Adding to an unknown value gives an unknown value: NULL.',
      },
      duration: 8000,
    },
    { caption: '`WHERE bonus = 0` returns only Asha. Ben\'s bonus is not treated as 0: it **might** be 0, or anything else, so the test cannot say yes.' },
    { caption: 'To find missing values, ask directly with **IS NULL**. Writing `bonus = NULL` does not work; the next lesson shows why.' },
    { caption: 'In one line: **NULL means unknown or missing**. It is not zero and not empty text, it spreads through arithmetic, and you test for it with IS NULL.', duration: 7500 },
  ],
  Scene,
});
