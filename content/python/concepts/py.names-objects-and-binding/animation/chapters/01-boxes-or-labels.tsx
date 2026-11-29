'use client';
import { Box, CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = []
b = a
a.append(1)
print(b)   # ?`;

function Scene() {
  const c = useLessonClock();
  const boxes = c.during(1, 2);
  const labels = c.at(3);
  const val = c.at(4) ? '[1]' : '[]';
  return (
    <>
      <SceneTitle sub="the mental model everything else depends on">Boxes or labels?</SceneTitle>
      <CodeBlock x={60} y={140} w={420} code={CODE} highlight={c.pick({ 0: [], 1: [1, 2, 3], 2: [4], 3: [1, 2], 4: [3], 5: [4] })} focus={c.at(1)} />
      {boxes && (
        <>
          <Label x={760} y={170} size="xs" tone="faint">
            THE “BOX” MODEL (WRONG)
          </Label>
          <Box x={660} y={300} w={180} h={110} tag="a" label="[1]" mono tone={c.at(2) ? 'danger' : 'muted'} dashed />
          <Box x={860} y={300} w={180} h={110} tag="b" label="[]" mono tone={c.at(2) ? 'danger' : 'muted'} dashed delay={0.1} />
          <Label x={760} y={430} size="sm" tone="muted" wrap={380}>
            each variable holds its own copy, so b stays []
          </Label>
          <Label x={760} y={520} size="lg" mono tone="danger" show={c.at(2)}>
            prints [1]  ✗
          </Label>
        </>
      )}
      {labels && (
        <>
          <Memory
            top={460}
            frameW={260}
            frames={[{ id: 'g', name: 'module globals', vars: [{ name: 'a', ref: 'l', tone: c.during(4, 4) ? 'accent' : undefined }, { name: 'b', ref: 'l', tone: c.during(5, 5) ? 'accent' : undefined }] }]}
            objects={[{ id: 'l', x: 760, y: 560, type: 'list', value: val, w: 240, tone: c.during(4, 5) ? 'accent' : undefined }]}
          />
          <Label x={760} y={250} size="sm" mono tone="muted" show={c.at(5)}>
            a is b         → True
          </Label>
          <Label x={760} y={295} size="sm" mono tone="muted" show={c.at(5)}>
            id(a) == id(b) → True
          </Label>
          <Label x={760} y={380} size="md" weight={620} tone="success" show={c.at(6)} wrap={420}>
            one object, two names
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Boxes or labels?',
  steps: [
    { caption: 'Four lines. We create an empty list, assign it to `b`, append to `a`, then print `b`. Before reading on, decide what you expect to see.' },
    { caption: 'Many people picture variables as **boxes**: `a` is a box holding a list, and `b = a` copies the contents into a second box. In that model `b` is still `[]`.' },
    {
      caption: 'But Python prints `[1]`. The box model just made a wrong prediction, so it is the wrong model.',
      checkpoint: {
        prompt: 'What does `print(b)` show?',
        options: ['`[]`, because `b` got its own copy', '`[1]`, because `a` and `b` are the same list', '`NameError`'],
        answer: 1,
        explanation: '`b = a` copies nothing. Both names refer to one list, so appending through `a` is visible through `b`.',
      },
    },
    { caption: 'The correct model: a variable is a **name** (a label) that refers to an **object** stored elsewhere, on the heap. `a = []` makes one list object and binds the name `a` to it. `b = a` binds a second name to that **same** object.' },
    { caption: '`a.append(1)` follows the arrow from `a` and changes the object it reaches. There is only one list, so its value is now `[1]`.' },
    { caption: '`print(b)` follows the arrow from `b`, reaches the same object and prints `[1]`. `a is b` is `True`, and `id(a) == id(b)`: one identity, two names.', duration: 8000 },
    { caption: 'Remember this picture: **names on the left, objects on the right, arrows between them**. Assignment draws an arrow. It never copies an object. Every other lesson on mutability, argument passing and copying builds on it.', duration: 9000 },
  ],
  Scene,
});
