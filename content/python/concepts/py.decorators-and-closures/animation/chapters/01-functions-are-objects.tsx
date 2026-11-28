'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="def creates an object and binds a name">Functions are objects</SceneTitle>
      <CodeBlock x={560} y={140} w={400} size="xs" lineH={34} code={`def shout(s):\n    return s.upper() + "!"\n\nyell = shout\nfns = [shout, len]\n\ndef apply(f, x):\n    return f(x)\napply(shout, "hi")   # 'HI!'`} highlight={c.pick({ 0: [1, 2], 1: [4], 2: [5], 3: [7, 8, 9] })} focus />
      <Memory
        top={210}
        frameW={250}
        heapLabel={false}
        frames={[{ id: 'g', name: 'globals', vars: [{ name: 'shout', ref: 'f' }, ...(c.at(1) ? [{ name: 'yell', ref: 'f', tone: 'accent' as const }] : []), ...(c.at(2) ? [{ name: 'fns', ref: 'l' }] : [])] }]}
        objects={[
          { id: 'f', x: 420, y: 520, type: 'function', value: 'shout', w: 200, refcount: 1 + (c.at(1) ? 1 : 0) + (c.at(2) ? 1 : 0) },
          ...(c.at(2) ? [{ id: 'l', x: 420, y: 680, type: 'list', value: '[•, len]', w: 200, refs: [{ to: 'f' }] }] : []),
        ]}
      />
      <Label x={570} y={580} anchor="start" size="xs" mono tone="muted" show={c.at(4)}>
        {'shout.__name__   → "shout"\nshout.__code__   → <code object>\nshout.__defaults__ → None'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Functions are objects',
  steps: [
    { caption: 'Executing `def shout(s): …` builds a **function object** and binds the name `shout` to it — exactly like `x = …` binds a name to a list.' },
    { caption: 'So you can bind another name to it: `yell = shout`. Same object, two names. `yell("hi")` calls it.' },
    { caption: 'Store it in a list or dict — a list of strategies, a dispatch table mapping commands to handlers.' },
    {
      caption: 'Pass it as an argument: `apply(shout, "hi")` calls whatever function it was given. `sorted(key=…)`, `map`, callbacks — all rely on this.',
      checkpoint: {
        prompt: '`fns = [shout, len]`. What is `fns[0]("ok")`?',
        options: ['`"OK!"`', 'An error — lists cannot hold functions', '`"shout"`'],
        answer: 0,
        explanation: '`fns[0]` is the same function object `shout` refers to; calling it works as usual.',
      },
    },
    { caption: 'A function object carries attributes: `__name__`, `__code__` (the compiled body), `__defaults__`, `__doc__`… Remember these — decorators will need to preserve them.' },
    { caption: 'And a function can **return** another function. Combine that with nested `def`s and you get closures — the engine of every decorator.' },
  ],
  Scene,
});
