'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LAMBDA = `fns = [lambda: i for i in range(3)]
print([f() for f in fns])`;

const DEF = `fns = []
for i in range(3):
    def f():
        return i
    fns.append(f)
print([f() for f in fns])`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="the lambda-in-a-loop question">Three functions, one answer</SceneTitle>
      <CodeBlock x={60} y={150} w={700} size="sm" code={LAMBDA} highlight={c.pick({ 0: [1], 1: [2], 3: [] })} focus={c.during(0, 2)} />
      <Label x={820} y={280} size="lg" mono tone="danger" show={c.at(2)}>
        [2, 2, 2]
      </Label>
      <Label x={820} y={330} size="sm" tone="muted" show={c.at(2)}>
        not [0, 1, 2]
      </Label>
      <CodeBlock x={60} y={360} w={560} size="xs" lineH={36} code={DEF} show={c.at(3)} highlight={c.at(4) ? [3, 4] : []} />
      <Label x={820} y={520} size="lg" mono tone="danger" show={c.at(3)}>
        [2, 2, 2]
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" show={c.at(5)} wrap={860}>
        The question is not about lambda. It is about when a function looks up a variable.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three functions, one answer',
  steps: [
    { caption: 'A comprehension builds three small functions. Each returns `i`, and we create them while `i` is 0, then 1, then 2.' },
    {
      caption: 'Then we call all three.',
      checkpoint: {
        prompt: '`fns = [lambda: i for i in range(3)]`. What does `[f() for f in fns]` give?',
        options: ['`[0, 1, 2]`', '`[2, 2, 2]`', '`NameError: i`'],
        answer: 1,
        explanation: 'All three functions read the same variable `i` when they are called, and by then the loop has finished with `i == 2`.',
      },
    },
    { caption: '`[2, 2, 2]`. Each function remembers **where** `i` lives, not what `i` was when the function was created.' },
    { caption: 'Is this a quirk of `lambda`? Rewrite it with a normal `def` inside a `for` loop…' },
    { caption: '…and the result is the same, `[2, 2, 2]`. `lambda` is just a `def` without a name. Both create a function object whose body says “look up `i`”.' },
    {
      caption: 'So the real question is: **when** does a function look up a variable from an enclosing scope? At call time. This behaviour is called **late binding**, and the next chapter shows exactly where that variable lives.',
      duration: 9000,
    },
  ],
  Scene,
});
