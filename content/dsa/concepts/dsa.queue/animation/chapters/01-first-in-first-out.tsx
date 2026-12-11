'use client';
import { Arrow, Box, Cells, CodeBlock, Label, Pointer, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type QueueItem } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   queued items ink · the item leaving the front warning · a new item joining accent
 *   the slow list shift danger · the O(1) designs success
 *   linked-list nodes ink with head / tail pointers info
 */

const QX = 200;
const QY = 270;
const SLOT = 96;

const CONTENTS: Record<number, string[]> = { 0: [], 1: ['A'], 2: ['A', 'B', 'C'], 3: ['B', 'C'], 4: ['C', 'D'] };
const DEQUE_CODE = 'from collections import deque\nq = deque()\nq.append("A")      # enqueue at the back\nq.popleft()        # dequeue from the front: "A"';

const LL_X = [300, 460, 620];
const LL_Y = 540;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const names = c.pick(CONTENTS);
  const items: QueueItem[] = names.map((n, i) => ({ id: n, label: n, tone: s === 3 && i === 0 ? undefined : s >= 1 && s <= 2 && i === names.length - 1 ? 'accent' : undefined }));
  const card = s >= 9;

  // Python list view for steps 5-6
  const listVals = s >= 6 ? ['B', 'C', 'D'] : ['A', 'B', 'C', 'D'];

  return (
    <>
      <SceneTitle sub="join at the back, leave from the front">Queue: first in, first out</SceneTitle>

      {!card && (
        <>
          <Queue items={items} x={QX} y={QY} slot={SLOT} capacity={6} label="queue" />
          {s === 3 && <Travel key="outA" path={[[QX + 8 + SLOT / 2, QY], [QX - 70, QY]]} label="A" tone="warning" duration={1} delay={0.2} />}
          {s === 4 && <Travel key="outB" path={[[QX + 8 + SLOT / 2, QY], [QX - 70, QY]]} label="B" tone="warning" duration={1} delay={0.2} />}
          <Label x={QX - 85} y={QY + 72} size="sm" tone="warning" weight={650} show={s === 3 || s === 4} delay={1}>
            {s === 3 ? 'dequeue → A' : 'dequeue → B'}
          </Label>
          <Label x={500} y={400} size="sm" tone="muted" wrap={820} show={s === 0}>
            enqueue adds at the back · dequeue removes from the front
          </Label>
          <Label x={500} y={400} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.4}>
            D joined the back; B left the front. Order of arrival is kept.
          </Label>

          {/* the slow way: a Python list */}
          <Cells values={listVals} keys={listVals.map((v) => `l${v}`)} x={300} y={520} cell={80} label="q = ['A', 'B', 'C', 'D']   q.pop(0)" highlight={s === 5 ? { 0: 'warning' } : s === 6 ? { 0: 'danger', 1: 'danger', 2: 'danger' } : {}} show={s === 5 || s === 6} />
          <Label x={500} y={660} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.5}>
            every remaining item shifted one slot left: O(n) per dequeue
          </Label>

          {/* linked list with head and tail */}
          {s === 7 &&
            LL_X.map((x, i) => (
              <g key={`n${i}`}>
                <Box x={x} y={LL_Y} w={80} h={64} label={['C', 'D', 'E'][i]} mono tone={i === 2 ? 'accent' : 'ink'} glow={i === 2} />
                {i < 2 && <Arrow from={[x, LL_Y]} to={[LL_X[i + 1]!, LL_Y]} trim={44} tone={i === 1 ? 'accent' : 'muted'} delay={i === 1 ? 0.6 : 0} />}
              </g>
            ))}
          {s === 7 && (
            <>
              <Pointer key="head" x={LL_X[0]!} y={LL_Y + 34} dir="up" label="head (front)" tone="info" length={34} />
              <Pointer key="tail" x={LL_X[2]!} y={LL_Y + 34} dir="up" label="tail (back)" tone="info" length={34} delay={0.9} />
              <Label x={790} y={500} anchor="start" size="sm" mono tone="success" show={s === 7}>enqueue:</Label>
              <Label x={790} y={540} anchor="start" size="xs" mono tone="ink">tail.next = node</Label>
              <Label x={790} y={570} anchor="start" size="xs" mono tone="ink">tail = node</Label>
              <Label x={790} y={620} anchor="start" size="sm" mono tone="success">dequeue:</Label>
              <Label x={790} y={655} anchor="start" size="xs" mono tone="ink">head = head.next</Label>
              <Label x={500} y={430} size="sm" tone="success" wrap={820}>
                each touches one end only: O(1), nothing shifts
              </Label>
            </>
          )}

          <CodeBlock x={110} y={430} w={780} code={DEQUE_CODE} highlight={[3, 4]} show={s === 8} />
          <Label x={500} y={670} size="sm" tone="success" wrap={820} show={s === 8} delay={0.4}>
            append and popleft are both O(1)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={270} size="md" weight={650}>queue = FIFO</Label>
          <Label x={500} y={340} size="sm" tone="muted" wrap={820}>enqueue at the back, dequeue from the front</Label>
          <Label x={500} y={410} size="sm" tone="danger" wrap={820}>list.pop(0): O(n), everything shifts</Label>
          <Label x={500} y={470} size="sm" tone="success" wrap={820}>head + tail linked list, circular array, or deque: O(1)</Label>
          <Label x={500} y={540} size="sm" tone="info" wrap={820}>uses: breadth-first search, task and print queues</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'First in, first out',
  steps: [
    { caption: 'A **queue** works like a line at a shop: new items join at the **back** and leave from the **front**. It starts empty.', duration: 7000 },
    { caption: '**enqueue** A: it joins at the back, which is also the front while it is alone.', duration: 5500 },
    { caption: 'enqueue B, then C. Each joins **behind** the one before.', duration: 5000 },
    {
      caption: '**dequeue** removes from the front: A leaves first, because it arrived first. That is **FIFO**, first in, first out.',
      checkpoint: {
        prompt: 'The queue holds A, B, C (A arrived first). Which item does dequeue remove?',
        options: ['C, the newest', 'A, the oldest', 'B, the middle'],
        answer: 1,
        explanation: 'A queue is first in, first out. A has waited longest, so it is at the front and leaves first.',
      },
      duration: 7500,
    },
    { caption: 'enqueue D at the back, dequeue B from the front. Items always leave in the order they arrived.', duration: 6500 },
    { caption: 'How to build one? A Python list with `pop(0)` looks easy: it removes the first slot of the array.', duration: 6500 },
    { caption: 'But an array has no gap at the front, so every remaining item **shifts one slot left**. That is **O(n)** for every dequeue.', duration: 7500 },
    { caption: 'A linked list with two pointers fixes it: `head` is the front and `tail` is the back. Enqueue links a node after `tail`; dequeue moves `head` forward. Each touches one end only: **O(1)**.', duration: 11000 },
    { caption: 'In Python, use `collections.deque`, a double-ended queue: `append` to enqueue and `popleft` to dequeue, both O(1). A circular array, the next lesson, is another O(1) design.', duration: 9500 },
    { caption: 'Interview answer: a queue is FIFO; enqueue at the back, dequeue from the front. `list.pop(0)` is O(n) because everything shifts; a head-and-tail linked list or `collections.deque` makes both O(1).', duration: 10000 },
  ],
  Scene,
});
