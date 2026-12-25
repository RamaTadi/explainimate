'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q =
  'WITH RECURSIVE org AS (\n  SELECT id, name, 1 AS level\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.name, org.level + 1\n  FROM employees AS e\n  JOIN org ON e.manager_id = org.id\n)\nSELECT name, level\nFROM org;';

type Node = { id: number; name: string; level: number; x: number; boss?: number };
const NODES: Node[] = [
  { id: 4, name: 'Di', level: 1, x: 830 },
  { id: 1, name: 'Ana', level: 2, x: 745, boss: 4 },
  { id: 2, name: 'Ben', level: 2, x: 920, boss: 4 },
  { id: 3, name: 'Cy', level: 3, x: 695, boss: 1 },
  { id: 6, name: 'Fay', level: 3, x: 815, boss: 1 },
  { id: 5, name: 'Eve', level: 4, x: 695, boss: 3 },
];
const levelY = (l: number) => 120 + l * 80;
const byId = (id: number) => NODES.find((n) => n.id === id)!;

const ROUND_TEXT: Record<number, { text: string; tone: Tone }> = {
  1: { text: 'anchor: manager_id IS NULL → Di', tone: 'accent' },
  2: { text: 'round 1: who reports to Di (id 4)? → Ana, Ben', tone: 'accent' },
  3: { text: 'round 2: who reports to Ana or Ben? → Cy, Fay', tone: 'accent' },
  4: { text: 'round 3: who reports to Cy or Fay? → Eve', tone: 'accent' },
  5: { text: 'round 4: who reports to Eve? → nobody: stop', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // how many levels are found so far: step 1 → level 1 ... step 4 → level 4
  const found = s === 0 ? 0 : Math.min(s, 4);
  const newest = s >= 1 && s <= 4 ? s : -1;
  const rows = NODES.filter((n) => n.level <= found).map((n) => [n.name, n.level] as const);
  const rowTint: Record<number, Tone> = {};
  NODES.filter((n) => n.level <= found).forEach((n, i) => n.level === newest && (rowTint[i] = 'accent'));
  const round = ROUND_TEXT[s];

  return (
    <>
      <SceneTitle sub="find one level per round, until a round finds nobody">Recursive CTEs</SceneTitle>
      <CodeBlock
        x={40}
        y={128}
        w={595}
        lineH={30}
        lang="sql"
        code={Q}
        highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [6, 7, 8], 5: [8], 6: [] })}
        highlightTone={s === 5 ? 'warning' : 'accent'}
        focus={s >= 1 && s <= 5}
      />
      <Label x={40} y={510} anchor="start" size="xs" tone="muted" show={s >= 1 && s <= 4}>
        {s === 1 ? 'the anchor runs once' : 'the recursive part uses org: last round’s rows'}
      </Label>

      {/* org chart */}
      {NODES.filter((n) => n.boss).map((n) => {
        const b = byId(n.boss!);
        return <Arrow key={`a-${n.id}`} from={[b.x, levelY(b.level) + 24]} to={[n.x, levelY(n.level) - 24]} tone={n.level <= found ? 'muted' : 'faint'} width="hair" />;
      })}
      {NODES.map((n) => (
        <Box
          key={n.id}
          x={n.x}
          y={levelY(n.level)}
          w={100}
          h={48}
          label={n.name}
          labelSize="sm"
          tone={n.level === newest ? 'accent' : n.level <= found ? 'success' : 'faint'}
          fill={n.level <= found ? 'soft' : 'none'}
          glow={n.level === newest}
          dashed={n.level > found}
        />
      ))}
      <Label x={760} y={levelY(4)} anchor="start" size="xs" tone="warning" show={s === 5}>
        no reports
      </Label>

      {/* round narration */}
      {round && (
        <Label key={`r-${s}`} x={40} y={560} anchor="start" size="sm" weight={650} tone={round.tone} wrap={540}>
          {round.text}
        </Label>
      )}
      <Label x={40} y={620} anchor="start" size="sm" tone="muted" wrap={540} show={s === 6}>
        UNION ALL stacks every round&apos;s rows into one result
      </Label>

      <Table x={680} y={520} label="org (result so far)" columns={['name', 'level']} colW={[120, 100]} rowH={32} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={rowTint} stagger={0.12} />
    </>
  );
}

export default defineChapter({
  title: 'One level per round',
  steps: [
    { caption: 'Each employee row stores `manager_id`, the id of their boss. Listing everyone under Di with their level means following those links, but a normal query cannot know how many levels deep to go.', duration: 9500 },
    { caption: '`WITH RECURSIVE` builds the answer in rounds. First the **anchor** query runs once: the employee with no manager, Di, at level 1.', duration: 8000 },
    { caption: 'Then the **recursive part** runs. It joins employees to `org`, the rows found in the **previous round**: whose `manager_id` is Di\'s id? Ana and Ben, at level 1 + 1 = 2.', duration: 9500 },
    { caption: 'Next round, the input is only the new rows, Ana and Ben. Their direct reports, Cy and Fay, are added at level 3.' },
    { caption: 'Next round: who reports to Cy or Fay? Eve, at level 4.' },
    {
      caption: 'Next round: who reports to Eve? **Nobody**. A round that returns no rows **ends the recursion**.',
      checkpoint: {
        prompt: 'The last round found only Eve, and nobody reports to Eve. What happens next?',
        options: ['The query starts again from Di', 'The round finds no rows, so it stops', 'It keeps running until a limit is hit'],
        answer: 1,
        explanation: 'The recursive part runs on the previous round\'s rows only. With Eve as input it finds nothing, and an empty round ends the recursion.',
      },
      duration: 7000,
    },
    { caption: 'The interview line: a **recursive CTE** has an anchor for the starting rows and a recursive part that joins the table to the previous round\'s rows, repeating until a round returns nothing. It walks hierarchies of any depth.', duration: 10500, notes: 'If the data contains a cycle, the rounds never run out of rows; real queries often add a depth limit such as WHERE org.level < 20 in the recursive part.' },
  ],
  Scene,
});
