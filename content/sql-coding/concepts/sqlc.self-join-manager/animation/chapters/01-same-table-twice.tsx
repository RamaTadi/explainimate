'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the employee row being matched (e), info = the manager row it finds (m), warning = no manager, danger = the trap.
const query = (join: string) => `SELECT e.name AS employee, m.name AS manager
FROM employees e
${join} employees m
  ON e.manager_id = m.id
ORDER BY e.id;`;

const EMPS = [
  [1, 'Ana', null],
  [2, 'Ben', 1],
  [3, 'Cara', 1],
  [4, 'Dev', 2],
  [5, 'Eli', 2],
] as const;
/** Result rows in the order the lesson finds them; the last step sorts them by id. */
const FOUND = [
  ['Ben', 'Ana'],
  ['Cara', 'Ana'],
  ['Dev', 'Ben'],
  ['Eli', 'Ben'],
  ['Ana', null],
] as const;
const SORTED = [FOUND[4], ...FOUND.slice(0, 4)];

const TY = 370;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EX = 40;
const E_END = EX + 280;
const MX = 450;
const M_END = MX + 140;
const RX = 690;
/** Employee row → manager row, in FOUND order. */
const LINKS = [
  [1, 0],
  [2, 0],
  [3, 1],
  [4, 1],
] as const;
const TO_RESULT: Point[][] = LINKS.map(([, m], i) => [[M_END - 30, rowY(m)], [RX + 120, rowY(i)]]);
const NULL_PATH: Point[] = [[E_END - 30, rowY(0)], [E_END + 50, 690], [RX - 40, 690], [RX + 60, rowY(4)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const found = c.pick({ 0: 0, 2: 1, 3: 2, 4: 4, 5: 5, 6: 4, 7: 5 });
  /** Links explained on this step. */
  const live = c.pick<number[]>({ 0: [], 2: [0], 3: [1], 4: [2, 3], 5: [] });
  const rows = s === 7 ? SORTED : FOUND.slice(0, found);

  const eTint: Record<number, Tone> = {};
  const mTint: Record<number, Tone> = {};
  live.forEach((l) => {
    eTint[LINKS[l]![0]] = 'accent';
    mTint[LINKS[l]![1]] = 'info';
  });
  if (s === 5) eTint[0] = 'warning';
  if (s === 6) eTint[0] = 'danger';
  const rTint: Record<number, Tone> = {};
  if (s === 5) rTint[4] = 'warning';
  if (s === 7) rTint[0] = 'warning';
  live.forEach((l) => (rTint[l] = 'accent'));

  return (
    <>
      <SceneTitle>Employee next to manager</SceneTitle>
      <CodeBlock x={40} y={92} w={760} lineH={38} lang="sql" code={query(s === 6 ? 'JOIN' : 'LEFT JOIN')} focus highlightTone={s === 6 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4], 5: [3], 7: [5] })} />

      <Table label={s === 0 ? 'employees' : 'employees e'} columns={['id', 'name', 'manager_id']} rows={EMPS.map((e) => [...e])} x={EX} y={TY} rowH={RH} colW={[50, 80, 150]} highlightRows={eTint} />
      <Table label="employees m" columns={['id', 'name']} rows={EMPS.map((e) => [e[0], e[1]])} x={MX} y={TY} rowH={RH} colW={[50, 90]} highlightRows={mTint} show={c.at(1)} />

      {LINKS.map(([e, m], l) => (
        <Arrow key={l} from={[E_END, rowY(e)]} to={[MX, rowY(m)]} trim={[4, 6]} tone="accent" show={live.includes(l)} delay={0.2 + (s === 4 && l === 3 ? 0.4 : 0)} />
      ))}
      <Label x={(E_END + MX) / 2} y={rowY(0)} size="sm" weight={650} tone={s === 6 ? 'danger' : 'warning'} show={c.during(5, 6)} delay={0.4}>
        no match
      </Label>

      <Table
        label="result"
        columns={['employee', 'manager']}
        rows={rows.map((r) => [r[0], r[1]])}
        rowKeys={rows.map((r) => r[0])}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[130, 130]}
        highlightRows={rTint}
        show={c.at(2)}
        delay={c.during(2, 4) ? 1.7 : s === 5 ? 1.9 : 0}
      />
      {live.map((l, i) => (
        <Travel key={l} path={TO_RESULT[l]!} label={FOUND[l]!.join(' + ')} tone="info" delay={0.8 + i * 0.3} duration={0.9} absorb />
      ))}
      {s === 5 && <Travel path={NULL_PATH} label="Ana + NULL" tone="warning" delay={0.7} duration={1.3} absorb />}

      <Label x={400} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={540} show={s === 0}>
        Ben has manager_id 1. Whose name is that? The answer is in the same table.
      </Label>
      <Label x={630} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={330} show={s === 1} delay={0.4}>
        One table, read twice: e for employees, m for managers
      </Label>
      <Label x={RX} y={715} anchor="start" size="sm" weight={650} tone="danger" show={s === 6} delay={0.6}>
        Ana is missing
      </Label>
    </>
  );
}

export default defineChapter({
  title: "List each employee with their manager's name",
  steps: [
    { caption: 'Every employee row stores the manager only as an id. We want to show the manager’s **name**, and we must keep Ana, who has no manager.' },
    { caption: 'The names are in the same table, so we read it **twice**. The short names `e` (employee) and `m` (manager) tell the two copies apart. This is called a **self join**.' },
    { caption: 'Ben has `manager_id` 1. In copy `m`, id 1 is Ana. So the result gets the row Ben, Ana.' },
    { caption: 'Cara also has `manager_id` 1 and finds the same row. One manager can match many employees.' },
    { caption: 'Dev and Eli have `manager_id` 2, which is Ben. Ben is an employee in copy `e` and a manager in copy `m`.' },
    {
      caption: 'Ana’s `manager_id` is NULL, which means "no value", so it matches nobody. `LEFT JOIN` still keeps the row and puts **NULL** in the manager column.',
      duration: 10000,
      checkpoint: {
        prompt: 'Ana’s `manager_id` is NULL. What does the `LEFT JOIN` do with Ana?',
        options: ['Drops the row', 'Keeps the row, with manager NULL', 'Matches Ana with Ana'],
        answer: 1,
        explanation: 'A LEFT JOIN keeps every row of the left table. When nothing matches, the columns from the right table are NULL.',
      },
    },
    { caption: 'The trap: with a plain `JOIN`, a row without a match is dropped. Ana disappears from the report, and there is no error to warn you.', duration: 9000 },
    { caption: 'The final result, sorted by id, has all five employees. Say it as: *join the table to itself, and use LEFT JOIN to keep the person at the top*.', duration: 9000 },
  ],
  Scene,
});
