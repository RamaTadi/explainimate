'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [string, string, number];
const ROWS: readonly Row[] = [
  ['Asha', 'Sales', 52000],
  ['Ben', 'IT', 61000],
  ['Chen', 'Sales', 45000],
  ['Dana', 'HR', 48000],
  ['Eli', 'IT', 70000],
];

const TY = 200;
const RH = 54;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

// which gate is active at each step, which rows pass, and the plain-English line below
const STATES: Record<number, { gate: number; pass: (r: Row) => boolean; note: string; edges?: number[] }> = {
  1: { gate: 0, pass: (r) => r[1] === 'Sales' || r[1] === 'HR', note: "same as: dept = 'Sales' OR dept = 'HR'" },
  2: { gate: 1, pass: (r) => r[2] >= 48000 && r[2] <= 61000, note: 'same as: salary >= 48000 AND salary <= 61000', edges: [1, 3] },
  3: { gate: 2, pass: (r) => r[0].endsWith('a'), note: '%  matches any run of characters, even none: "ends in a"' },
  4: { gate: 2, pass: (r) => r[0][1] === 'e', note: '_  matches exactly one character: "second letter is e"' },
  5: { gate: 2, pass: (r) => r[0].startsWith('A'), note: "LIKE 'A%' finds Asha · = 'A%' wants the exact text A%" },
};

function Scene() {
  const c = useLessonClock();
  const s = c.during(1, 5) ? STATES[c.pick({ 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 })] : undefined;
  const like = c.pick<string>({ 0: "name LIKE '%a'", 4: "name LIKE '_e%'", 5: "name LIKE 'A%'" });
  const gates = [
    { cond: "dept IN ('Sales', 'HR')", sub: 'IN: any value in the list' },
    { cond: 'salary BETWEEN 48000 AND 61000', sub: 'BETWEEN: a range, both ends included' },
    { cond: like, sub: 'LIKE: a text pattern with % and _' },
  ];
  const highlightRows: Record<number, Tone> = {};
  if (s) ROWS.forEach((r, i) => s.pass(r) && (highlightRows[i] = s.edges?.includes(i) ? 'accent' : 'success'));
  const final = c.at(6);
  return (
    <>
      <SceneTitle sub="shortcuts for common WHERE conditions">IN, BETWEEN and LIKE</SceneTitle>

      <Table
        x={40}
        y={TY}
        label="employees"
        columns={['name', 'dept', 'salary']}
        colW={[110, 100, 120]}
        rowH={RH}
        rows={ROWS}
        highlightRows={highlightRows}
        dimRows={s ? ROWS.flatMap((r, i) => (s.pass(r) ? [] : [i])) : []}
      />
      {(s?.edges ?? []).map((i) => (
        <Label key={i} x={384} y={rowY(i)} anchor="start" size="sm" weight={650} tone="accent">
          edge
        </Label>
      ))}

      {gates.map((g, i) => {
        const on = s?.gate === i || final;
        return (
          <Box
            key={i}
            x={720}
            y={TY + 50 + i * 125}
            w={480}
            h={100}
            tone={on ? 'accent' : 'faint'}
            fill={s?.gate === i ? 'soft' : 'surface'}
            glow={s?.gate === i && c.during(2, 2) && i === 1}
            delay={c.at(1) ? 0 : i * 0.15}
          >
            <Label y={-16} size="sm" mono weight={600} tone={on ? 'ink' : 'muted'}>
              {g.cond}
            </Label>
            <Label y={24} size="xs" tone="muted">
              {g.sub}
            </Label>
          </Box>
        );
      })}

      {s && (
        <Label key={s.note} x={500} y={600} size="sm" mono weight={600} tone="accent" wrap={920}>
          {s.note}
        </Label>
      )}
      <Label x={500} y={600} size="sm" mono weight={600} tone="muted" show={final}>
        NOT IN · NOT BETWEEN · NOT LIKE keep the opposite rows
      </Label>
      <Label x={500} y={665} size="sm" weight={600} tone="success" show={final} delay={0.4}>
        Shorter to write, same rows as the long form.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three shortcut filters',
  steps: [
    { caption: 'Three shortcuts for common WHERE tests: **IN** for a list of values, **BETWEEN** for a range, and **LIKE** for a text pattern.' },
    { caption: '`dept IN (\'Sales\', \'HR\')` keeps a row whose value matches **any** item in the list. It is a short way to write several `=` tests joined by OR.' },
    {
      caption: '`BETWEEN 48000 AND 61000` keeps values in the range, and **both ends are included**. Ben (61000) and Dana (48000) sit exactly on the edges, and both pass.',
      checkpoint: {
        prompt: '`salary BETWEEN 48000 AND 61000`: is Ben, who earns exactly 61000, in the result?',
        options: ['Yes: both ends are included', 'No: the top end is excluded', 'Only if you add OR ='],
        answer: 0,
        explanation: 'BETWEEN a AND b means >= a AND <= b, so values equal to either end pass.',
      },
      duration: 8000,
    },
    { caption: '**LIKE** matches text against a pattern. `%` stands for **any run of characters**, even none. `\'%a\'` means "ends in a": Asha and Dana.' },
    { caption: '`_` (underscore) stands for **exactly one** character. `\'_e%\'` means "any first letter, then e, then anything": only Ben.' },
    { caption: 'The wildcards work **only with LIKE**. `=` compares the whole value exactly, so `name = \'A%\'` looks for someone literally named "A%", while `LIKE \'A%\'` finds Asha.' },
    { caption: 'Put **NOT** in front of any of them to keep the other rows. In one line: IN is a list, BETWEEN is an inclusive range, LIKE is a pattern with `%` and `_`.', duration: 8000 },
  ],
  Scene,
});
