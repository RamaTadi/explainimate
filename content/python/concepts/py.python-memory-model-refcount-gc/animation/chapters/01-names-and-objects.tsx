'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE = `a = [1, 2]
b = a
b.append(3)
a = a + [4]
b += [5]`;

function Scene() {
  const c = useLessonClock();
  const v1 = c.pick({ 0: '[1, 2]', 3: '[1, 2, 3]', 7: '[1, 2, 3, 5]' });
  const objs: MemObject[] = [{ id: 'l1', x: 760, y: 300, type: 'list', value: v1, w: 260, tone: c.during(3, 3) || c.at(7) ? 'accent' : undefined }];
  if (c.at(5)) objs.push({ id: 'l2', x: 760, y: 520, type: 'list', value: '[1, 2, 3, 4]', w: 260, tone: c.during(5, 6) ? 'info' : undefined });
  const aRef = c.at(5) ? 'l2' : 'l1';
  return (
    <>
      <SceneTitle sub="variables are labels, not boxes">Names are references</SceneTitle>
      <CodeBlock x={60} y={140} w={340} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [1], 2: [2], 3: [3], 4: [4], 7: [5] })} focus={c.at(0)} />
      <Memory
        top={420}
        frameW={280}
        heapLabel={false}
        frames={[{ id: 'g', name: 'globals', vars: [{ name: 'a', ref: aRef, tone: c.during(5, 6) ? 'info' : undefined }, ...(c.at(2) ? [{ name: 'b', ref: 'l1', tone: 'accent' as const }] : [])] }]}
        objects={objs}
      />
      <Label x={760} y={200} size="sm" mono tone="muted" show={c.during(2, 4)}>
        a is b  →  True
      </Label>
      <Label x={760} y={640} size="sm" mono tone="muted" show={c.during(6, 6)}>
        a is b  →  False
      </Label>
      <Label x={500} y={710} size="sm" tone="muted" show={c.at(7)} wrap={860}>
        list += is in-place (__iadd__ → extend); list + list builds a new list.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Names are references',
  steps: [
    { caption: '`a = [1, 2]`. Python builds a list **object** on the heap, then binds the **name** `a` to it. The name is a label; the object lives elsewhere.' },
    { caption: 'Every Python variable works this way. A name never “contains” a value — it **refers** to an object. Assignment never copies.' },
    { caption: '`b = a` binds a second name to the **same** object. No new list. `a is b` is `True`: one object, two names.' },
    { caption: '`b.append(3)` mutates that one object. Reading through either name shows `[1, 2, 3]`. This aliasing is behind countless “why did my list change?” bugs.' },
    { caption: 'Now `a = a + [4]`. The `+` operator builds a **brand-new list**…' },
    { caption: '…and assignment **rebinds** `a` to the new object. `b` still points at the old one. Rebinding a name never affects other names.' },
    { caption: 'So now `a is b` is `False`, and the two lists evolve independently.' },
    {
      caption: '`b += [5]` looks like `b = b + [5]`, but for lists `+=` calls `__iadd__`, which **extends in place** and rebinds `b` to the same object.',
      checkpoint: {
        prompt: '`x = [1]; y = x; y += [2]`. What is `x`?',
        options: ['`[1]` — += made a new list', '`[1, 2]` — list += mutates in place', 'It raises TypeError'],
        answer: 1,
        explanation: 'For mutable types `+=` uses `__iadd__` (in place). For immutable ones like tuples or ints it falls back to `+` and rebinds.',
      },
    },
  ],
  Scene,
});
