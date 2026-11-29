'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `i = 'outer'
squares = [i * i for i in range(4)]
print(i)       # ?

for i in range(4):
    pass
print(i)       # ?`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="which blocks get their own variables">Loops vs comprehensions</SceneTitle>
      <CodeBlock x={60} y={140} w={640} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [2], 1: [3], 2: [3], 3: [5, 6, 7], 4: [], 5: [] })} focus={c.during(0, 3)} />
      <Label x={820} y={250} size="lg" mono tone="success" show={c.at(2)}>
        'outer'
      </Label>
      <Label x={820} y={390} size="lg" mono tone="warning" show={c.at(3)}>
        3
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        if, for, while and with blocks do not create a new scope. Functions and comprehensions do.
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" show={c.at(5)} wrap={860}>
        One loop variable shared by everything created in the loop: see the late-binding lesson.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Loops vs comprehensions',
  steps: [
    { caption: 'A **comprehension**, `[i * i for i in range(4)]`, builds a list in one line. It uses a variable called `i`, the same name as the module’s `i`.' },
    {
      caption: 'After it finishes, what is the module’s `i`?',
      checkpoint: {
        prompt: 'After the comprehension, what does `print(i)` show?',
        options: ['`\'outer\'`', '`3`', 'It raises NameError'],
        answer: 0,
        explanation: 'A comprehension has its own scope, so its `i` is private and the module’s `i` is untouched.',
      },
    },
    { caption: '`\'outer\'`. A comprehension gets its **own scope**, like a tiny function, so its `i` is private.' },
    { caption: 'A `for` loop is different: it is **not** a scope. Its `i` is the module’s `i`, rebound on each pass, and it keeps the last value, `3`.' },
    { caption: 'The same is true for `if`, `while` and `with`: a variable created inside them is still there afterwards. Only functions, classes and comprehensions create new scopes.' },
    { caption: 'This matters when you create functions inside a loop: they all share the loop’s single variable. The late-binding lesson shows the bug this causes.' },
  ],
  Scene,
});
