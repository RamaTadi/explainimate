'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Tree, defineChapter, layoutTree, useLessonClock, type TreeNode } from '@/lesson';

const ROOT: TreeNode = {
  id: 'root',
  keys: [40],
  children: [
    {
      id: 'L',
      keys: [15, 28],
      children: [
        { id: 'l1', keys: [3, 9] },
        { id: 'l2', keys: [15, 21] },
        { id: 'l3', keys: [28, 33, 36] },
      ],
    },
    {
      id: 'R',
      keys: [55, 70],
      children: [
        { id: 'l4', keys: [40, 48] },
        { id: 'l5', keys: [55, 62] },
        { id: 'l6', keys: [70, 81, 94] },
      ],
    },
  ],
};
const LEAVES = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'];

const TREE = { x: 500, y: 260, levelGap: 125, nodeGap: 40, keyW: 50, nodeR: 32 };
const LAID = layoutTree(ROOT, TREE);
const pos = (id: string) => LAID.find((l) => l.node.id === id) ?? { x: 0, y: 0, w: 0 };

const Q_ONE = `SELECT * FROM customers
WHERE id = 62;`;
const Q_RANGE = `SELECT * FROM customers
WHERE id BETWEEN 30 AND 60;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const path = c.pick<string[]>({ 0: [], 1: ['root'], 2: ['root', 'R'], 3: ['root', 'R', 'l5'], 6: [], 7: ['root', 'L', 'l3', 'l4', 'l5'], 8: [] });
  const edges = c.pick<[string, string][]>({
    0: [],
    2: [['root', 'R']],
    3: [
      ['root', 'R'],
      ['R', 'l5'],
    ],
    6: [],
    7: [
      ['root', 'L'],
      ['L', 'l3'],
    ],
    8: [],
  });
  const target = pos('l5');
  const root = pos('root');
  const r = pos('R');
  const leafY = target.y;
  const showTree = s !== 5 && s !== 8;

  return (
    <>
      <SceneTitle sub="a lookup walks root to leaf, one choice per level">How a B-tree finds a row</SceneTitle>

      <CodeBlock x={20} y={120} w={480} lineH={36} lang="sql" code={s === 7 ? Q_RANGE : Q_ONE} show={c.during(1, 4) || s === 7} />

      <Tree root={ROOT} {...TREE} highlight={path} highlightEdges={edges} show={showTree} />

      <Label x={root.x + 70} y={root.y} anchor="start" size="sm" tone="muted" show={s === 0}>
        root
      </Label>
      <Label x={500} y={leafY + 70} size="sm" tone="muted" wrap={900} show={s === 0}>
        leaves: every key in sorted order, each pointing to its row in the table
      </Label>

      <Label x={500} y={leafY + 80} size="md" tone="accent" weight={650} show={s === 1}>
        62 ≥ 40: go right
      </Label>
      <Label x={500} y={leafY + 80} size="md" tone="accent" weight={650} show={s === 2}>
        55 ≤ 62 &lt; 70: middle child
      </Label>
      <Label x={target.x} y={leafY + 60} size="sm" tone="success" weight={650} show={s === 3}>
        found 62
      </Label>
      <Arrow from={[target.x, leafY + 80]} to={[target.x, leafY + 125]} tone="success" label="row pointer" labelOffset={70} show={s === 3} />
      <Label x={500} y={leafY + 150} size="sm" tone="ink" weight={650} show={s === 3}>
        3 nodes read out of 9
      </Label>

      <Label x={880} y={root.y} anchor="end" size="sm" tone="muted" show={s === 4}>
        all ids
      </Label>
      <Label x={940} y={r.y} anchor="end" size="sm" tone="info" show={s === 4}>
        40 and up
      </Label>
      <Label x={940} y={leafY + 60} anchor="end" size="sm" tone="accent" weight={650} show={s === 4}>
        55 to 69
      </Label>
      <Label x={500} y={leafY + 130} size="sm" tone="ink" wrap={860} show={s === 4}>
        each level keeps one range and throws the rest away
      </Label>

      <Label x={500} y={190} size="md" tone="muted" show={s === 5}>
        illustrative: a node holds ~300 keys
      </Label>
      {[
        ['level 1 (root)', '1 node', 'up to ~300 ranges'],
        ['level 2', '~300 nodes', '~90,000 ranges'],
        ['level 3 (leaves)', '~90,000 nodes', '~27,000,000 keys'],
      ].map(([lvl, n, k], i) => (
        <g key={lvl}>
          <Label x={80} y={290 + i * 110} anchor="start" size="md" weight={650} show={s === 5} delay={i * 0.4}>
            {lvl}
          </Label>
          <Label x={400} y={290 + i * 110} anchor="start" size="md" tone="muted" show={s === 5} delay={i * 0.4}>
            {n}
          </Label>
          <Label x={640} y={290 + i * 110} anchor="start" size="md" tone={i === 2 ? 'accent' : 'ink'} weight={i === 2 ? 700 : 500} show={s === 5} delay={i * 0.4}>
            {k}
          </Label>
        </g>
      ))}
      <Label x={500} y={640} size="sm" tone="accent" weight={650} wrap={860} show={s === 5}>
        3 levels cover millions of rows: any lookup reads about 3 nodes
      </Label>

      <Label x={500} y={leafY + 70} size="sm" tone="success" weight={650} wrap={880} show={s === 6}>
        every leaf at the same depth: full nodes split on insert to keep it so
      </Label>

      {LEAVES.slice(0, -1).map((id, i) => {
        const a = pos(id);
        const b = pos(LEAVES[i + 1] ?? id);
        const on = s === 7 && (id === 'l3' || id === 'l4');
        return <Arrow key={id} from={[a.x + a.w / 2 + 2, leafY]} to={[b.x - b.w / 2 - 2, leafY]} tone={on ? 'accent' : 'faint'} width={on ? 'bold' : 'hair'} show={c.during(6, 7)} />;
      })}
      <Label x={500} y={leafY + 70} size="sm" tone="accent" weight={650} wrap={880} show={s === 7}>
        descend once to 30, then walk right along the leaves until past 60
      </Label>

      <Label x={500} y={420} size="md" tone="accent" weight={650} wrap={860} show={s === 8}>
        A shallow, balanced tree of sorted keys: one node per level down to the leaf, then walk the linked leaves for ranges.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Root to leaf, one choice per level',
  steps: [
    { caption: 'A **B-tree** index stores the keys in a tree of **nodes**, each a box of sorted keys. The single node at the top is the **root**; the bottom nodes, the **leaves**, hold every key in order, each pointing to its row.', duration: 9000 },
    { caption: 'Find `id = 62`. Start at the root. Its key 40 splits all values in two: below 40 go left, 40 and above go right. 62 goes **right**.', duration: 7500 },
    { caption: 'The next node has keys 55 and 70, splitting its values into three ranges. 62 is between 55 and 70, so take the **middle** child.', duration: 7000 },
    {
      caption: 'The leaf holds 62. Its pointer leads to the row in the table. The search read **3 nodes out of 9**, one per level.',
      duration: 7500,
      checkpoint: {
        prompt: 'Searching for 62, how many nodes does the database read?',
        options: ['1', '3 (one per level)', '9 (all of them)'],
        answer: 1,
        explanation: 'One node per level: the root, the [55 | 70] node and the leaf [55 | 62].',
      },
      notes: 'PostgreSQL B-tree indexes keep the row pointers in the leaves and only separator keys in the upper nodes (a B+tree in textbook terms), as drawn here.',
    },
    { caption: 'Each level narrows the range: all ids, then 40 and up, then 55 to 69. Every step **throws away most of what is left**, like opening a dictionary near the right letter.', duration: 8000 },
    { caption: 'Real nodes hold hundreds of keys, not two (numbers here are illustrative). Each level multiplies the reach by hundreds, so **three levels cover millions of rows**. The tree is wide and shallow.', duration: 9000 },
    { caption: 'The tree is **balanced**: every leaf is at the same depth. When an insert fills a node, it splits in two and passes a key up. So every lookup costs the same few steps.', duration: 8000 },
    { caption: 'Ranges come free. For `BETWEEN 30 AND 60`, descend once to where 30 belongs, then **walk right along the linked leaves**, collecting keys until past 60. Sorted leaves also serve `<`, `>` and ORDER BY.', duration: 9500 },
    { caption: 'The interview line: a B-tree index is a **shallow, balanced tree of sorted keys**. A lookup goes root to leaf, one node per level, so it takes a few steps even for millions of rows; ranges walk the leaves.' },
  ],
  Scene,
});
