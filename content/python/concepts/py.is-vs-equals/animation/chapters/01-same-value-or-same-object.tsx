'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { MemFrame, MemObject, Tone } from '@/lesson';

const CODE = `a = [1, 2, 3]
b = [1, 2, 3]
c = a
a == b
a is b
a is c`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const both: Tone | undefined = s === 1 ? 'success' : s === 3 ? 'danger' : undefined;
  const vars: MemFrame['vars'] = [
    { name: 'a', ref: 'l1', tone: s === 4 ? 'accent' : undefined },
    { name: 'b', ref: 'l2' },
    ...(s >= 4 ? [{ name: 'c', ref: 'l1', tone: s === 4 ? ('accent' as const) : undefined }] : []),
  ];
  const objects: MemObject[] = [
    { id: 'l1', x: 780, y: 270, type: 'list · id #1', value: '[1, 2, 3]', w: 280, tone: both ?? (s === 4 ? 'accent' : undefined) },
    { id: 'l2', x: 780, y: 450, type: 'list · id #2', value: '[1, 2, 3]', w: 280, tone: both },
  ];
  return (
    <>
      <SceneTitle sub="same value, or the very same object?">is vs ==</SceneTitle>
      <CodeBlock
        x={30}
        y={140}
        w={330}
        lineNumbers={false}
        code={CODE}
        highlight={c.pick({ 0: [1, 2], 1: [4], 2: [5], 4: [3, 6], 5: [] })}
        highlightTone={s === 3 ? 'danger' : s === 1 ? 'success' : 'accent'}
        focus
        show={s <= 4}
      />
      <Memory top={510} frameX={60} frameW={240} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} heapLabel={false} show={s <= 4} />

      <Label x={780} y={180} size="xs" tone="faint" show={s === 0}>
        each [1, 2, 3] is a new object
      </Label>
      <Label x={780} y={360} size="md" mono weight={650} tone="success" show={s === 1}>
        {'a == b  →  True'}
      </Label>
      <Label x={780} y={570} size="sm" tone="success" wrap={400} show={s === 1}>
        == compares the contents, item by item
      </Label>
      <Label x={780} y={360} size="md" mono weight={650} tone="accent" show={s === 2}>
        {'a is b  →  ?'}
      </Label>
      <Label x={780} y={360} size="md" mono weight={650} tone="danger" show={s === 3}>
        {'a is b  →  False'}
      </Label>
      <Label x={780} y={560} size="sm" tone="danger" wrap={420} show={s === 3}>
        is asks: same object? id #1 is not id #2
      </Label>
      <Label x={780} y={150} size="md" mono weight={650} tone="accent" show={s === 4}>
        {'a is c  →  True'}
      </Label>
      <Label x={780} y={560} size="sm" tone="muted" wrap={420} show={s === 4}>
        {'a is c means id(a) == id(c)'}
      </Label>

      <Label x={500} y={230} size="lg" mono weight={650} tone="success" show={s >= 5}>
        {'==   same value?'}
      </Label>
      <Label x={500} y={290} size="sm" tone="muted" show={s >= 5}>
        numbers, strings, lists: almost every comparison
      </Label>
      <Label x={500} y={400} size="lg" mono weight={650} tone="accent" show={s >= 5}>
        {'is   same object?'}
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" show={s >= 5}>
        only for None, True, False
      </Label>
      <Label x={500} y={560} size="md" mono tone="success" show={s >= 5}>
        {'if x is None:'}
      </Label>
      <Label x={500} y={650} size="sm" tone="warning" wrap={880} show={s >= 6}>
        never compare numbers or strings with is: Python sometimes reuses equal small values, so the answer is unreliable
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same value or same object?',
  steps: [
    { caption: '`a = [1, 2, 3]` and `b = [1, 2, 3]` each build a **new** list object. Each object has its own identity, shown here as an id tag (the numbers are made up).' },
    { caption: '`a == b` asks "same **value**?". It compares the contents item by item: 1 and 1, 2 and 2, 3 and 3. The answer is `True`.' },
    {
      caption: 'Now `a is b`. The contents are equal, but `is` asks a different question.',
      checkpoint: {
        prompt: 'What does a is b give?',
        options: ['True, the contents are equal', 'False, they are two different objects', 'An error'],
        answer: 1,
        explanation: 'is checks identity: whether both names point at one object. a and b point at two separate lists, so it is False.',
      },
    },
    { caption: '`a is b` is `False`. `is` asks "the very same **object**?", and these are two objects with different ids. Equal is not the same as identical.', duration: 8000 },
    { caption: '`c = a` attaches a second name to the first list, so `a is c` is `True`. `id(x)` gives an object\'s identity tag, and `a is c` means exactly `id(a) == id(c)`.', duration: 8500 },
    { caption: 'The rule: use `==` to compare values, which is almost always what you want. Use `is` only for `None`, `True` and `False`: there is just one `None` object, so `if x is None:` is precise.', duration: 9000 },
    { caption: 'One trap: Python sometimes reuses equal small numbers and short strings, so `is` on them can look like it works. It is an internal detail; never rely on it.' },
  ],
  Scene,
});
