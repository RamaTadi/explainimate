'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = int('256');  b = int('256')
a is b      # True   ?!
x = int('1000'); y = int('1000')
x is y      # False
x == y      # True`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="why is sometimes “works” on numbers">The trap: small numbers</SceneTitle>
      <CodeBlock x={60} y={140} w={760} size="sm" code={CODE} highlight={c.pick({ 0: [1, 2], 2: [3, 4], 3: [5], 5: [] })} highlightTone={c.during(2, 2) ? 'danger' : 'accent'} focus={c.during(0, 4)} />
      <Label x={500} y={440} size="sm" tone="muted" show={c.at(1)} wrap={860}>
        Python keeps one shared copy of each small integer, so every 256 is the same object.
      </Label>
      <Label x={500} y={520} size="md" tone="danger" show={c.at(4)} wrap={860}>
        Never use is to compare numbers or strings.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The trap: small numbers',
  steps: [
    { caption: 'Here is why people get confused. Build two separate 256s, and `a is b` is `True`, as if they were the same object.' },
    { caption: 'They are. To save memory, Python keeps **one shared copy** of each small integer and hands it out every time. So all 256s are one object.' },
    {
      caption: 'Now do the same with 1000.',
      checkpoint: {
        prompt: '`x = int(\'1000\'); y = int(\'1000\')`. What is `x is y`?',
        options: ['`True`, like 256', '`False`: bigger numbers are separate objects', 'It raises an error'],
        answer: 1,
        explanation: 'Only small integers are shared. 1000 is built as a new object each time, so `is` says False even though the values are equal.',
      },
    },
    { caption: '`False`. Larger numbers are built fresh each time, so they are two different objects, even though `x == y` is `True`.' },
    { caption: 'Python reuses some strings in the same way. Which objects get shared is an internal detail that you must never rely on. That is why `is` on numbers and strings is a bug, even when it happens to work.' },
    { caption: 'In fact Python warns you: writing `x is 1000` with a literal produces a `SyntaxWarning`, because it is almost always a mistake.' },
  ],
  Scene,
});
