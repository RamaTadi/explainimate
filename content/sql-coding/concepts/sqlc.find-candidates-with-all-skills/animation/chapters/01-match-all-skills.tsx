'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a wanted skill, accent = the count, success = has all three, danger = dropped.
const FIRST_TRY = `SELECT candidate_id
FROM candidates
WHERE skill = 'Python' AND skill = 'Tableau';`;
const QUERY = `SELECT candidate_id
FROM candidates
WHERE skill IN ('Python', 'Tableau', 'PostgreSQL')
GROUP BY candidate_id
HAVING COUNT(DISTINCT skill) = 3;`;

type Row = readonly [id: number, skill: string];
const ROWS: Row[] = [
  [1, 'Python'],
  [2, 'Python'],
  [1, 'Tableau'],
  [3, 'Tableau'],
  [1, 'PostgreSQL'],
  [2, 'Excel'],
  [2, 'Tableau'],
];
const TX = 40;
const TY = 350;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const GX: Record<number, number> = { 1: 510, 2: 702, 3: 894 };
/** [row in the table, slot inside the candidate's group] for the six rows that pass WHERE. */
const CHIPS = [
  [0, 0],
  [1, 0],
  [2, 1],
  [3, 0],
  [4, 2],
  [6, 1],
] as const;
const PATHS: Point[][] = CHIPS.map(([r, slot]) => [
  [TX + 255, rowY(r)],
  [GX[ROWS[r]![0]]!, 425 + slot * 50],
]);
const COUNT: Record<number, number> = { 1: 3, 2: 2, 3: 1 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  if (s === 1) tint[0] = 'warning';
  if (s === 2) ROWS.forEach((r, i) => (tint[i] = r[1] === 'Excel' ? 'danger' : 'info'));

  return (
    <>
      <SceneTitle>Candidates with all three skills</SceneTitle>
      <CodeBlock x={40} y={95} w={740} lineH={34} lang="sql" title="first try" code={FIRST_TRY} highlight={[3]} highlightTone="danger" show={s === 1} />
      <CodeBlock x={40} y={95} w={800} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [3], 3: [4], 4: [5], 6: [1] })} show={s !== 1} />

      <Table
        label="candidates"
        columns={['candidate_id', 'skill']}
        rows={ROWS}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[170, 175]}
        highlightRows={tint}
        dimRows={s >= 3 ? [0, 1, 2, 3, 4, 5, 6] : []}
      />

      <Label x={440} y={470} anchor="start" size="sm" weight={650} wrap={520} show={s === 0}>
        {'Must have: Python, Tableau and PostgreSQL'}
      </Label>
      <Label x={440} y={rowY(0)} anchor="start" size="sm" weight={650} tone="warning" wrap={520} show={s === 1} delay={0.4}>
        {"skill = 'Python' is true, skill = 'Tableau' is false"}
      </Label>
      <Label x={440} y={rowY(3)} anchor="start" size="sm" weight={650} tone="danger" wrap={520} show={s === 1} delay={1.1}>
        One row holds one skill, so no row passes: 0 rows
      </Label>
      <Label x={440} y={rowY(5)} anchor="start" size="sm" weight={650} tone="danger" wrap={520} show={s === 2} delay={0.5}>
        Excel is not on the list: dropped
      </Label>

      {[1, 2, 3].map((id) => {
        const win = id === 1;
        return (
          <Box key={id} x={GX[id]!} y={510} w={176} h={270} tone={s >= 5 ? (win ? 'success' : 'danger') : 'muted'} show={c.at(3)} glow={s === 6 && win} opacity={s >= 5 && !win ? 0.4 : 1} />
        );
      })}
      {[1, 2, 3].map((id) => (
        <Label key={id} x={GX[id]!} y={350} size="sm" mono tone="muted" show={c.at(3)}>
          {`id ${id}`}
        </Label>
      ))}
      {CHIPS.map(([r], i) => (
        <Travel key={r} path={PATHS[i]!} label={ROWS[r]![1]} size="xs" tone="info" delay={0.3 + i * 0.25} duration={1} show={c.at(3)} />
      ))}
      {[1, 2, 3].map((id, i) => (
        <Label key={id} x={GX[id]!} y={590} size="sm" weight={700} tone={s >= 5 ? (id === 1 ? 'success' : 'danger') : 'accent'} show={c.at(4)} delay={s === 4 ? 0.3 + i * 0.4 : 0}>
          {`count = ${COUNT[id]}`}
        </Label>
      ))}
      {[1, 2, 3].map((id, i) => (
        <Label key={id} x={GX[id]!} y={680} size="sm" weight={650} tone={id === 1 ? 'success' : 'danger'} show={s === 5} delay={0.4 + i * 0.3}>
          {id === 1 ? 'kept' : 'dropped'}
        </Label>
      ))}
      <Label x={702} y={695} weight={700} tone="success" show={s === 6} delay={0.3}>
        Result: candidate_id = 1
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep, group, count to three',
  steps: [
    { caption: 'Each row says that one candidate has one skill. We want the candidates who have **all three** required skills.' },
    { caption: 'A first idea is to join the tests with `AND`. But `WHERE` looks at **one row at a time**, and one row can never be Python and Tableau at once.', duration: 9000 },
    { caption: 'So first keep every row with a wanted skill. `IN` means "is one of this list". The Excel row is dropped.' },
    { caption: '`GROUP BY candidate_id` gathers the remaining rows into one group per candidate.' },
    { caption: '`COUNT(DISTINCT skill)` counts the **different** skills in each group. If the same skill were stored twice, it would still count once.', duration: 8500 },
    {
      caption: '`HAVING` filters whole groups. Only candidate 1 reaches 3. Candidate 2 has just **two wanted** skills.',
      duration: 8000,
      checkpoint: {
        prompt: 'Candidate 2 has three rows in the table: Python, Excel and Tableau. Does `HAVING COUNT(DISTINCT skill) = 3` keep candidate 2?',
        options: ['Yes, three rows', 'No, only two are left'],
        answer: 1,
        explanation: 'WHERE removed the Excel row before the counting. Two wanted skills remain, so the count is 2.',
      },
    },
    { caption: 'The result is candidate 1. Say it as: *keep the wanted skills, group by person, and check that the count equals the length of the list*.', duration: 8000 },
  ],
  Scene,
});
