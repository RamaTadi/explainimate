'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

const WITH_ELSE = `SELECT name, salary,
  CASE
    WHEN salary >= 60000 THEN 'high'
    WHEN salary >= 50000 THEN 'mid'
    ELSE 'low'
  END AS band
FROM employees;`;
const NO_ELSE = WITH_ELSE.replace("    ELSE 'low'\n", '');
const SWAPPED = `SELECT name, salary,
  CASE
    WHEN salary >= 50000 THEN 'mid'
    WHEN salary >= 60000 THEN 'high'
    ELSE 'low'
  END AS band
FROM employees;`;

const PEOPLE = [
  ['Asha', 52000],
  ['Ben', 61000],
  ['Chen', 45000],
  ['Dana', 48000],
  ['Eli', 70000],
] as const;

const Y = 130;
const LH = 38;
const ly = (n: number) => codeLineY(Y, n, LH);

// the row walking the ladder: [person index, code line, verdict]
type Walk = readonly [number, number, 'false' | 'true' | 'else'];
const WALK: Record<number, Walk | null> = { 0: null, 2: [0, 3, 'false'], 3: [0, 4, 'true'], 4: [1, 3, 'true'], 5: [2, 5, 'else'], 6: null };

function Scene() {
  const c = useLessonClock();
  const walk = c.pick(WALK);
  const noElse = c.during(7, 7);
  const swapped = c.at(8);
  const bands = c.pick<readonly string[]>({
    0: ['', '', '', '', ''],
    3: ['mid', '', '', '', ''],
    4: ['mid', 'high', '', '', ''],
    5: ['mid', 'high', 'low', '', ''],
    6: ['mid', 'high', 'low', 'low', 'high'],
    8: ['mid', 'mid', 'low', 'low', 'mid'],
  });
  const rows = PEOPLE.map(([n, s], i) => [n, s, noElse && bands[i] === 'low' ? null : bands[i]!] as const);
  const highlightRows: Record<number, Tone> = {};
  if (walk) highlightRows[walk[0]] = 'accent';
  if (noElse) [2, 3].forEach((i) => (highlightRows[i] = 'warning'));
  if (swapped) [1, 4].forEach((i) => (highlightRows[i] = 'danger'));
  const highlight = walk ? [walk[1]] : noElse ? [2, 5] : swapped ? [3, 4] : c.at(1) ? [2, 3, 4, 5, 6] : [];
  const tone: Tone = walk ? (walk[2] === 'false' ? 'danger' : 'success') : noElse ? 'warning' : swapped ? 'danger' : 'accent';
  const person = walk ? PEOPLE[walk[0]]! : null;
  return (
    <>
      <SceneTitle sub="CASE checks WHEN tests top to bottom; the first true one wins">CASE: if / else for every row</SceneTitle>

      <CodeBlock x={40} y={Y} w={600} lineH={LH} lang="sql" code={noElse ? NO_ELSE : swapped ? SWAPPED : WITH_ELSE} highlight={highlight} highlightTone={tone} focus={!!walk} show={c.at(1)} />

      {person && walk && (
        <>
          <Box x={770} y={ly(walk[1])} w={200} h={60} label={`${person[0]} · ${person[1]}`} mono labelSize="sm" tone={tone} fill="soft" glow={walk[2] !== 'false'} />
          <Label key={`${walk[0]}-${walk[1]}`} x={884} y={ly(walk[1])} anchor="start" size="sm" weight={650} tone={tone}>
            {walk[2] === 'false' ? 'false' : walk[2] === 'true' ? 'true' : 'else'}
          </Label>
        </>
      )}
      <Label x={770} y={ly(4) + 70} size="sm" tone="muted" wrap={260} show={c.during(3, 3)}>
        stop here: later lines are not checked
      </Label>

      <Table
        x={40}
        y={470}
        label="result"
        columns={['name', 'salary', 'band']}
        colW={[140, 140, 140]}
        rowH={40}
        rows={rows}
        highlightRows={highlightRows}
        highlightCols={c.during(1, 6) && !walk ? { 2: 'accent' } : {}}
      />
      <Label x={490} y={600} anchor="start" size="sm" weight={620} tone="warning" wrap={460} show={noElse}>
        no ELSE: a row that matches no WHEN gets NULL (no value)
      </Label>
      <Label x={490} y={600} anchor="start" size="sm" weight={620} tone="accent" wrap={460} show={c.during(6, 6)}>
        a computed column: it exists only in the result
      </Label>
      <Label x={490} y={600} anchor="start" size="sm" weight={620} tone="danger" wrap={460} show={swapped}>
        tests swapped: Ben and Eli stop at the mid line first. Put the strictest test at the top.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Each row walks the ladder',
  steps: [
    { caption: 'You want a label for each salary: high, mid or low. A query has no `if` statement, but it has **CASE**: an if / else-if / else that is worked out once for every row.' },
    { caption: 'CASE lists **WHEN** tests, each with a **THEN** value, and an optional **ELSE**. `END` closes it, and `AS band` names the new column.' },
    { caption: 'Take Asha (52000). CASE checks the first WHEN: is 52000 >= 60000? **No**, so it moves down to the next line.' },
    { caption: 'Second WHEN: is 52000 >= 50000? **Yes**. CASE returns `\'mid\'` and **stops**. The lines below are not checked at all.', duration: 7500 },
    {
      caption: 'Ben (61000) passes the very first WHEN, so he gets `\'high\'`. He would pass the second test too, but CASE never looks: **the first true WHEN wins**.',
      checkpoint: {
        prompt: 'Ben earns 61000, which passes both WHEN tests. Which band does he get?',
        options: ["'high'", "'mid'", 'both labels'],
        answer: 0,
        explanation: 'CASE checks from the top and stops at the first WHEN that is true.',
      },
      duration: 8000,
    },
    { caption: 'Chen (45000) fails both WHEN tests, so CASE falls through to **ELSE** and returns `\'low\'`.' },
    { caption: 'The same walk happens for every row, so every row gets a band. The new column exists only in the result: the table itself is not changed.' },
    { caption: 'Leave out ELSE and a row that matches no WHEN gets **NULL**, which means "no value". Chen and Dana now have an empty band.' },
    { caption: 'Because the first true WHEN wins, **order matters**. Swap the two WHEN lines and Ben and Eli stop at `>= 50000` first, so they are wrongly labelled mid. Put the strictest test at the top.', duration: 8000 },
  ],
  Scene,
});
