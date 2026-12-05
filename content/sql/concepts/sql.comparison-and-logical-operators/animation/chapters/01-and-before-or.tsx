'use client';
import { Box, Brace, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const OPS: readonly (readonly [string, string])[] = [
  ['=', 'equal'],
  ['<>', 'not equal'],
  ['<', 'less than'],
  ['>', 'more than'],
  ['<=', 'at most'],
  ['>=', 'at least'],
];

const NAIVE = "SELECT name\nFROM employees\nWHERE dept = 'Sales' OR dept = 'IT' AND salary > 60000;";
const FIXED = "SELECT name\nFROM employees\nWHERE (dept = 'Sales' OR dept = 'IT') AND salary > 60000;";

const ROWS = [
  ['Asha', 'Sales', 52000],
  ['Ben', 'IT', 61000],
  ['Chen', 'Sales', 45000],
  ['Dana', 'HR', 48000],
  ['Eli', 'IT', 70000],
] as const;

// x of character index i on code line 3 (CodeBlock x=40 + 52 gutter, mono 0.6em at 24u)
const cx = (i: number) => 92 + i * 14.4;
const TY = 420;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

type Verdict = readonly [Tone | null, string];
const NAIVE_V: readonly Verdict[] = [
  ['danger', 'kept: Sales alone is enough'],
  ['success', 'kept'],
  ['danger', 'kept: Sales alone is enough'],
  [null, 'dropped'],
  ['success', 'kept'],
];
const FIXED_V: readonly Verdict[] = [
  [null, 'dropped: 52000 is not > 60000'],
  ['success', 'kept'],
  [null, 'dropped: 45000 is not > 60000'],
  [null, 'dropped'],
  ['success', 'kept'],
];

function Scene() {
  const c = useLessonClock();
  const fixed = c.at(4);
  const verdicts = fixed ? FIXED_V : NAIVE_V;
  const judged = c.during(3, 3) || c.during(5, 5);
  const highlightRows: Record<number, Tone> = {};
  if (judged) verdicts.forEach(([t], i) => t && (highlightRows[i] = t));
  const body = c.during(1, 5);
  return (
    <>
      <SceneTitle sub="AND is worked out before OR, unless parentheses say otherwise">Operators and precedence</SceneTitle>

      {/* step 0: comparison operators */}
      {OPS.map(([op, meaning], i) => (
        <Box key={op} x={100 + i * 160} y={330} w={150} h={100} label={op} sub={meaning} mono labelSize="lg" tone="accent" fill="soft" show={c.during(0, 0)} delay={i * 0.08} />
      ))}
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={c.during(0, 0)}>
        each one gives true or false · != also means not equal
      </Label>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={fixed ? FIXED : NAIVE} highlight={body ? [3] : []} show={body} />

      <Brace x1={cx(24)} x2={cx(54)} y={262} label="grouped first" tone="accent" show={c.during(2, 3)} />
      <Brace x1={cx(6)} x2={cx(37)} y={262} label="grouped first" tone="success" show={c.during(4, 5)} />
      <Label x={40} y={352} anchor="start" size="sm" mono tone="accent" show={c.during(2, 3)}>
        reads as: dept = 'Sales' OR (dept = 'IT' AND salary &gt; 60000)
      </Label>

      <Table
        x={40}
        y={TY}
        label="employees"
        columns={['name', 'dept', 'salary']}
        colW={[120, 110, 120]}
        rowH={RH}
        rows={ROWS}
        highlightRows={highlightRows}
        dimRows={judged ? verdicts.flatMap(([t], i) => (t ? [] : [i])) : []}
        show={body}
      />
      {ROWS.map((r, i) => (
        <Label key={`${fixed}-${r[0]}`} x={420} y={rowY(i)} anchor="start" size="sm" weight={600} tone={verdicts[i]![0] ?? 'faint'} show={judged}>
          {verdicts[i]![1]}
        </Label>
      ))}

      {/* final: the precedence ladder */}
      {['NOT', 'AND', 'OR'].map((k, i) => (
        <Box key={k} x={260 + i * 240} y={330} w={170} h={100} label={k} sub={['first', 'second', 'last'][i]} mono labelSize="lg" tone={i === 0 ? 'accent' : 'ink'} fill="soft" show={c.at(6)} delay={i * 0.15} />
      ))}
      <Label x={500} y={460} size="sm" tone="muted" show={c.at(6)}>
        (comparisons such as = and &gt; are worked out before all three)
      </Label>
      <Label x={500} y={560} size="md" weight={650} tone="success" wrap={860} show={c.at(6)} delay={0.5}>
        Mixing AND with OR? Always write the parentheses.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'AND is grouped before OR',
  steps: [
    { caption: 'Conditions are built from **comparison operators**: `=`, `<>` (not equal), `<`, `>`, `<=` and `>=`. Each compares two values and gives true or false. Most databases also accept `!=` for not equal.' },
    { caption: 'The goal: staff in Sales **or** IT who earn **more than 60000**. A first try joins the three tests with OR and AND, with no parentheses.' },
    { caption: 'Just as `×` comes before `+` in arithmetic, SQL applies **AND before OR**. So it groups `dept = \'IT\' AND salary > 60000` together first.', duration: 8000 },
    {
      caption: 'Read that way, any Sales row passes, whatever its salary. Asha (52000) and Chen (45000) **slip in**: 4 rows instead of the 2 we wanted.',
      checkpoint: {
        prompt: 'How many rows does the query without parentheses return?',
        options: ['2: Ben and Eli', '4: Asha, Ben, Chen and Eli', '0'],
        answer: 1,
        explanation: 'It means "Sales, or (IT and over 60000)", so both Sales rows pass whatever they earn.',
      },
      duration: 8000,
    },
    { caption: '**Parentheses** override the default order. `(dept = \'Sales\' OR dept = \'IT\')` is worked out first, then AND applies the salary test to everyone.' },
    { caption: 'Now only Ben and Eli pass. Same three tests, different grouping, different answer, and no error message to warn you.' },
    { caption: 'The full order: comparisons first, then **NOT**, then **AND**, then **OR**. Rule of thumb: whenever you mix AND and OR, write the parentheses so the reader never has to guess.', duration: 8000 },
  ],
  Scene,
});
