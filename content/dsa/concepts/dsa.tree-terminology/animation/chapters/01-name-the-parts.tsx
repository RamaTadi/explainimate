'use client';
import { Arrow, CodeBlock, Highlight, Label, SceneTitle, Tree, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · the node or path being named accent · leaves warning
 *   the depth ruler muted · the subtree info · the extra edge that breaks the tree danger
 */

const TX = 600;
const TY = 250;
const OPTS = { x: TX, y: TY, levelGap: 140, nodeGap: 120, keyW: 56, nodeR: 36 };

const SHAPE: [string, string[]][] = [
  ['A', ['B', 'C']],
  ['B', ['D', 'E']],
  ['C', ['F']],
];
const kidsOf = (id: string) => SHAPE.find(([p]) => p === id)?.[1] ?? [];

function build(tones: Record<string, Tone>): TreeNode {
  const make = (id: string): TreeNode => ({ id, label: id, tone: tones[id], children: kidsOf(id).map(make) });
  return make('A');
}

const POS = new Map(layoutTree(build({}), OPTS).map((l) => [l.node.id, l]));
const at = (id: string): [number, number] => [POS.get(id)?.x ?? 0, POS.get(id)?.y ?? 0];

const TONES: Record<number, Record<string, Tone>> = {
  0: {},
  1: { A: 'accent' },
  2: { B: 'accent', D: 'info', E: 'info' },
  3: { D: 'warning', E: 'warning', F: 'warning' },
  4: { A: 'accent', B: 'accent', E: 'accent' },
  5: { B: 'accent', C: 'accent' },
  6: { A: 'accent', B: 'accent', D: 'accent' },
  7: { B: 'info', D: 'info', E: 'info' },
  8: { E: 'danger', C: 'danger' },
  9: {},
};
const EDGES: Record<number, [string, string][]> = {
  0: [],
  2: [['B', 'D'], ['B', 'E']],
  3: [],
  4: [['A', 'B'], ['B', 'E']],
  5: [],
  6: [['A', 'B'], ['B', 'D']],
  7: [],
};

const CODE = 'class Node:\n    def __init__(self, val):\n        self.val = val\n        self.children = []';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 10;
  const ruler = s >= 4 && s <= 6;
  const [ax, ay] = at('A');
  const [bx, by] = at('B');
  const [ex, ey] = at('E');
  const [cx, cy] = at('C');
  const [fx] = at('F');
  const [dx, dy] = at('D');

  return (
    <>
      <SceneTitle sub="the words every tree question uses">Tree terminology</SceneTitle>

      {!card && (
        <>
          {/* level band and subtree box sit behind the tree */}
          <Highlight x={(bx + cx) / 2} y={by} w={cx - bx + 130} h={100} tone="accent" show={s === 5} />
          <Label x={cx + 90} y={by} anchor="start" size="sm" tone="accent" show={s === 5} delay={0.3}>level 1</Label>
          <Highlight x={(dx + ex) / 2} y={(by + dy) / 2} w={ex - dx + 130} h={dy - by + 110} tone="info" show={s === 7} />

          <Tree root={build(c.pick(TONES))} {...OPTS} highlightEdges={c.pick(EDGES)} />

          {/* depth ruler */}
          {[0, 1, 2].map((d) => (
            <Label key={`d${d}`} x={150} y={TY + d * 140} size="sm" mono tone="muted" show={ruler} delay={d * 0.2}>
              {`depth ${d}`}
            </Label>
          ))}

          <Label x={ax + 60} y={ay} anchor="start" size="sm" tone="accent" show={s === 1} delay={0.3}>root: no parent</Label>
          <Label x={bx - 60} y={by} anchor="end" size="sm" tone="accent" show={s === 2} delay={0.2}>parent</Label>
          <Label x={(dx + ex) / 2} y={dy + 70} size="sm" tone="info" show={s === 2} delay={0.5}>children (siblings)</Label>
          <Label x={(dx + fx) / 2} y={dy + 70} size="sm" tone="warning" show={s === 3} delay={0.3}>leaves: no children</Label>
          <Label x={ex} y={ey + 70} size="sm" mono tone="accent" show={s === 4} delay={0.6}>depth(E) = 2</Label>
          <Label x={ax + 60} y={ay} anchor="start" size="sm" mono tone="accent" show={s === 6} delay={0.6}>height = 2</Label>
          <Label x={dx - 80} y={by} anchor="end" size="sm" tone="info" show={s === 7} delay={0.3}>subtree of B</Label>

          {/* an extra edge makes a cycle */}
          <Arrow from={[ex, ey]} to={[cx, cy]} head="none" tone="danger" dashed width="bold" trim={38} show={s === 8} />
          <Label x={500} y={650} size="sm" tone="danger" wrap={760} show={s === 8} delay={0.6}>
            A - B - E - C - A loops: a cycle, so this is a graph but not a tree
          </Label>
          <Label x={500} y={650} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.4}>
            nodes joined by edges, branching downward
          </Label>
          <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.9}>
            longest path down from the root: A - B - D, 2 edges
          </Label>

          <CodeBlock x={60} y={585} w={560} lineH={34} code={CODE} highlight={[4]} show={s === 9} />
          <Label x={810} y={665} size="sm" tone="muted" wrap={300} show={s === 9} delay={0.3}>
            6 nodes, 5 edges: always n - 1
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>tree = connected, no cycles, one root</Label>
          <Label x={500} y={330} size="sm" tone="warning">leaf: no children</Label>
          <Label x={500} y={390} size="sm" mono tone="accent">depth: edges up to the root</Label>
          <Label x={500} y={450} size="sm" mono tone="accent">height: edges down to the deepest leaf</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={940}>level: nodes at one depth · subtree: a node and all below it</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Name the parts',
  steps: [
    { caption: 'A **tree** is nodes joined by links called **edges**, branching downward. It is like a linked list where one node can point to several next nodes.', duration: 8000 },
    { caption: 'The **root** is the top node, A. It is the only node with no parent; every walk through the tree starts here.', duration: 7000 },
    { caption: 'B is the **parent** of D and E; they are its **children**. Children of the same parent are **siblings**. Every node except the root has exactly one parent.', duration: 9000 },
    { caption: 'A **leaf** is a node with no children: D, E and F. They are where every downward path ends.', duration: 7000 },
    { caption: 'The **depth** of a node counts the edges from the root down to it. A has depth 0, B has depth 1, and E has depth 2: A to B, then B to E.', duration: 9000 },
    { caption: 'A **level** is all the nodes at the same depth. B and C are level 1; D, E and F are level 2.', duration: 7000 },
    {
      caption: 'The **height** of a node counts edges on the **longest** path from it down to a leaf. Leaves have height 0. The tree\'s height is the root\'s: A to B to D is **2** edges. Depth looks up, height looks down.',
      duration: 11000,
      checkpoint: {
        prompt: 'Height counts edges on the longest path from a node down to a leaf. What is the height of this tree (the root A)?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'The longest path down from A is A to B to D (or E, or C to F): 2 edges. Counting nodes would give 3, so always say which convention you use.',
      },
    },
    { caption: 'A **subtree** is a node plus everything below it. B, D and E form a smaller tree on their own. This is why so many tree algorithms are recursive.', duration: 8500 },
    { caption: 'Add one more edge, from E to C, and a **cycle** appears: a path that loops back to its start. That is still a **graph** (any nodes and edges), but no longer a tree. A tree is a connected graph with no cycles.', duration: 11000 },
    { caption: 'In code each node keeps a list of links to its children. A tree with n nodes always has n - 1 edges, one for each non-root node to its parent.', duration: 8500 },
    { caption: 'Interview answer: a tree is a connected graph with no cycles, rooted at one node. Every non-root node has one parent; leaves have no children. Depth counts edges from the root down to a node; height counts edges from a node down to its deepest leaf.', duration: 11500 },
  ],
  Scene,
});
