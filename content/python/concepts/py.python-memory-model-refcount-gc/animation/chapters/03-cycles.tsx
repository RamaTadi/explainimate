'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Node: pass
a = Node(); b = Node()
a.other = b
b.other = a
del a, b`;

function Scene() {
  const c = useLessonClock();
  const gone = c.at(3);
  return (
    <>
      <SceneTitle sub="objects that keep each other alive">The one thing refcounting can’t do</SceneTitle>
      <CodeBlock x={60} y={560} w={380} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [2], 1: [3, 4], 3: [5] })} lineNumbers={false} />
      <Memory
        top={240}
        frameW={240}
        frames={[{ id: 'g', name: 'globals', vars: gone ? [] : [{ name: 'a', ref: 'A' }, { name: 'b', ref: 'B' }] }]}
        objects={[
          { id: 'A', x: 560, y: 480, type: 'Node', value: 'A', w: 180, refcount: (c.at(1) ? 1 : 0) + (gone ? 0 : 1), refs: c.at(1) ? [{ to: 'B', label: '.other', bend: -0.35 }] : [], tone: gone ? 'warning' : undefined },
          { id: 'B', x: 840, y: 480, type: 'Node', value: 'B', w: 180, refcount: (c.at(1) ? 1 : 0) + (gone ? 0 : 1), refs: c.at(1) ? [{ to: 'A', label: '.other', bend: -0.35 }] : [], tone: gone ? 'warning' : undefined },
        ]}
      />
      <Label x={700} y={660} size="md" tone="warning" show={c.at(4)}>
        unreachable, yet refcount = 1 each
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The one thing refcounting can’t do',
  steps: [
    { caption: 'Two objects, each referenced by a name. Refcount 1 each.' },
    { caption: 'Now link them: `a.other = b` and `b.other = a`. Each object gains a reference **from the other**. Both counts are 2. A **reference cycle**.' },
    { caption: 'Cycles are everywhere: doubly linked lists, parent ↔ child trees, an object stored in its own `__dict__`, an exception holding a traceback whose frame holds the exception.' },
    {
      caption: '`del a, b` removes both names. Each count drops by one…',
      checkpoint: {
        prompt: 'After `del a, b`, what are the two refcounts, and are the objects freed?',
        options: ['0 and 0 — freed immediately', '1 and 1 — not freed by refcounting', 'Undefined'],
        answer: 1,
        explanation: 'Each still holds a reference to the other. Neither count reaches zero, so refcounting alone never frees them.',
      },
    },
    { caption: '…to **1** each. Nothing in the program can reach them anymore, but neither count is zero. Refcounting alone would leak them forever.' },
    { caption: 'That is why CPython has a second mechanism: the **cyclic garbage collector** (the `gc` module). Its only job is finding groups like this. Next: exactly how.' },
  ],
  Scene,
});
