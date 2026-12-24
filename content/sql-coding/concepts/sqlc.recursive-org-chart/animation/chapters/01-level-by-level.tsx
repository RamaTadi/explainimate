'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: warning = the manager we start from, info = already in team, accent = found in this round, danger = the loop trap.
const QUERY = `WITH RECURSIVE team AS (
  SELECT id, name, 1 AS depth
  FROM employees WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.name, t.depth + 1
  FROM employees e JOIN team t ON e.manager_id = t.id
)
SELECT name, depth FROM team ORDER BY depth, name;`;

type Person = readonly [id: number, name: string, manager: number | null, x: number, y: number];
const PEOPLE: Person[] = [
  [1, 'Asha', null, 320, 410],
  [2, 'Ben', 1, 190, 500],
  [3, 'Chen', 1, 450, 500],
  [4, 'Dia', 2, 100, 590],
  [5, 'Eli', 2, 280, 590],
  [6, 'Fay', 4, 100, 680],
  [7, 'Gus', 5, 280, 680],
];
const byId = (id: number) => PEOPLE.find((p) => p[0] === id)!;
const TEAM = [
  ['Dia', 1],
  ['Eli', 1],
  ['Fay', 2],
  ['Gus', 2],
] as const;

const TX = 640;
const TY = 420;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const TO_TEAM: Point[][] = TEAM.map(([name], i) => {
  const p = PEOPLE.find((q) => q[1] === name)!;
  return [[p[3], p[4]], [TX + 60, rowY(i)]];
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const found = c.pick({ 0: 0, 1: 2, 3: 4 });
  const adding = s === 1 || s === 3;

  const tone = (id: number): Tone => {
    if (id === 2) return s === 5 ? 'danger' : 'warning';
    if (id === 4 || id === 5) return s === 0 ? 'ink' : s === 1 ? 'accent' : 'info';
    if (id === 6 || id === 7) return s < 2 ? 'ink' : s <= 3 ? 'accent' : 'info';
    return 'ink';
  };
  const tint: Record<number, Tone> = {};
  for (let i = 0; i < found; i++) tint[i] = adding && i >= found - 2 ? 'accent' : 'info';

  return (
    <>
      <SceneTitle>Everyone under Ben, at any depth</SceneTitle>
      <CodeBlock x={40} y={90} w={840} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [6], 3: [5], 4: [6], 5: [6], 6: [8] })} />

      {PEOPLE.filter((p) => p[2] !== null).map((p) => {
        const m = byId(p[2]!);
        const hot = (s === 1 && m[0] === 2) || (c.during(2, 3) && (m[0] === 4 || m[0] === 5));
        return <Arrow key={p[0]} from={[m[3], m[4]]} to={[p[3], p[4]]} trim={m[3] === p[3] ? [26, 26] : [44, 46]} tone={hot ? 'accent' : 'muted'} draw={false} />;
      })}
      {PEOPLE.map(([id, name, , x, y]) => (
        <Box key={id} x={x} y={y} w={130} h={46} label={`${id} ${name}`} labelSize="sm" tone={tone(id)} fill={tone(id) === 'ink' ? 'surface' : 'soft'} opacity={c.at(1) && (id === 1 || id === 3) ? 0.35 : 1} />
      ))}

      <Table
        label="employees"
        columns={['id', 'name', 'manager_id']}
        rows={PEOPLE.map((p) => [p[0], p[1], p[2]])}
        x={TX}
        y={TY}
        rowH={38}
        colW={[50, 90, 150]}
        highlightRows={{ 1: 'warning' }}
        show={s === 0}
      />
      <Table
        label={s === 6 ? 'result' : 'team'}
        columns={['name', 'depth']}
        rows={TEAM.slice(0, found).map((r) => [r[0], r[1]])}
        rowKeys={TEAM.slice(0, found).map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[130, 110]}
        highlightRows={tint}
        show={c.at(1)}
        delay={adding ? 1.4 : 0}
      />

      {s === 1 && TEAM.slice(0, 2).map((r, i) => <Travel key={r[0]} path={TO_TEAM[i]!} label={r[0]} tone="accent" delay={0.4 + i * 0.2} duration={0.9} absorb />)}
      {s === 3 && TEAM.slice(2).map((r, i) => <Travel key={r[0]} path={TO_TEAM[i + 2]!} label={r[0]} tone="accent" delay={0.4 + i * 0.2} duration={0.9} absorb />)}

      <Label key={`note${s}`} x={TX} y={695} anchor="start" size="sm" weight={650} wrap={340} tone={s === 5 ? 'danger' : s === 4 ? 'info' : 'accent'} show={c.during(1, 5)} delay={0.6}>
        {c.pick<string>({ 0: '', 1: 'Start: direct reports', 2: 'Whose manager is Dia or Eli?', 3: 'Depth is 1 + 1 = 2', 4: 'Round 3: nobody. Stop.', 5: 'Fix: WHERE t.depth < 10' })}
      </Label>
      {/* The bad link: Ben is recorded as reporting to Gus, so the chart becomes a circle. */}
      <Arrow from={[345, 680]} to={[255, 500]} bend={0.55} tone="danger" show={s === 5} delay={0.4} />
      <Label x={470} y={620} size="sm" weight={650} tone="danger" wrap={180} show={s === 5} delay={0.8}>
        Bad data: Ben reports to Gus
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'List everyone under a manager in an org chart',
  steps: [
    { caption: 'Each employee row stores only the id of its **direct** manager. We want everyone below Ben (id 2), including the people who report to Ben’s reports.' },
    { caption: 'The first `SELECT` is the **starting point**. It finds the people whose `manager_id` is 2: Dia and Eli, at depth 1.' },
    { caption: 'The second `SELECT` is the **recursive part**: it reads the `team` it is building. It takes the rows just found and asks who reports to them.' },
    {
      caption: 'Fay reports to Dia and Gus reports to Eli. They join the team one level deeper, at depth **2**.',
      checkpoint: {
        prompt: 'Dia and Eli have depth 1. Fay reports to Dia. What depth does `t.depth + 1` give Fay?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'Fay is one level below Dia, so the query takes the depth of Dia, 1, and adds 1.',
      },
    },
    { caption: 'The same part runs again for Fay and Gus. Nobody reports to them, so this round adds **no rows**, and the query stops.' },
    { caption: 'The trap is bad data. If Ben were recorded as reporting to Gus, the chart would be a circle and the query would never stop. A depth limit in the recursive part prevents that.', duration: 11000 },
    { caption: 'The result: four people. Asha and Chen are not below Ben, so they never appear. Say it as: *start with the direct reports, then keep joining the next level*.', duration: 9500 },
  ],
  Scene,
});
