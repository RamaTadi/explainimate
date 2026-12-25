'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = M, warning = F, muted = any other value, accent = the CASE at work, danger = lost values.
const QUERY = `UPDATE staff
SET gender = CASE gender
  WHEN 'M' THEN 'F'
  WHEN 'F' THEN 'M'
  ELSE gender
END;`;
const TWO = `UPDATE staff SET gender = 'F' WHERE gender = 'M';
UPDATE staff SET gender = 'M' WHERE gender = 'F';`;

const STAFF = [
  ['Ana', 'F', 'M'],
  ['Ben', 'M', 'F'],
  ['Cara', 'F', 'M'],
  ['Dev', 'M', 'F'],
  ['Eli', 'X', 'X'],
] as const;
const toneOf = (v: string): Tone => (v === 'M' ? 'info' : v === 'F' ? 'warning' : 'muted');
/** The step in which each row is worked out. */
const DONE_AT = [1, 2, 3, 3, 4];

const TX = 60;
const TY = 398;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const OLD_X = TX + 110 + 26;
const NEW_X = TX + 110 + 130 + 26;
const CASE: Point = [720, rowY(2)];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const now = STAFF.map((_, i) => i).filter((i) => DONE_AT[i] === s);
  const tint: Record<number, Tone> = Object.fromEntries(now.map((i) => [i, 'accent']));
  const trap = s === 5;

  return (
    <>
      <SceneTitle>{trap ? 'The trap: two separate updates' : 'Swap M and F in one statement'}</SceneTitle>
      <CodeBlock x={40} y={100} w={trap ? 800 : 480} lineH={36} lang="sql" code={trap ? TWO : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3], 3: [3, 4], 4: [5], 5: [1, 2], 6: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="staff" columns={['name', 'old value', 'new value']} rows={STAFF.map((r) => [r[0], '', ''])} x={TX} y={TY} rowH={RH} colW={[110, 130, 130]} highlightRows={tint} show={!trap} />
      {STAFF.map((r, i) => (
        <Label key={`o${r[0]}`} x={OLD_X} y={rowY(i)} mono weight={700} size="sm" tone={toneOf(r[1])} show={!trap} opacity={s === 6 ? 0.35 : 1}>
          {r[1]}
        </Label>
      ))}
      {STAFF.map((r, i) => (
        <Label key={`n${r[0]}`} x={NEW_X} y={rowY(i)} mono weight={700} size="sm" tone={toneOf(r[2])} show={!trap && s >= DONE_AT[i]!} delay={s === DONE_AT[i] ? 2.9 + (i === 3 ? 0.4 : 0) : 0}>
          {r[2]}
        </Label>
      ))}
      <Box x={CASE[0]} y={CASE[1]} w={250} h={130} label="CASE" sub={c.pick<string>({ 0: '', 1: "'F' gives 'M'", 2: "'M' gives 'F'", 3: 'each row once', 4: 'no match: ELSE' })} mono tone="accent" show={c.during(1, 4)} />
      {now.map((i) => (
        <Travel key={`${s}in${i}`} path={[[OLD_X, rowY(i)], [CASE[0] - 125, CASE[1] - 20]]} label={STAFF[i]![1]} tone={toneOf(STAFF[i]![1])} delay={0.4 + (i === 3 ? 0.4 : 0)} duration={1} absorb />
      ))}
      {now.map((i) => (
        <Travel key={`${s}out${i}`} path={[[CASE[0] - 125, CASE[1] + 20], [NEW_X, rowY(i)]]} label={STAFF[i]![2]} tone={toneOf(STAFF[i]![2])} delay={1.9 + (i === 3 ? 0.4 : 0)} duration={1} absorb />
      ))}

      <Label key={`t${s}`} x={560} y={s === 0 || s === 6 ? rowY(2) : 180} anchor="start" weight={650} tone={s === 6 ? 'success' : 'accent'} wrap={400} show={!trap} delay={0.3}>
        {c.pick<string>({
          0: 'M and F were entered the wrong way round. X must stay X.',
          1: 'Ana: old F, new M',
          2: 'Ben: old M, new F',
          3: 'A row is read once and written once',
          4: 'Eli: X stays X.\nWithout ELSE it becomes NULL.',
          6: 'M and F are swapped, and X did not change',
        })}
      </Label>

      <Table
        label="two updates, one after the other"
        columns={['name', 'start', 'after 1st', 'after 2nd']}
        rows={STAFF.map((r) => [r[0], r[1], '', ''])}
        x={TX}
        y={300}
        rowH={RH}
        colW={[110, 110, 150, 150]}
        show={trap}
      />
      {STAFF.flatMap((r, i) => {
        const other = r[1] === 'X';
        return [
          <Label key={`a${i}`} x={TX + 234} y={300 + RH * (i + 1) + RH / 2} anchor="start" mono size="sm" weight={700} tone={other ? 'muted' : 'warning'} show={trap} delay={1 + i * 0.1}>
            {other ? 'X' : 'F'}
          </Label>,
          <Label key={`b${i}`} x={TX + 384} y={300 + RH * (i + 1) + RH / 2} anchor="start" mono size="sm" weight={700} tone={other ? 'muted' : 'danger'} show={trap} delay={3 + i * 0.1}>
            {other ? 'X' : 'M'}
          </Label>,
        ];
      })}
      <Label x={620} y={420} anchor="start" weight={650} tone="danger" wrap={350} show={trap} delay={3.8}>
        After the first update nobody can tell the two groups apart. Everyone ends as M.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Swap the values M and F with one UPDATE',
  steps: [
    { caption: 'In this table, M and F were entered the wrong way round. We must swap them with **one** `UPDATE`. Any other value must stay as it is.' },
    { caption: '`UPDATE` goes through the rows. For Ana, `CASE` reads the old value F. The line `WHEN \'F\'` matches, so the new value is M.', duration: 8500 },
    { caption: 'Ben has the old value M. Now `WHEN \'M\'` matches, and the new value is F.' },
    { caption: 'Cara and Dev work the same way. `CASE` stops at the first match, so a value is **never swapped back**.', duration: 8000 },
    { caption: 'Eli has X, and no `WHEN` matches. `ELSE gender` keeps the old value. If you leave out `ELSE`, the result is `NULL`, which means "no value", and X is lost.', duration: 9500 },
    {
      caption: 'Why not two simple updates? The first turns every M into F. The second then sees **only F** and turns all of them into M. The original values are gone.',
      duration: 11000,
      checkpoint: {
        prompt: 'First set every M to F. Then set every F to M. What is in the four M/F rows at the end?',
        options: ['M and F, swapped', 'Only M', 'Only F'],
        answer: 1,
        explanation: 'After the first update all four rows are F, so the second update changes all four to M.',
      },
    },
    { caption: 'One statement is enough. Say it as: *I use CASE inside SET, so every row picks its new value from its old value in one pass*.', duration: 8000 },
  ],
  Scene,
});
