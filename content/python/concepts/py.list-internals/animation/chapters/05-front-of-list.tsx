'use client';
import { Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const QUEUE = `from collections import deque
q = deque([3, 9, 4])
q.appendleft(7)   # fast
q.popleft()       # fast`;

function Scene() {
  const c = useLessonClock();
  const deq = c.at(5);
  const vals = c.pick<(number | null)[]>({ 0: [3, 9, 4, 1, 8, null], 1: [null, 3, 9, 4, 1, 8], 2: [7, 3, 9, 4, 1, 8], 3: [null, 3, 9, 4, 1, 8], 4: [3, 9, 4, 1, 8, null] });
  const keys = c.pick<string[]>({ 0: ['a', 'b', 'c', 'd', 'e', 'z'], 1: ['z', 'a', 'b', 'c', 'd', 'e'], 2: ['n', 'a', 'b', 'c', 'd', 'e'], 3: ['z', 'a', 'b', 'c', 'd', 'e'], 4: ['a', 'b', 'c', 'd', 'e', 'z'] });
  const code = c.pick({ 0: 'xs.insert(0, 7)', 3: 'xs.pop(0)' });
  return (
    <>
      <SceneTitle sub="lists are fast at the end, slow at the front">The front of a list is slow</SceneTitle>
      {!deq && (
        <>
          <CodeBlock x={60} y={140} w={500} code={code} highlight={[1]} />
          <Cells x={160} y={380} cell={100} values={vals} keys={keys} highlight={c.during(1, 1) || c.during(4, 4) ? { 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning' } : c.during(2, 2) ? { 0: 'accent' } : {}} />
          <Label x={500} y={560} size="md" tone="warning" show={c.during(1, 1) || c.during(4, 4)}>
            every item moves one slot
          </Label>
        </>
      )}
      {deq && (
        <>
          <CodeBlock x={60} y={140} w={640} code={QUEUE} highlight={[3, 4]} highlightTone="success" />
          <Label x={500} y={420} size="md" tone="success" wrap={860}>
            deque: fast adds and removes at both ends
          </Label>
          <Label x={500} y={480} size="sm" tone="muted" wrap={860}>
            Use it for queues. Keep using a list when you mostly index or add at the end.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The front of a list is slow',
  steps: [
    { caption: '`xs.insert(0, 7)` asks for a new item at the very front. But slot 0 is already taken, and there is no free slot before it.' },
    { caption: 'So Python shifts **every** reference one slot to the right to make room. With n items, that is n moves: **O(n)**.' },
    { caption: 'Only then does `7` go into slot 0. Adding at the end was one step; adding at the front touched the whole list.' },
    { caption: '`xs.pop(0)` has the same problem in reverse: remove the first item…' },
    {
      caption: '…then shift everything left to close the gap, again O(n).',
      checkpoint: {
        prompt: 'A queue built on a list uses `append` to add and `pop(0)` to remove. With a million items, how costly is each `pop(0)`?',
        options: ['One step', 'About a million moves'],
        answer: 1,
        explanation: 'Every `pop(0)` shifts all remaining items left by one slot.',
      },
    },
    { caption: 'For queues, use `collections.deque` (say “deck”, short for double-ended queue). It is built for fast adds and removes at **both** ends: `appendleft` and `popleft` are O(1).' },
  ],
  Scene,
});
