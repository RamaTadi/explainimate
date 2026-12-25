'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the node combining right now accent · values travelling up warning
 *   empty subtrees (None) faint · a finished answer at a node success
 */

const R = 30;
const X0 = 480;
const W = 480;
const Y0 = 210;
const GAP = 115;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

// heap-style slots: children of slot k are 2k (left) and 2k+1 (right)
const NODES: { id: string; slot: number }[] = [
  { id: '1', slot: 1 },
  { id: '2', slot: 2 },
  { id: '3', slot: 3 },
  { id: '4', slot: 4 },
  { id: '5', slot: 5 },
  { id: '6', slot: 7 },
];
const SLOT = new Map(NODES.map((n) => [n.id, n.slot]));
const P = (id: string) => pos(SLOT.get(id) ?? 1);
// empty child spots (None) that return 0
const NONES = [8, 9, 10, 11, 6, 14, 15];
const HEIGHT: Record<string, number> = { '4': 1, '5': 1, '6': 1, '2': 2, '3': 2, '1': 3 };
const SIZE: Record<string, number> = { '4': 1, '5': 1, '6': 1, '2': 3, '3': 2, '1': 6 };
// which nodes have their answer by each step
const DONE_AT: Record<string, number> = { '4': 2, '5': 2, '6': 2, '2': 3, '3': 3, '1': 4 };
const KIDS: Record<string, Point[]> = {
  '4': [pos(8), pos(9)],
  '5': [pos(10), pos(11)],
  '6': [pos(14), pos(15)],
  '2': [P('4'), P('5')],
  '3': [pos(6), P('6')],
  '1': [P('2'), P('3')],
};

const CODE_H = 'def height(node):\n    if node is None:\n        return 0\n    left = height(node.left)\n    right = height(node.right)\n    return 1 + max(left, right)';
const CODE_S = 'def size(node):\n    if node is None:\n        return 0\n    left = size(node.left)\n    right = size(node.right)\n    return 1 + left + right';

const COMBINE = [
  { name: 'height', line: '1 + max(left, right)' },
  { name: 'size', line: '1 + left + right' },
  { name: 'same tree', line: 'p.val == q.val and same(left pair) and same(right pair)' },
  { name: 'symmetric', line: 'mirror(a.left, b.right) and mirror(a.right, b.left)' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const showTree = s <= 5;
  const sizes = s === 5;
  const val = sizes ? SIZE : HEIGHT;
  const live = c.pick<string[]>({ 0: [], 2: ['4', '5', '6'], 3: ['2', '3'], 4: ['1'], 5: [] });
  const done = (id: string) => sizes || (DONE_AT[id] ?? 99) <= s;

  return (
    <>
      <SceneTitle sub="ask the children, combine, return one value">Return-value recursion on trees</SceneTitle>

      {!card && (
        <>
          <CodeBlock x={30} y={150} w={400} lineH={38} code={sizes ? CODE_S : CODE_H} highlight={c.pick({ 0: [], 1: [2, 3], 2: [6], 5: [6], 6: [] })} focus={s >= 1 && s <= 5} show={s <= 5} />

          {showTree && (
            <>
              {NODES.filter((n) => n.slot > 1).map((n) => (
                <Arrow key={`e${n.id}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone="faint" trim={R} draw={false} />
              ))}
              {s >= 1 &&
                s <= 2 &&
                NONES.map((sl) => (
                  <g key={`none${sl}`}>
                    <Arrow from={pos(Math.floor(sl / 2))} to={pos(sl)} head="none" tone="faint" dashed trim={[R, 16]} draw={false} />
                    <Box x={pos(sl)[0]} y={pos(sl)[1]} w={44} h={34} label="0" mono labelSize="xs" tone="faint" dashed />
                  </g>
                ))}
              {NODES.map((n) => {
                const on = live.includes(n.id);
                const tone: Tone = on ? 'accent' : done(n.id) ? 'success' : 'ink';
                return <Box key={n.id} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={n.id} mono labelSize="sm" tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} glow={on && s === 4} glowTone="accent" />;
              })}
              {/* values travelling up from both children */}
              {live.map((id) =>
                (KIDS[id] ?? []).map((from, k) => <Travel key={`t${s}${id}${k}`} path={[from, P(id)]} duration={1.1} delay={0.3 + k * 0.15} w={20} h={20} tone="warning" absorb />),
              )}
              {/* the answer each node returns */}
              {NODES.map((n) =>
                done(n.id) ? (
                  <Label key={`v${n.id}${sizes ? 's' : 'h'}`} x={P(n.id)[0] + R + 12} y={P(n.id)[1] - R} anchor="start" size="sm" mono weight={650} tone="success" delay={live.includes(n.id) ? 1.5 : 0}>
                    {`→${val[n.id]}`}
                  </Label>
                ) : null,
              )}
              <Label x={720} y={640} size="sm" tone="muted" wrap={520} show={s === 0} delay={0.4}>
                no node can see the whole tree, but every node can ask its two children
              </Label>
              <Label x={720} y={640} size="sm" tone="faint" wrap={520} show={s === 1} delay={0.4}>
                an empty subtree has height 0
              </Label>
              <Label x={720} y={640} size="sm" tone="ink" wrap={520} show={s === 3} delay={1.6}>
                node 3: 1 + max(0, 1) = 2
              </Label>
              <Label x={720} y={640} size="sm" tone="accent" wrap={520} show={s === 4} delay={1.6}>
                root: 1 + max(2, 2) = 3 levels
              </Label>
              <Label x={720} y={640} size="sm" tone="success" wrap={520} show={s === 5} delay={0.4}>
                same shape, new combine line: the root returns 6 nodes
              </Label>
            </>
          )}

          {/* step 6: the template, many problems */}
          {s === 6 &&
            COMBINE.map((r, k) => (
              <g key={r.name}>
                <Label x={60} y={230 + k * 100} anchor="start" size="sm" tone="accent" weight={650} delay={k * 0.4}>
                  {r.name}
                </Label>
                <Label x={60} y={268 + k * 100} anchor="start" size="sm" mono tone="ink" wrap={880} delay={k * 0.4}>
                  {r.line}
                </Label>
              </g>
            ))}
          <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.8}>
            same skeleton every time: base case for None, recurse on both children, combine
          </Label>

          {/* step 7: cost */}
          {s === 7 && (
            <>
              {['height(1)', 'height(2)', 'height(4)'].map((f, k) => (
                <Box key={f} x={500} y={520 - k * 80} w={260} h={64} label={f} mono labelSize="sm" tone={k === 2 ? 'accent' : 'muted'} from="down" delay={k * 0.3} />
              ))}
              <Label x={500} y={250} size="sm" tone="muted">call stack at the deepest point</Label>
              <Label x={500} y={620} size="sm" tone="ink" wrap={800} delay={1}>every node once: O(n) time · one frame per level: O(h) space</Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>ask both children, combine, return</Label>
          <Label x={500} y={330} size="sm" mono tone="faint">if node is None: return 0</Label>
          <Label x={500} y={390} size="sm" mono tone="warning">left, right = f(node.left), f(node.right)</Label>
          <Label x={500} y={450} size="sm" mono tone="success">return combine(node, left, right)</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>height, size, same tree, symmetric · O(n) time · O(h) space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Ask the children',
  steps: [
    { caption: 'How tall is this tree? No single node can see the whole tree. But a node can **ask its two children** for their answers and build its own from them. That is the whole pattern.', duration: 10000 },
    { caption: 'Start at the bottom. An empty subtree, where a child is `None`, has height **0**. This is the **base case**: the smallest input, answered without recursing.', duration: 9500 },
    { caption: 'Each leaf hears 0 from both empty children and returns `1 + max(0, 0) = 1`. The answer travels **up** to the parent as the call\'s return value.', duration: 10000 },
    { caption: 'Node 2 hears 1 and 1 and returns 2. Node 3 hears 0 from its empty left side and 1 from node 6, and also returns 2. A node only combines once **both** children have answered.', duration: 11000 },
    {
      caption: 'The root hears 2 from the left and 2 from the right, so it returns `1 + max(2, 2) = 3`. The tree has 3 levels. Every answer was built bottom-up, like postorder traversal.',
      duration: 11000,
      checkpoint: {
        prompt: 'The root hears 2 from its left child and 2 from its right child. What does `height` return at the root?',
        options: ['2', '3', '4'],
        answer: 1,
        explanation: 'It takes the taller side, 2, and adds 1 for itself: 1 + max(2, 2) = 3.',
      },
    },
    { caption: 'Change only the combine line to `1 + left + right` and the same code counts nodes instead. Leaves return 1, node 2 returns 3, node 3 returns 2, and the root returns **6**.', duration: 10500 },
    { caption: 'Many tree questions are this skeleton with a different combine. **Same tree**: two nodes match if their values are equal and both child pairs match. **Symmetric**: compare the left subtree with the mirror of the right.', duration: 12000 },
    { caption: 'Cost: every node is visited once, so **O(n)** time. The call stack holds one frame per level of the current path, so extra space is **O(h)** for height h.', duration: 10000 },
    { caption: 'Interview answer: I write a function that returns the answer for a subtree. Base case for None, recurse on both children, then combine their answers. Height, size, same tree and symmetric all fit. O(n) time, O(h) space.', duration: 11000 },
  ],
  Scene,
});
