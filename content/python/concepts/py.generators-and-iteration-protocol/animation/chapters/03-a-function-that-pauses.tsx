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
  const state = c.pick({ 0: '', 1: 'GEN_CREATED', 3: 'GEN_RUNNING', 4: 'GEN_SUSPENDED', 7: 'GEN_RUNNING', 8: 'GEN_SUSPENDED' });
  const n = c.pick({ 0: '–', 1: '3', 7: '2' });
  const out = c.pick({ 0: '', 3: 'start', 4: 'start\n→ 3', 8: 'start\n→ 3\n→ 2' });
  return (
    <>
      <SceneTitle sub="yield turns a function into a generator factory">A function that pauses</SceneTitle>
      <CodeBlock x={50} y={140} w={560} size="xs" lineH={36} code={CODE} highlight={cursor ? [cursor] : []} cursor={cursor || undefined} focus={c.at(1)} />
      <Box x={800} y={230} w={320} h={150} tone={state === 'GEN_SUSPENDED' ? 'info' : state === 'GEN_RUNNING' ? 'accent' : 'ink'} fill={state ? 'soft' : 'surface'} tag="generator object g" show={c.at(1)}>
        <Label x={0} y={-36} size="sm" mono tone="muted">
          {state}
        </Label>
        <Label x={0} y={8} size="sm" mono>
          {`frame: n = ${n}`}
        </Label>
        <Label x={0} y={46} size="xs" mono tone="faint">
          {`paused at line ${state === 'GEN_SUSPENDED' ? 4 : '–'}`}
        </Label>
      </Box>
      <Box x={800} y={500} w={320} h={150} tone="faint" tag="stdout / returned" show={c.at(1)} />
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
      caption: '`g = countdown(3)` creates a **generator object** holding a new frame with `n = 3`, state `GEN_CREATED`. Not a single line of the body has run — `"start"` is not printed.',
      checkpoint: {
        prompt: 'Line 8 runs `g = countdown(3)`. What is printed?',
        options: ['`start`', 'Nothing yet', '`start` and `3`'],
        answer: 1,
        explanation: 'Calling a generator function only builds the generator object. The body starts on the first `next()`.',
      },
    },
    { caption: 'A generator is an **iterator**: it has `__next__`. So we drive it with `next(g)`.' },
    { caption: 'Now the body runs from the top, in the generator’s own frame. `print("start")` executes.' },
    { caption: 'It reaches `yield n`. The value 3 is handed back to the caller of `next()`, and the frame is **suspended** — not destroyed. State: `GEN_SUSPENDED`.' },
    { caption: 'Everything is kept: the local `n`, the instruction pointer (paused at line 4), even an in-progress `try` block. It is a function frozen mid-execution.', notes: 'In CPython 3.11+ the generator owns its frame data inline (an _PyInterpreterFrame embedded in the generator object), so suspending costs no allocation.' },
    { caption: 'Second `next(g)`. Execution **resumes right after the `yield`**, not from the top.' },
    { caption: '`n -= 1` makes n 2, the loop checks `n > 0`…' },
    { caption: '…and yields 2. Suspended again. Each `next()` runs exactly one slice of the body — from one `yield` to the next.' },
  ],
  Scene,
});
