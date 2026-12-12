'use client';
import { CodeBlock, Highlight, Label, Queue, SceneTitle, Travel, Tree, defineChapter, layoutTree, useLessonClock, type Point, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the level being processed accent · nodes waiting in the queue info
 *   finished levels success · the right side view warning
 */

const SHAPE: [string, string[]][] = [
  ['1', ['2', '3']],
  ['2', ['4', '5']],
  ['3', ['6', '7']],
];
const kids = (id: string) => SHAPE.find(([p]) => p === id)?.[1] ?? [];
const OPTS = { x: 790, y: 190, levelGap: 110, nodeGap: 22, keyW: 56, nodeR: 30 };
const LEVELS = [['1'], ['2', '3'], ['4', '5', '6', '7']];

function build(tones: Record<string, Tone>): TreeNode {
  const make = (id: string): TreeNode => ({ id, label: id, tone: tones[id], children: kids(id).map(make) });
  return make('1');
}
const POS = new Map(layoutTree(build({}), OPTS).map((l) => [l.node.id, [l.x, l.y] as Point]));
const P = (id: string): Point => POS.get(id) ?? [0, 0];
const bandW = (k: number) => {
  const xs = LEVELS[k]!.map((id) => P(id)[0]);
  return Math.max(...xs) - Math.min(...xs) + 100;
};

const CODE = 'q = deque([root])\nwhile q:\n    level = []\n    for _ in range(len(q)):\n        node = q.popleft()\n        level.append(node.val)\n        if node.left:\n            q.append(node.left)\n        if node.right:\n            q.append(node.right)\n    levels.append(level)';

interface State {
  queue: string[];
  active: number; // level being processed this step, -1 if none
  done: number; // how many levels are finished
  size?: number;
  line: number[];
}
const STATES: Record<number, State> = {
  0: { queue: [], active: -1, done: 0, line: [] },
  1: { queue: ['1'], active: -1, done: 0, line: [1] },
  2: { queue: ['2', '3'], active: 0, done: 1, size: 1, line: [4, 5, 6, 7, 8, 9, 10] },
  3: { queue: ['4', '5', '6', '7'], active: 1, done: 2, size: 2, line: [4, 5, 6, 7, 8, 9, 10] },
  4: { queue: [], active: 2, done: 3, size: 4, line: [4, 5, 6, 11] },
  5: { queue: [], active: -1, done: 3, line: [4] },
  6: { queue: [], active: -1, done: 3, line: [] },
};

const QX = 40;
const QY = 620;
const SLOT = 80;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const st = c.pick(STATES);
  const tones: Record<string, Tone> = {};
  LEVELS.slice(0, st.done).forEach((lv) => lv.forEach((id) => (tones[id] = 'success')));
  st.queue.forEach((id) => (tones[id] = 'info'));
  if (st.active >= 0) LEVELS[st.active]!.forEach((id) => (tones[id] = 'accent'));
  if (s === 6) ['1', '3', '7'].forEach((id) => (tones[id] = 'warning'));

  return (
    <>
      <SceneTitle sub="a queue hands out nodes one level at a time">Level-order traversal (tree BFS)</SceneTitle>

      {!card && (
        <>
          {/* level bands behind the tree */}
          {LEVELS.map((_, k) => (
            <Highlight key={`band${k}`} x={OPTS.x} y={OPTS.y + k * OPTS.levelGap} w={bandW(k)} h={78} tone="accent" show={s === 0 || st.active === k} delay={s === 0 ? k * 0.5 : 0} />
          ))}
          <Tree root={build(tones)} {...OPTS} />

          <CodeBlock x={15} y={140} w={530} lineH={32} code={CODE} highlight={st.line} focus={st.line.length > 0} show={s >= 1 && s <= 5} />
          <Label x={280} y={300} size="sm" tone="muted" wrap={460} show={s === 0} delay={0.4}>
            DFS goes deep down one branch; BFS goes wide, level by level
          </Label>

          {/* children travel from the tree into the back of the queue */}
          {s === 2 && ['2', '3'].map((id, k) => <Travel key={`in${id}`} path={[P(id), [QX + 8 + k * SLOT + SLOT / 2, QY]]} label={id} tone="info" duration={1} delay={0.4 + k * 0.3} absorb />)}
          {s === 3 && ['4', '5', '6', '7'].map((id, k) => <Travel key={`in${id}`} path={[P(id), [QX + 8 + k * SLOT + SLOT / 2, QY]]} label={id} tone="info" duration={1} delay={0.4 + k * 0.3} absorb />)}

          <Queue items={st.queue.map((id) => ({ id, label: id, tone: 'info' as Tone }))} x={QX} y={QY} slot={SLOT} capacity={5} label="queue (deque)" show={s >= 1 && s <= 5} />
          <Label x={QX + 5 * SLOT + 40} y={QY} anchor="start" size="sm" mono tone="accent" show={st.size !== undefined}>
            {`len(q) = ${st.size ?? 0}`}
          </Label>

          {/* the result, one list per level */}
          {LEVELS.slice(0, st.done).map((lv, k) => (
            <Label key={`lv${k}`} x={630} y={480 + k * 40} anchor="start" size="sm" mono tone="success" delay={k === st.active ? 0.8 : 0}>
              {`level ${k}: [${lv.join(', ')}]`}
            </Label>
          ))}

          <Label x={790} y={650} size="sm" tone="muted" wrap={400} show={s === 5} delay={0.3}>
            children join behind everyone waiting, so each level leaves before the next
          </Label>
          <Label x={300} y={400} size="sm" tone="warning" wrap={480} show={s === 6} delay={0.3}>
            right side view = last node of each level: 1, 3, 7
          </Label>
          <Label x={300} y={400} size="sm" tone="ink" wrap={500} show={s === 7}>
            every node pushed and popped once: O(n) time
          </Label>
          <Label x={300} y={480} size="sm" tone="ink" wrap={500} show={s === 7} delay={0.5}>
            queue holds about one level: O(w) space, w = widest level
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>BFS on a tree = a queue</Label>
          <Label x={500} y={330} size="sm" mono tone="info">pop from the front, push children to the back</Label>
          <Label x={500} y={390} size="sm" mono tone="accent">read len(q) first: that many nodes = one level</Label>
          <Label x={500} y={450} size="sm" tone="warning">right side view: last node of each level</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>O(n) time · O(width) space · use collections.deque</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'One level at a time',
  steps: [
    { caption: '**Level-order traversal** visits a tree one level at a time, left to right: 1, then 2 3, then 4 5 6 7. It is **breadth-first search** (BFS): wide before deep.', duration: 9000 },
    { caption: 'The tool is a **queue**: first in, first out. Python\'s `deque` pops from the front in O(1). Start with just the root in it.', duration: 8000 },
    { caption: 'Read `len(q)` = 1: this level has one node. Pop 1 from the front, record it, and push its children 2 and 3 on the back. Level 0 is `[1]`.', duration: 10000 },
    {
      caption: 'Now `len(q)` = 2, so pop exactly two nodes. Pop 2, push 4 and 5; pop 3, push 6 and 7. Level 1 is `[2, 3]`, and the queue holds the whole next level: **4 5 6 7**.',
      duration: 11500,
      checkpoint: {
        prompt: 'The queue holds [2, 3]. We pop 2 (pushing its children 4, 5), then pop 3 (pushing 6, 7). What is in the queue now?',
        options: ['[4, 5, 6, 7]', '[2, 3, 4, 5]', '[6, 7]'],
        answer: 0,
        explanation: '2 and 3 left from the front, and their children joined at the back in order: exactly level 2.',
      },
    },
    { caption: '`len(q)` = 4: pop all four. They have no children, so nothing is pushed. Level 2 is `[4, 5, 6, 7]` and the empty queue ends the loop.', duration: 9500 },
    { caption: 'Why it works: children always join **behind** every node already waiting, so a whole level leaves before the next one starts. Reading `len(q)` once, before the round, tells you exactly where that level ends.', duration: 11000 },
    { caption: 'A common variation, the **right side view**: the nodes you see looking from the right are the **last** node of each level: 1, 3, 7.', duration: 8000 },
    { caption: 'Cost: each node is pushed once and popped once, so **O(n)** time. The queue holds about one level, so **O(w)** space for the widest level w; in a full tree that is about half the nodes.', duration: 10500 },
    { caption: 'Interview answer: level order is BFS with a queue. Pop from the front, push children to the back, so each level leaves before the next. Read `len(q)` at the start of a round to group by level. O(n) time, O(width) space.', duration: 11000 },
  ],
  Scene,
});
