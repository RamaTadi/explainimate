'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE_A = `n = 1;   m = n;   n += 1
xs = [1]; ys = xs; xs += [2]
print(m, ys)`;

const CODE_T = `t = ([1],)
t[0] += [2]        # TypeError!
print(t)`;

const DESUGAR = `tmp = t[0]               # get the list
tmp = tmp.__iadd__([2])  # mutates it ✓
t[0] = tmp               # tuple: ✗`;

function Scene() {
  const c = useLessonClock();
  const trap = c.at(4);
  const objsA: MemObject[] = [
    { id: 'one', x: 640, y: 260, type: 'int', value: '1', w: 140 },
    ...(c.at(1) ? [{ id: 'two', x: 860, y: 260, type: 'int', value: '2', w: 140, tone: c.during(1, 1) ? ('info' as const) : undefined }] : []),
    { id: 'xs', x: 750, y: 580, type: 'list', value: c.at(2) ? '[1, 2]' : '[1]', w: 240, tone: c.during(2, 3) ? 'accent' : undefined },
  ];
  const tupleVal = c.at(5) ? '([1, 2],)' : '([1],)';
  return (
    <>
      <SceneTitle sub="mutate if you can, then rebind">`+=` and the tuple trap</SceneTitle>
      {!trap && (
        <>
          <CodeBlock x={60} y={140} w={480} size="xs" lineH={36} code={CODE_A} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3] })} focus={c.at(1)} />
          <Memory
            top={400}
            frameW={240}
            frames={[
              {
                id: 'g',
                name: 'module globals',
                vars: [
                  { name: 'n', ref: c.at(1) ? 'two' : 'one', tone: c.during(1, 1) ? 'info' : undefined },
                  { name: 'm', ref: 'one' },
                  { name: 'xs', ref: 'xs', tone: c.during(2, 2) ? 'accent' : undefined },
                  { name: 'ys', ref: 'xs' },
                ],
              },
            ]}
            objects={objsA}
          />
          <Label x={750} y={380} size="sm" tone="info" show={c.during(1, 1)} wrap={420}>
            int has no __iadd__: n + 1 makes a new int, n rebinds
          </Label>
          <Label x={750} y={680} size="sm" tone="accent" show={c.during(2, 2)} wrap={420}>
            list.__iadd__ extends in place and returns self
          </Label>
          <Label x={750} y={680} size="md" mono tone="ink" show={c.at(3)}>
            1 [1, 2]
          </Label>
        </>
      )}
      {trap && (
        <>
          <CodeBlock x={60} y={140} w={480} size="xs" lineH={36} code={CODE_T} highlight={c.pick({ 4: [2], 7: [3] })} highlightTone={c.during(6, 6) ? 'danger' : 'accent'} focus />
          <CodeBlock x={60} y={330} w={560} size="xs" lineH={36} code={DESUGAR} title="what t[0] += [2] runs" highlight={c.pick({ 4: [], 5: [1, 2], 6: [3], 7: [] })} highlightTone={c.during(6, 6) ? 'danger' : 'accent'} show={c.at(5)} />
          <Memory
            top={580}
            frameW={240}
            heapLabel={false}
            frames={[{ id: 'g', name: 'globals', vars: [{ name: 't', ref: 'tup' }] }]}
            objects={[
              { id: 'tup', x: 520, y: 650, type: 'tuple', value: '( • ,)', w: 180, tone: c.during(6, 6) ? 'danger' : undefined, refs: [{ to: 'inner' }] },
              { id: 'inner', x: 820, y: 650, type: 'list', value: c.at(5) ? '[1, 2]' : '[1]', w: 200, tone: c.during(5, 5) || c.at(8) ? 'accent' : undefined },
            ]}
          />
          <Label x={810} y={200} size="sm" mono tone="danger" show={c.at(6)} wrap={340}>
            TypeError: 'tuple' object does not support item assignment
          </Label>
          <Label x={810} y={290} size="md" mono tone="accent" show={c.at(7)}>
            ([1, 2],)
          </Label>
          <Label x={810} y={380} size="sm" tone="success" show={c.at(8)} mono>
            t[0].extend([2])
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '`+=` and the tuple trap',
  steps: [
    {
      caption: '`x += y` is **augmented assignment**. It does two things: compute a result with `x.__iadd__(y)` if the type defines it, otherwise `x + y`, and then **rebind** `x` to that result.',
      notes: 'Language reference, “Augmented assignment statements”: x is evaluated once, the in-place method is tried first, and the result is always assigned back to the target.',
    },
    { caption: '`n += 1` on an int. Ints are immutable and have no `__iadd__`, so Python computes `n + 1`, a **new** int 2, and rebinds `n`. `m` still refers to 1.' },
    { caption: '`xs += [2]` on a list. `list.__iadd__` **extends the list in place** and returns the same list, so the rebind points `xs` back at the object it already had. `ys` shares that object.' },
    {
      caption: 'So `print(m, ys)`…',
      checkpoint: {
        prompt: '`n = 1; m = n; n += 1` and `xs = [1]; ys = xs; xs += [2]`. What is `print(m, ys)`?',
        options: ['`2 [1, 2]`', '`1 [1]`', '`1 [1, 2]`'],
        answer: 2,
        explanation: 'For ints `+=` creates a new object (m unaffected). For lists `+=` mutates the shared list (ys sees it).',
      },
    },
    { caption: 'Now the famous trap. `t` is a tuple holding one list. Tuples are immutable, so `t[0] += [2]` must fail… right?' },
    { caption: 'Python expands it into three steps. Fetch `t[0]`, the list. Call its `__iadd__`, which **succeeds** and mutates the list to `[1, 2]`…' },
    {
      caption: '…then store the result back with `t[0] = tmp`. That is item assignment on a tuple, so it raises `TypeError`. But the mutation in step two **already happened**.',
      checkpoint: {
        prompt: 'The `TypeError` is caught. What does `print(t)` show?',
        options: ['`([1],)`, the error rolled it back', '`([1, 2],)`', 'The tuple is corrupted'],
        answer: 1,
        explanation: 'There is no rollback. `__iadd__` mutated the inner list before the failing item assignment.',
      },
    },
    { caption: '`([1, 2],)`. The statement both **raised and mutated**. The tuple itself never changed: it still holds a reference to the same list. That list is mutable, though, and it changed.', duration: 8500 },
    {
      caption: 'Fix: mutate without rebinding, with `t[0].extend([2])` or `t[0].append(2)`. In an interview, explain the rule: `+=` means “mutate if the object supports it, then rebind the target”.',
      duration: 8500,
    },
  ],
  Scene,
});
