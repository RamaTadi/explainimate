'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE = `x = {"k": [1, 2]}
y = x
del y
x = None`;

function Scene() {
  const c = useLessonClock();
  const dictRc = c.pick({ 0: 1, 1: 2, 2: 1, 3: 0 });
  const freed = c.at(4);
  const objs: MemObject[] = [
    { id: 'd', x: 600, y: 300, type: 'dict', value: '{"k": •}', w: 220, refcount: dictRc, freed, refs: [{ to: 'l' }], tone: c.during(3, 3) ? 'danger' : undefined },
    { id: 'l', x: 860, y: 460, type: 'list', value: '[1, 2]', w: 200, refcount: c.at(4) ? 0 : 1, freed: c.at(5), tone: c.during(4, 4) ? 'danger' : undefined },
  ];
  const vars = [...(c.at(3) ? [{ name: 'x', value: 'None' }] : [{ name: 'x', ref: 'd' }]), ...(c.during(1, 1) ? [{ name: 'y', ref: 'd' }] : [])];
  return (
    <>
      <SceneTitle sub="ob_refcnt: how many references point here">Reference counting</SceneTitle>
      <CodeBlock x={560} y={560} w={380} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [1], 1: [2], 2: [3], 3: [4], 6: [] })} lineNumbers={false} />
      <Memory top={200} frameW={260} frames={[{ id: 'g', name: 'globals', vars }]} objects={objs} />
      <Label x={200} y={500} size="sm" mono tone="muted" show={c.at(6)} wrap={300}>
        {'sys.getrefcount(obj)\n= real count + 1'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Reference counting',
  steps: [
    { caption: 'Every object header has `ob_refcnt`: the number of references pointing at it. The dict has one (from `x`). The list has one — from **inside the dict**, not from any name.' },
    { caption: '`y = x` adds a reference: `Py_INCREF`, count 2. Passing an object to a function, storing it in a container, or putting it on the stack all do the same.' },
    { caption: '`del y` deletes the **name**, not the object. `Py_DECREF`: back to 1.' },
    { caption: '`x = None` drops the last reference. The dict’s count hits **0**.' },
    {
      caption: 'At zero, CPython frees the object **immediately** — and deallocating the dict decrefs everything it contains. The list drops to 0 too…',
      checkpoint: {
        prompt: 'The dict holds the only reference to the list. When the dict’s refcount hits 0, what happens to the list?',
        options: ['It stays until the garbage collector runs', 'It is freed right away, as a cascade of the dict’s deallocation', 'It leaks'],
        answer: 1,
        explanation: 'Deallocating a container decrefs its contents. Anything that reaches zero is freed on the spot, recursively.',
      },
    },
    { caption: '…and is freed as well. A **cascade**, in the same instant. This is why CPython memory is usually released deterministically — no pause, no separate collector.' },
    { caption: 'Measure it with `sys.getrefcount(obj)` — but it always reports **one extra**, because passing `obj` as the argument creates a temporary reference.', notes: 'Deterministic freeing is a CPython implementation detail. PyPy uses a tracing GC, so code should still close files with `with` rather than relying on refcounts.' },
  ],
  Scene,
});
