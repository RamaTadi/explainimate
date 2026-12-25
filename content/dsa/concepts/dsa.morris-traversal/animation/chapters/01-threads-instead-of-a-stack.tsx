'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, Travel, Tree, defineChapter, layoutTree, useLessonClock, type Point, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · cur (the node we are at) accent · the inorder predecessor info
 *   temporary threads warning · visited nodes and the output success
 */

const SHAPE: [string, string[]][] = [
  ['1', ['2', '3']],
  ['2', ['4', '5']],
];
const kids = (id: string) => SHAPE.find(([p]) => p === id)?.[1] ?? [];
const R = 34;
const OPTS = { x: 720, y: 190, levelGap: 130, nodeGap: 64, keyW: 56, nodeR: R };

function build(tones: Record<string, Tone>): TreeNode {
  const make = (id: string): TreeNode => ({ id, label: id, tone: tones[id], children: kids(id).map(make) });
  return make('1');
}
const POS = new Map(layoutTree(build({}), OPTS).map((l) => [l.node.id, [l.x, l.y] as Point]));
const P = (id: string): Point => POS.get(id) ?? [0, 0];

const RULES = [
  { title: 'no left child', body: 'visit cur, go right' },
  { title: "pred.right is None", body: 'thread pred → cur, go left' },
  { title: 'pred.right is cur', body: 'remove thread, visit, go right' },
];

interface State {
  cur: string | null;
  pred?: string;
  threads: [string, string][];
  out: string[];
  rule: number | null;
  climb?: [string, string];
}
const STATES: Record<number, State> = {
  0: { cur: '1', threads: [], out: [], rule: null },
  1: { cur: '1', pred: '5', threads: [], out: [], rule: null },
  2: { cur: '2', pred: '5', threads: [['5', '1']], out: [], rule: 1 },
  3: { cur: '4', pred: '4', threads: [['5', '1'], ['4', '2']], out: [], rule: 1 },
  4: { cur: '2', threads: [['5', '1'], ['4', '2']], out: ['4'], rule: 0, climb: ['4', '2'] },
  5: { cur: '5', pred: '4', threads: [['5', '1']], out: ['4', '2'], rule: 2 },
  6: { cur: '1', threads: [['5', '1']], out: ['4', '2', '5'], rule: 0, climb: ['5', '1'] },
  7: { cur: '3', pred: '5', threads: [], out: ['4', '2', '5', '1'], rule: 2 },
  8: { cur: null, threads: [], out: ['4', '2', '5', '1', '3'], rule: 0 },
  9: { cur: null, threads: [], out: ['4', '2', '5', '1', '3'], rule: null },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 10;
  const st = c.pick(STATES);
  const tones: Record<string, Tone> = {};
  st.out.forEach((id) => (tones[id] = 'success'));
  if (st.pred && st.pred !== st.cur) tones[st.pred] = 'info';
  if (st.cur) tones[st.cur] = 'accent';
  const [cx, cy] = st.cur ? P(st.cur) : [0, 0];
  const leaf = st.cur === '4' || st.cur === '5' || st.cur === '3';

  return (
    <>
      <SceneTitle sub="borrow empty right links to find the way back up">Morris traversal</SceneTitle>

      {!card && (
        <>
          <Tree root={build(tones)} {...OPTS} highlightEdges={s === 1 ? [['1', '2'], ['2', '5']] : []} />

          {/* temporary threads: predecessor's right link → the node to return to */}
          {st.threads.map(([a, b]) => (
            <Arrow key={`t${a}${b}`} from={P(a)} to={P(b)} bend={a === '5' ? 0.14 : -0.35} tone="warning" dashed width="bold" trim={R + 4} label={a === '4' ? 'thread' : undefined} labelSize="xs" labelOffset={26} />
          ))}
          {st.climb && <Travel key={`climb${s}`} path={[P(st.climb[0]), P(st.climb[1])]} duration={1.2} delay={0.3} w={22} h={22} tone="warning" absorb />}

          {st.cur === '1' && <Pointer key="cur" x={cx + R} y={cy} dir="left" label="cur" tone="accent" length={34} />}
          {st.cur === '2' && <Pointer key="cur2" x={cx - R} y={cy} dir="right" label="cur" tone="accent" length={34} />}
          {st.cur && leaf && <Pointer key="curleaf" x={cx} y={cy + R} dir="up" label="cur" tone="accent" length={30} />}

          <Label x={720} y={590} size="sm" tone="info" wrap={520} show={s === 1} delay={0.5}>
            predecessor of 1 = rightmost node of its left subtree = 5, whose right is None
          </Label>
          <Label x={720} y={590} size="sm" tone="muted" wrap={520} show={s === 0} delay={0.4}>
            recursion or a stack would use O(h) extra space
          </Label>

          {/* the three rules */}
          {RULES.map((r, k) => {
            const on = st.rule === k;
            return (
              <g key={`rule${k}`}>
                <Box x={200} y={250 + k * 120} w={350} h={96} tone={on ? 'accent' : 'faint'} fill={on ? 'soft' : 'surface'} glow={on} show={s >= 2 && s <= 8} delay={s === 2 ? k * 0.2 : 0} />
                <Label x={200} y={232 + k * 120} size="sm" mono weight={650} tone={on ? 'accent' : 'muted'} show={s >= 2 && s <= 8} delay={s === 2 ? k * 0.2 : 0}>
                  {`${k + 1}. ${r.title}`}
                </Label>
                <Label x={200} y={270 + k * 120} size="sm" tone={on ? 'ink' : 'faint'} show={s >= 2 && s <= 8} delay={s === 2 ? k * 0.2 : 0}>
                  {r.body}
                </Label>
              </g>
            );
          })}

          <Cells values={st.out.length ? st.out : [null]} keys={st.out.length ? st.out.map((id) => `o${id}`) : ['o-empty']} x={60} y={670} cell={56} label="out" indices={false} highlight={Object.fromEntries(st.out.map((_, i) => [i, 'success' as Tone]))} show={s >= 2} />
          <Label x={720} y={600} size="sm" tone="success" wrap={520} show={s === 8} delay={0.5}>
            done: every thread removed, tree back to normal
          </Label>
          <Label x={500} y={530} size="sm" tone="ink" wrap={900} show={s === 9}>
            O(n) time · O(1) space: just cur and pred
          </Label>
          <Label x={500} y={580} size="sm" tone="danger" wrap={900} show={s === 9} delay={0.6}>
            but the tree is modified while the walk runs
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>threads replace the stack</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={880}>predecessor = rightmost node of the left subtree</Label>
          <Label x={500} y={380} size="sm" tone="warning" wrap={880}>first arrival: thread it back to cur, go left</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={880}>second arrival: remove the thread, visit, go right</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={880}>O(n) time · O(1) space · tree changed during the walk</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Threads instead of a stack',
  steps: [
    { caption: 'Recursive and stack-based inorder remember the path back to unfinished ancestors: **O(h)** extra space. **Morris traversal** stores that path inside the tree instead, so it needs **O(1)** extra space.', duration: 10000 },
    { caption: 'Key fact: a node\'s **inorder predecessor**, the node visited just before it, is the **rightmost** node of its left subtree. For 1 that is 5. Its right link is always None, a free slot.', duration: 10500 },
    { caption: 'At 1, the predecessor 5 has right = None (rule 2). Point it back at 1: a temporary link called a **thread**. Then go left to 2.', duration: 9500 },
    { caption: 'At 2, the predecessor is 4 (its left subtree is just 4). Its right is None, so thread 4 back to 2 and go left to 4.', duration: 9000 },
    { caption: '4 has no left child (rule 1): **visit** 4 and go right. Its right link is the thread, so going right climbs back up to 2, with no stack needed.', duration: 9500 },
    {
      caption: 'Back at 2, the predecessor 4 already points to 2. That can only mean we came up through the thread, so 2\'s left side is **done** (rule 3). **Remove** the thread, visit 2, go right to 5.',
      duration: 12000,
      checkpoint: {
        prompt: 'We are back at 2, and its predecessor 4 already has right = 2. What does that tell us?',
        options: ['The left subtree of 2 is finished: visit 2', 'There is a cycle, so stop', 'Go left to 4 again'],
        answer: 0,
        explanation: 'The thread was made on the way down. Finding it again means we returned through it, so everything left of 2 has been visited. Remove the thread and visit 2.',
      },
    },
    { caption: '5 has no left child: visit it and go right. Its right is the thread to 1, so we climb back up to the root.', duration: 8500 },
    { caption: 'At 1, the predecessor 5 already points to 1: the left subtree is finished. Remove the thread, visit 1, go right to 3.', duration: 9000 },
    { caption: '3 has no left child: visit it. Its right is None, so the walk ends. Output 4 2 5 1 3, and every thread is gone: the tree is back to normal.', duration: 9500 },
    { caption: 'Cost: each edge is walked only a few times, so **O(n)** time; the only extra memory is `cur` and `pred`, **O(1)**. The catch: the tree is **modified** during the walk, unsafe if other code reads it at the same time.', duration: 12000 },
    { caption: 'Interview answer: Morris inorder threads each node\'s predecessor back to it before going left. Finding the thread again means the left side is done: remove it and visit. O(n) time, O(1) space, but it temporarily modifies the tree.', duration: 11500 },
  ],
  Scene,
});
