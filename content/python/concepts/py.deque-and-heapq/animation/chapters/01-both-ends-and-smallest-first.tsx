'use client';
import { Cells, Label, SceneTitle, Table, Tree, defineChapter, useLessonClock } from '@/lesson';
import type { Tone, TreeNode } from '@/lesson';

const n = (v: number, children?: TreeNode[], tone?: Tone): TreeNode => ({ id: `n${v}`, label: String(v), children, tone });

const HEAPS: Record<number, { list: number[]; root: TreeNode; hl: string[] }> = {
  3: { list: [1, 3, 2, 7, 4], root: n(1, [n(3, [n(7), n(4)]), n(2)]), hl: ['n1'] },
  5: { list: [1, 3, 2, 7, 4, 0], root: n(1, [n(3, [n(7), n(4)]), n(2, [n(0)])]), hl: ['n0'] },
  6: { list: [0, 3, 1, 7, 4, 2], root: n(0, [n(3, [n(7), n(4)]), n(1, [n(2)])]), hl: ['n0'] },
  7: { list: [1, 3, 2, 7, 4], root: n(1, [n(3, [n(7), n(4)]), n(2)]), hl: ['n1'] },
};

function Scene() {
  const c = useLessonClock();
  const listPart = c.during(0, 0);
  const dequePart = c.during(1, 2);
  const heapPart = c.during(3, 7);
  const heap = c.pick(HEAPS) ?? HEAPS[3]!;
  const dq = c.pick<string[]>({ 1: ['z', 'a', 'b', 'c'], 2: ['a', 'b'] });
  return (
    <>
      <SceneTitle sub="the right container for the job">deque and heapq</SceneTitle>

      {/* list.pop(0) */}
      <Label x={500} y={175} size="md" mono weight={620} tone="accent" show={listPart}>
        {'queue.pop(0)   on a list'}
      </Label>
      <Cells values={['a', 'b', 'c', 'd', 'e', 'f']} keys={['a', 'b', 'c', 'd', 'e', 'f']} x={260} y={330} cell={74} gap={8} highlight={{ 0: 'danger', 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning' }} show={listPart} />
      <Label x={500} y={470} size="sm" weight={620} tone="warning" wrap={860} show={listPart}>
        remove the first item → every other item shifts one place left
      </Label>

      {/* deque */}
      <Label x={500} y={175} size="md" mono weight={620} tone="accent" show={dequePart}>
        {c.pick({ 1: 'q.appendleft("z");  q.append("c")', 2: 'q.popleft()  →  "z";   q.pop()  →  "c"' })}
      </Label>
      <Cells values={dq} keys={dq} x={c.at(2) ? 422 : 340} y={330} cell={74} gap={8} indices={false} highlight={c.during(1, 1) ? { 0: 'success', 3: 'success' } : {}} label="deque: a double-ended queue" show={dequePart} />
      <Label x={500} y={470} size="sm" weight={620} tone="success" wrap={860} show={dequePart}>
        only the touched end changes: same short time at any length
      </Label>

      {/* heap */}
      <Label x={500} y={170} size="md" mono weight={620} tone="accent" show={heapPart}>
        {c.pick({ 3: 'h = [1, 3, 2, 7, 4]   (a min-heap)', 4: 'heapq.heappush(h, 0)', 7: 'heapq.heappop(h)  →  0' })}
      </Label>
      <Tree root={heap.root} x={500} y={260} levelGap={100} nodeGap={40} highlight={heap.hl} show={heapPart} />
      <Cells values={heap.list} keys={heap.list.map((v) => `c${v}`)} x={266} y={650} cell={70} gap={8} highlight={{ 0: 'accent' }} label="the same heap, stored as a plain list" show={heapPart} />
      <Label x={500} y={532} size="sm" weight={620} tone="muted" wrap={860} show={c.during(3, 3)}>
        every parent ≤ its children, so the smallest is always on top
      </Label>
      <Label x={500} y={532} size="sm" weight={620} tone="accent" wrap={860} show={c.during(5, 5)}>
        pushed to the end, under its parent 2
      </Label>
      <Label x={500} y={532} size="sm" weight={620} tone="success" wrap={860} show={c.during(6, 6)}>
        swap up past larger parents: 0 reaches the top in two swaps
      </Label>
      <Label x={500} y={532} size="sm" weight={620} tone="muted" wrap={860} show={c.during(7, 7)}>
        last item moves to the top and sinks: smallest is on top again
      </Label>

      <Table
        columns={['you need', 'use']}
        rows={[
          ['add/remove at both ends (a queue)', 'deque'],
          ['the smallest item, again and again', 'heapq'],
          ['read by position in the middle', 'list'],
        ]}
        x={80}
        y={220}
        colW={[560, 280]}
        rowH={70}
        show={c.at(8)}
      />
    </>
  );
}

export default defineChapter({
  title: 'Both ends, and smallest first',
  steps: [
    { caption: 'A list keeps its items side by side from position 0. `queue.pop(0)` removes the first item, so **every other item shifts one place left**. A million items means a million moves for one removal.', duration: 8500 },
    { caption: 'A **deque**, short for "double-ended queue", is built to grow and shrink at both ends. `appendleft` and `append` add at either end without moving anything else.' },
    { caption: '`popleft()` takes from the front and `pop()` from the back, in the same short time at any length. Use a deque for queues: items join at the back and leave from the front.' },
    { caption: 'A different job: always get the **smallest** item next. A **heap** is a list kept so that, drawn as a tree, every parent is smaller than or equal to its children. So the smallest sits at `h[0]`.', duration: 8500 },
    {
      caption: '`heapq.heappush(h, 0)` adds a new smallest value.',
      checkpoint: {
        prompt: 'Where does 0 end up?',
        options: ['At the end of the list', 'At the top: h[0]', 'In fully sorted position, with the rest re-sorted'],
        answer: 1,
        explanation: 'It is placed at the end, then swaps upward past every larger parent until the parent rule holds again. Only one path moves; the list is never fully re-sorted.',
      },
    },
    { caption: 'First, 0 is placed at the **end** of the list, which in the tree is a new child of 2.' },
    { caption: 'Then it **bubbles up**: 0 is smaller than its parent 2, so they swap; smaller than 1, so they swap again. Now `h[0]` is 0. Only one path of the tree moved.', duration: 8500 },
    { caption: '`heappop(h)` returns the top, 0. The last item moves to the top and sinks past smaller children until the rule holds. Note the list is not fully sorted; only the top is guaranteed.', duration: 8500 },
    { caption: 'Pick by the job: `deque` for both ends, `heapq` for "smallest next" such as a priority queue of `(priority, task)` tuples, and a plain list for reading by position.' },
  ],
  Scene,
});
