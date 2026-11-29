'use client';
import { Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def countdown(n):
    print("start")
    while n > 0:
        yield n
        n -= 1
    print("done")

g = countdown(3)
next(g)   # prints "start", returns 3
next(g)   # returns 2`;

function Scene() {
  const c = useLessonClock();
  const cursor = c.pick({ 0: 0, 1: 8, 2: 9, 3: 2, 4: 4, 6: 10, 7: 5, 8: 4 });
  const state = c.pick({ 0: '', 1: 'not started', 3: 'running', 4: 'paused', 7: 'running', 8: 'paused' });
  const n = c.pick({ 0: '–', 1: '3', 7: '2' });
  const out = c.pick({ 0: '', 3: 'start', 4: 'start\n→ 3', 8: 'start\n→ 3\n→ 2' });
  return (
    <>
      <SceneTitle sub="yield turns a function into a generator factory">A function that pauses</SceneTitle>
      <CodeBlock x={50} y={140} w={560} size="xs" lineH={36} code={CODE} highlight={cursor ? [cursor] : []} cursor={cursor || undefined} focus={c.at(1)} />
      <Box x={800} y={230} w={320} h={150} tone={state === 'paused' ? 'info' : state === 'running' ? 'accent' : 'ink'} fill={state ? 'soft' : 'surface'} tag="generator object g" show={c.at(1)}>
        <Label x={0} y={-36} size="sm" mono tone="muted">
          {state}
        </Label>
        <Label x={0} y={8} size="sm" mono>
          {`frame: n = ${n}`}
        </Label>
        <Label x={0} y={46} size="xs" mono tone="faint">
          {`paused at line ${state === 'paused' ? 4 : '–'}`}
        </Label>
      </Box>
      <Box x={800} y={500} w={320} h={150} tone="faint" tag="output" show={c.at(1)} />
      <Label x={660} y={500} anchor="start" size="sm" mono show={!!out}>
        {out}
      </Label>
      <Label x={330} y={codeLineY(140, 8, 36) + 0} anchor="start" size="xs" tone="accent" show={c.during(1, 2)}>
        ← body has NOT run
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A function that pauses',
  steps: [
    { caption: 'Put `yield` anywhere in a function body and it becomes a **generator function**. Calling it no longer runs the body.' },
    {
      caption: '`g = countdown(3)` creates a **generator object** holding its own frame (its own set of local variables) with `n = 3`. It is **not started**. Not a single line of the body has run — `"start"` is not printed.',
      checkpoint: {
        prompt: 'Line 8 runs `g = countdown(3)`. What is printed?',
        options: ['`start`', 'Nothing yet', '`start` and `3`'],
        answer: 1,
        explanation: 'Calling a generator function only builds the generator object. The body starts on the first `next()`.',
      },
    },
    { caption: 'A generator is an **iterator**, so we drive it with `next(g)`.' },
    { caption: 'Now the body runs from the top, in the generator’s own frame. `print("start")` executes.' },
    { caption: 'It reaches `yield n`. The value 3 is handed back to the caller of `next()`, and the generator **pauses**. Its frame is kept, not destroyed.' },
    { caption: 'Everything is kept: the local `n` and the exact line where it stopped. It is a function frozen halfway through.' },
    { caption: 'Second `next(g)`. Execution **resumes right after the `yield`**, not from the top.' },
    { caption: '`n -= 1` makes n 2, the loop checks `n > 0`…' },
    { caption: '…and yields 2. Suspended again. Each `next()` runs exactly one slice of the body — from one `yield` to the next.' },
  ],
  Scene,
});
