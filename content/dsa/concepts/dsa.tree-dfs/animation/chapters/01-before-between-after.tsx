'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, Tree, defineChapter, layoutTree, useLessonClock, type Point, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the walking marker warning · preorder output accent
 *   inorder output info · postorder output success · call-stack frames muted
 */

const ROOT: TreeNode = { id: '1', label: '1', children: [{ id: '2', label: '2', children: [{ id: '4', label: '4' }, { id: '5', label: '5' }] }, { id: '3', label: '3' }] };
const OPTS = { x: 720, y: 200, levelGap: 120, nodeGap: 60, keyW: 56, nodeR: 34 };
const POS = new Map(layoutTree(ROOT, OPTS).map((l) => [l.node.id, [l.x, l.y] as Point]));
const P = (id: string): Point => POS.get(id) ?? [0, 0];

// the walk around the tree: down, between children, back up
const TOUR = ['1', '2', '4', '2', '5', '2', '1', '3', '1'];
const OFF: Point = [-44, -30];
const PATH: Point[] = TOUR.map((id) => [P(id)[0] + OFF[0], P(id)[1] + OFF[1]]);
const WALK = 6;
const WALK_DELAY = 0.4;
const arrive = (() => {
  const lens = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i]![0], p[1] - PATH[i]![1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  const out = [0];
  for (const l of lens) out.push((acc += l) / total);
  return (i: number) => WALK_DELAY + (out[i] ?? 1) * WALK;
})();

interface Order {
  key: string;
  name: string;
  tone: Tone;
  line: number;
  emits: [string, number][]; // node id, index in TOUR when it is recorded
  use: string;
}
const ORDERS: Order[] = [
  { key: 'pre', name: 'preorder', tone: 'accent', line: 4, emits: [['1', 0], ['2', 1], ['4', 2], ['5', 4], ['3', 7]], use: 'copy / save a tree' },
  { key: 'in', name: 'inorder', tone: 'info', line: 6, emits: [['4', 2], ['2', 3], ['5', 4], ['1', 6], ['3', 7]], use: 'sorted, for a search tree' },
  { key: 'post', name: 'postorder', tone: 'success', line: 8, emits: [['4', 2], ['5', 4], ['2', 5], ['3', 7], ['1', 8]], use: 'delete, sizes, heights' },
];
const ROW_Y = [520, 600, 680];
const OUT_X = 250;

const CODE = 'def dfs(node):\n    if node is None:\n        return\n    # pre:  visit here\n    dfs(node.left)\n    # in:   visit here\n    dfs(node.right)\n    # post: visit here';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const current = s >= 2 && s <= 4 ? s - 2 : -1; // which order is being walked now
  const walking = s >= 1 && s <= 4;

  return (
    <>
      <SceneTitle sub="where you visit the node sets the order">Tree DFS: three orders</SceneTitle>

      {!card && (
        <>
          <Tree root={ROOT} {...OPTS} />
          <CodeBlock x={40} y={150} w={420} lineH={34} code={CODE} highlight={current >= 0 ? [ORDERS[current]!.line] : s === 0 ? [5, 7] : []} focus={current >= 0} show={s <= 5} />

          {walking && <Travel key={`walk-${s}`} path={PATH} duration={WALK} delay={WALK_DELAY} w={26} h={26} tone="warning" glow />}

          {/* step 1: every node is passed three times */}
          {s === 1 &&
            [1, 3, 5].map((i, k) => (
              <Label key={`pass${k}`} x={500} y={530 + k * 50} size="sm" tone="warning" delay={arrive(i)}>
                {['node 2, 1st pass: going down', 'node 2, 2nd pass: between its children', 'node 2, 3rd pass: going back up'][k]}
              </Label>
            ))}

          {/* the three output rows */}
          {ORDERS.map((o, k) => {
            if (s < k + 2) return null;
            const live = current === k;
            return (
              <g key={o.key}>
                <Label x={OUT_X - 30} y={ROW_Y[k]!} anchor="end" size="sm" mono tone={o.tone}>
                  {o.name}
                </Label>
                {o.emits.map(([id, i], j) => (
                  <Box key={`${o.key}${id}`} x={OUT_X + 30 + j * 66} y={ROW_Y[k]!} w={56} h={56} label={id} mono labelSize="sm" tone={o.tone} fill="soft" delay={live ? arrive(i) : 0} from="up" />
                ))}
                <Label x={OUT_X + 360} y={ROW_Y[k]!} anchor="start" size="sm" tone="muted" show={s === 5} delay={k * 0.4}>
                  {o.use}
                </Label>
              </g>
            );
          })}

          {/* cost: the call stack at the deepest point */}
          {s === 6 && (
            <>
              {['dfs(1)', 'dfs(2)', 'dfs(4)'].map((f, k) => (
                <Box key={f} x={200} y={400 - k * 72} w={200} h={60} label={f} mono labelSize="sm" tone={k === 2 ? 'accent' : 'muted'} from="down" delay={k * 0.3} />
              ))}
              <Label x={200} y={180} size="sm" tone="muted">call stack</Label>
              <Label x={200} y={462} size="sm" tone="ink" wrap={380} delay={0.8}>deepest path: 3 frames, O(h)</Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>recurse left, recurse right, visit the node</Label>
          <Label x={500} y={330} size="sm" mono tone="accent">preorder: node, left, right → 1 2 4 5 3</Label>
          <Label x={500} y={390} size="sm" mono tone="info">inorder: left, node, right → 4 2 5 1 3</Label>
          <Label x={500} y={450} size="sm" mono tone="success">postorder: left, right, node → 4 5 2 3 1</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>O(n) time · O(h) stack space for tree height h</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Before, between, after',
  steps: [
    { caption: '**Depth-first search** (DFS) goes as deep as it can before backing up. On a binary tree it is a tiny recursion: stop at an empty subtree, recurse left, recurse right. The visit goes in one of three spots.', duration: 10000 },
    { caption: 'Picture walking around the outside of the tree. You pass every node **three times**: on the way down, between its two children, and on the way back up. The recursion makes exactly this walk.', duration: 11000 },
    { caption: '**Preorder** records a node on the first pass, **before** its children: node, left, right. Output: 1 2 4 5 3. The root comes first.', duration: 10500 },
    {
      caption: '**Inorder** records a node on the second pass, **between** its children: left, node, right. Output: 4 2 5 1 3. The root lands in the middle.',
      duration: 10500,
      checkpoint: {
        prompt: 'Inorder is left subtree, then node, then right subtree. What does it output for this tree?',
        options: ['1 2 4 5 3', '4 2 5 1 3', '4 5 2 3 1'],
        answer: 1,
        explanation: 'Node 1 waits for its whole left subtree (4 2 5) first, then prints 1, then its right subtree (3).',
      },
    },
    { caption: '**Postorder** records a node on the last pass, **after** both children: left, right, node. Output: 4 5 2 3 1. The root comes last.', duration: 10500 },
    { caption: 'Each order has a job. Preorder sees parents first, so it copies or saves a tree. Inorder of a binary search tree (smaller left, larger right) is sorted. Postorder sees children first: delete a tree, or compute sizes and heights from the bottom up.', duration: 12000 },
    { caption: 'Cost: every node is visited once, so **O(n)** time. The call stack holds one frame per level of the current path, here at most 3, so extra space is **O(h)** for height h: about log n if balanced, up to n for a chain.', duration: 11500 },
    { caption: 'Interview answer: tree DFS recurses left, then right; where you visit the node sets the order. Preorder before the children, inorder between, postorder after. All are O(n) time and O(h) stack space.', duration: 10500 },
  ],
  Scene,
});
