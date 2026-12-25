'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { MemFrame, MemObject } from '@/lesson';

const CODE = `nums = [1, 2]
nums.append(3)
nums = [1, 2, 3]
x = 10
x = x + 1`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lists = s <= 3;
  const vars: MemFrame['vars'] = lists
    ? [{ name: 'nums', ref: s >= 3 ? 'l2' : 'l1', tone: s === 0 || s === 3 ? 'accent' : undefined }]
    : [{ name: 'x', ref: s >= 5 ? 'i2' : 'i1', tone: 'accent' }];
  const objects: MemObject[] = lists
    ? [
        { id: 'l1', x: 760, y: 270, type: 'list · id 4401', value: s >= 1 ? '[1, 2, 3]' : '[1, 2]', w: 280, tone: s === 1 ? 'accent' : undefined, freed: s >= 3 },
        ...(s >= 3 ? [{ id: 'l2', x: 760, y: 450, type: 'list · id 4417', value: '[1, 2, 3]', w: 280, tone: 'accent' as const }] : []),
      ]
    : [
        { id: 'i1', x: 760, y: 270, type: 'int · id 5120', value: '10', w: 280 },
        ...(s >= 5 ? [{ id: 'i2', x: 760, y: 450, type: 'int · id 5152', value: '11', w: 280, tone: 'accent' as const }] : []),
      ];
  return (
    <>
      <SceneTitle sub="an object's identity never changes; names can move">id() and identity</SceneTitle>
      <CodeBlock
        x={30}
        y={140}
        w={380}
        lineNumbers={false}
        code={CODE}
        highlight={c.pick({ 0: [1], 1: [2], 2: [3], 4: [4], 5: [5], 6: [] })}
        focus
        show={s <= 5}
      />
      <Memory top={450} frameX={60} frameW={240} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} heapLabel={false} show={s <= 5} />
      <Label x={760} y={185} size="xs" tone="faint" show={s <= 5}>
        id numbers here are made up
      </Label>

      <Label x={760} y={360} size="md" mono weight={650} tone="accent" show={s === 0}>
        {'id(nums)  →  4401'}
      </Label>
      <Label x={760} y={360} size="md" mono weight={650} tone="success" show={s === 1}>
        {'id(nums)  →  4401'}
      </Label>
      <Label x={760} y={420} size="sm" tone="success" wrap={420} show={s === 1}>
        the object changed, its tag did not
      </Label>
      <Label x={760} y={450} size="md" mono weight={650} tone="accent" show={s === 2}>
        {'id(nums)  →  ?'}
      </Label>
      <Label x={760} y={560} size="md" mono weight={650} tone="accent" show={s === 3}>
        {'id(nums)  →  4417'}
      </Label>
      <Label x={760} y={620} size="sm" tone="muted" wrap={420} show={s === 3}>
        new object, new tag; the old list is unreachable and freed
      </Label>
      <Label x={760} y={360} size="sm" tone="muted" wrap={420} show={s === 4}>
        a number can never change in place
      </Label>
      <Label x={760} y={560} size="sm" tone="accent" wrap={420} show={s === 5}>
        x + 1 builds a new int, and x moves to it
      </Label>

      <Label x={500} y={240} size="lg" mono weight={650} tone="accent" show={s >= 6}>
        {'id(a) == id(b)   ⇔   a is b'}
      </Label>
      <Label x={500} y={310} size="sm" tone="muted" show={s >= 6}>
        for two objects alive at the same time
      </Label>
      <Label x={500} y={420} size="md" weight={620} tone="success" wrap={860} show={s >= 6}>
        mutate → same object, same id
      </Label>
      <Label x={500} y={480} size="md" weight={620} tone="info" wrap={860} show={s >= 6}>
        rebind → different object, different id
      </Label>
      <Label x={500} y={600} size="sm" tone="warning" wrap={860} show={s >= 6}>
        a freed object's number can be reused: use id() to debug sharing, not to remember objects
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The tag stays with the object',
  steps: [
    { caption: '`nums = [1, 2]` creates a list object. Every object gets an **identity** when it is created, shown here as a tag. `id(nums)` reads the tag of the object `nums` points at.' },
    { caption: '`nums.append(3)` changes the object itself. It is still the **same object**, so the tag and `id(nums)` stay the same.' },
    {
      caption: 'Now `nums = [1, 2, 3]`. The new list has the same contents as before.',
      checkpoint: {
        prompt: 'After nums = [1, 2, 3], is id(nums) still 4401?',
        options: ['Yes, the contents are the same', 'No, the name now points at a new object', 'It raises an error'],
        answer: 1,
        explanation: 'The right side builds a brand-new list with its own identity, and the name nums is moved onto it. Equal contents do not matter.',
      },
    },
    { caption: 'The right side builds a **new** object with its own tag, and the label `nums` moves onto it: **rebinding**. Nothing points at the old list any more, so Python frees it.', duration: 8500 },
    { caption: 'Numbers work the same way, with a twist: an int can never be changed in place. `x = 10` points `x` at an int object.' },
    { caption: '`x = x + 1` builds a new int, 11, and moves `x` onto it. Different object, different id. The tag belongs to the object, never to the name.' },
    { caption: 'For two objects alive at the same time, equal ids mean the same object, exactly what `a is b` checks. A freed object\'s number may be reused, so use `id()` to debug sharing, not to remember objects.', duration: 9500 },
  ],
  Scene,
});
