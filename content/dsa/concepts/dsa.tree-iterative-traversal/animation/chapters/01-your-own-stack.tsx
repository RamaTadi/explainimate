'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, Tree, defineChapter, layoutTree, useLessonClock, type Point, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · cur (the node we are at) accent · nodes waiting on the stack info
 *   visited nodes and the output success · the marker walking down a spine warning
 */

const ROOT_IDS: [string, string[]][] = [
  ['1', ['2', '3']],
  ['2', ['4', '5']],
];
const kids = (id: string) => ROOT_IDS.find(([p]) => p === id)?.[1] ?? [];
const OPTS = { x: 805, y: 200, levelGap: 105, nodeGap: 50, keyW: 56, nodeR: 30 };

function build(tones: Record<string, Tone>): TreeNode {
  const make = (id: string): TreeNode => ({ id, label: id, tone: tones[id], children: kids(id).map(make) });
  return make('1');
}
const POS = new Map(layoutTree(build({}), OPTS).map((l) => [l.node.id, [l.x, l.y] as Point]));
const P = (id: string): Point => POS.get(id) ?? [0, 0];

interface State {
  stack: string[];
  out: string[];
  cur: string | null;
  line: number[];
  note?: string;
}
const STATES: Record<number, State> = {
  0: { stack: [], out: [], cur: '1', line: [2] },
  1: { stack: ['1', '2', '4'], out: [], cur: null, line: [4, 5, 6], note: 'cur = 4.left = None' },
  2: { stack: ['1', '2'], out: ['4'], cur: null, line: [7, 8, 9], note: 'cur = 4.right = None' },
  3: { stack: ['1'], out: ['4', '2'], cur: '5', line: [7, 8, 9] },
  4: { stack: ['1', '5'], out: ['4', '2'], cur: null, line: [4, 5, 6], note: 'cur = 5.left = None' },
  5: { stack: ['1'], out: ['4', '2', '5'], cur: null, line: [7, 8, 9], note: 'cur = 5.right = None' },
  6: { stack: [], out: ['4', '2', '5', '1'], cur: '3', line: [7, 8, 9] },
  7: { stack: [], out: ['4', '2', '5', '1', '3'], cur: null, line: [3, 10], note: 'stack empty, cur None: done' },
  8: { stack: [], out: ['4', '2', '5', '1', '3'], cur: null, line: [] },
};

const CODE = 'def inorder(root):\n    out, stack, cur = [], [], root\n    while cur or stack:\n        while cur:\n            stack.append(cur)\n            cur = cur.left\n        cur = stack.pop()\n        out.append(cur.val)\n        cur = cur.right\n    return out';

const SX = 40;
const OX = 520;
const ROW = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(STATES);
  const tones: Record<string, Tone> = {};
  st.stack.forEach((id) => (tones[id] = 'info'));
  st.out.forEach((id) => (tones[id] = 'success'));
  if (st.cur) tones[st.cur] = 'accent';
  const top = st.stack[st.stack.length - 1];
  const [cx, cy] = st.cur ? P(st.cur) : [0, 0];

  return (
    <>
      <SceneTitle sub="the stack remembers the nodes still waiting for their turn">Iterative inorder</SceneTitle>

      {!card && (
        <>
          <CodeBlock x={15} y={140} w={565} lineH={33} code={CODE} highlight={st.line} focus={st.line.length > 0} />
          <Tree root={build(tones)} {...OPTS} />
          {st.cur && st.cur !== '3' && <Pointer key="cur" x={cx + 34} y={cy} dir="left" label="cur" tone="accent" length={36} />}
          {st.cur === '3' && <Pointer key="cur3" x={cx} y={cy + 34} dir="up" label="cur" tone="accent" length={36} />}
          <Label x={805} y={480} size="sm" mono tone="muted" wrap={360} show={!!st.note} delay={0.6}>
            {st.note ?? ''}
          </Label>

          {/* walking down a left spine */}
          {s === 1 && <Travel key="spine1" path={[P('1'), P('2'), P('4')]} duration={1.6} delay={0.2} w={22} h={22} tone="warning" absorb />}
          {s === 4 && <Travel key="spine5" path={[P('2'), P('5')]} duration={0.9} delay={0.2} w={22} h={22} tone="warning" absorb />}

          <Cells values={st.stack.length ? st.stack : [null]} keys={st.stack.length ? st.stack.map((id) => `s${id}`) : ['s-empty']} x={SX} y={ROW} cell={64} label="stack (top at the right)" highlight={Object.fromEntries(st.stack.map((_, i) => [i, 'info' as Tone]))} indices={false} />
          {top && <Label x={SX + st.stack.length * 70 + 20} y={ROW} anchor="start" size="xs" tone="info">← top</Label>}
          <Cells values={st.out.length ? st.out : [null]} keys={st.out.length ? st.out.map((id) => `o${id}`) : ['o-empty']} x={OX} y={ROW} cell={64} label="out" highlight={Object.fromEntries(st.out.map((_, i) => [i, 'success' as Tone]))} indices={false} />

          <Label x={500} y={528} size="sm" tone="success" wrap={900} show={s === 8} delay={0.3}>
            each node pushed once, popped once: O(n) time · stack holds one path: O(h) space
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>an explicit stack replaces the call stack</Label>
          <Label x={500} y={330} size="sm" tone="info">1. push the left spine</Label>
          <Label x={500} y={385} size="sm" tone="success">2. pop the top and visit it</Label>
          <Label x={500} y={440} size="sm" tone="accent">3. move to its right child, repeat</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(n) time · O(h) space · no recursion limit</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Your own stack',
  steps: [
    { caption: 'Recursive inorder keeps unfinished nodes on the **call stack**. We can keep them on our **own stack**, a Python list, and use a loop. Same walk, no recursion, so a very deep tree cannot hit Python\'s recursion limit.', duration: 11000 },
    { caption: 'Inorder visits the left subtree first, so go all the way **left**, pushing each node on the way down: 1, 2, 4. This path is the **left spine**. Now `cur` is None.', duration: 10000 },
    { caption: '**Pop** the top: 4. Everything to its left is done (there is nothing), so **visit** it. Then move to its right child, which is None.', duration: 9000 },
    {
      caption: 'No right subtree, so the loop pops again: **2**, the parent we were waiting on. Visit it, then move to its right child, **5**. The stack did what returning from a call used to do.',
      duration: 11000,
      checkpoint: {
        prompt: '4 has been visited and its right child is None. The stack holds [1, 2]. What does the loop do next?',
        options: ['Pops 2 and visits it', 'Goes back to the root 1', 'Pushes 4 again'],
        answer: 0,
        explanation: 'cur is None, so the inner loop is skipped and stack.pop() returns the top, 2: the deepest node still waiting.',
      },
    },
    { caption: 'At 5, push its left spine. 5 has no left child, so the spine is just 5. The stack is [1, 5].', duration: 7500 },
    { caption: 'Pop 5 and visit it. Its right child is None, so nothing new is pushed.', duration: 6500 },
    { caption: 'Pop **1**: its whole left subtree is finished. Visit it, then move right to 3.', duration: 7000 },
    { caption: 'Push 3, pop 3, visit it. Now the stack is empty and `cur` is None, so the loop ends. Output: 4 2 5 1 3, the same as the recursive version.', duration: 9000 },
    { caption: 'Cost: every node is pushed once and popped once, so **O(n)** time. The stack only ever holds one path from the root, so **O(h)** space for height h, the same as recursion.', duration: 9500 },
    { caption: 'Interview answer: iterative inorder uses an explicit stack. Push the left spine, pop and visit, then move to the right child. O(n) time and O(h) space, with no recursion-depth limit. Preorder: pop, visit, push right then left.', duration: 11500 },
  ],
  Scene,
});
