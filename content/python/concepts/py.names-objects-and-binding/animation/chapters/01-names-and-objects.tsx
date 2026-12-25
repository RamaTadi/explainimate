'use client';
import { Label, Memory, SceneTitle, CodeBlock, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = [1, 2]
b = a
a.append(3)
print(b)
a = [9]
print(b)`;

function Scene() {
  const c = useLessonClock();
  const old = c.at(3) ? '[1, 2, 3]' : '[1, 2]';
  const vars = [
    { name: 'a', ref: c.at(6) ? 'l2' : 'l1', tone: c.during(1, 1) || c.during(6, 6) ? ('accent' as const) : undefined },
    ...(c.at(2) ? [{ name: 'b', ref: 'l1', tone: c.during(2, 2) ? ('accent' as const) : undefined }] : []),
  ];
  const objects = [
    { id: 'l1', x: 760, y: 560, type: 'list', value: old, w: 260, tone: c.during(3, 5) ? ('accent' as const) : undefined },
    ...(c.at(6) ? [{ id: 'l2', x: 760, y: 680, type: 'list', value: '[9]', w: 260, tone: 'accent' as const }] : []),
  ];
  return (
    <>
      <SceneTitle sub="names on the left, objects on the right">Names and objects</SceneTitle>
      <CodeBlock x={60} y={130} w={420} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [4], 5: [4], 6: [5], 7: [6] })} focus={c.at(1)} />
      <Memory top={470} frameW={260} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} show={c.at(1)} />
      <Label x={760} y={190} size="sm" mono tone="muted" show={c.during(4, 4)}>
        a is b  →  True
      </Label>
      <Label x={760} y={190} size="sm" mono tone="muted" show={c.at(7)}>
        a is b  →  False
      </Label>
      <Label x={760} y={250} size="md" weight={620} tone="success" wrap={420} show={c.during(2, 2)}>
        one object, two names
      </Label>
      <Label x={760} y={250} size="md" weight={620} tone="info" wrap={420} show={c.at(6) && !c.at(7)}>
        rebinding moves only a
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Names, objects and assignment',
  steps: [
    { caption: 'Many people picture a variable as a **box** that holds a value. Python works differently: a variable is a **name** that points to an **object** stored elsewhere in memory.' },
    { caption: '`a = [1, 2]` creates a list **object** on the right, and attaches the **name** `a` to it with an arrow.' },
    { caption: '`b = a` does not copy the list. It attaches a second name to the **same** object: one object, two names.' },
    {
      caption: '`a.append(3)` follows the arrow from `a` and changes the object it reaches. This is called **mutating** the object.',
      checkpoint: {
        prompt: 'Next line is `print(b)`. What does it show?',
        options: ['`[1, 2]`, because `b` kept its own copy', '`[1, 2, 3]`, because `b` is the same list', 'An error'],
        answer: 1,
        explanation: '`b = a` copied nothing. Both names reach one list, so the append made through `a` is visible through `b`.',
      },
    },
    { caption: '`print(b)` follows `b` to the same object and shows `[1, 2, 3]`. The check `a is b` asks "same object?" and answers `True`.', duration: 7000 },
    { caption: 'Now `a = [9]`. The right side builds a brand-new list object, and then the name `a` is moved onto it. This is **rebinding**.' },
    { caption: 'Only the name `a` moved. `b` still points at the old list, so the old object did not change at all.' },
    { caption: '`print(b)` shows `[1, 2, 3]` again, and `a is b` is now `False`: two names, two different objects.', duration: 7000 },
    { caption: 'Remember: **mutating** changes an object, so every name on it sees the change. **Rebinding** moves one name and changes no object. Assignment never copies.', duration: 8000 },
  ],
  Scene,
});
