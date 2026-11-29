'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `import asyncio

async def greet(name):
    print('hi', name)
    await asyncio.sleep(1)    # wait 1 s without blocking
    print('bye', name)

c = greet('a')        # prints nothing!
asyncio.run(c)        # now it runs: hi a … bye a`;

function Scene() {
  const c = useLessonClock();
  const state = c.pick({ 0: '', 1: 'not started', 4: 'finished' });
  return (
    <>
      <SceneTitle sub="async def makes a function you can pause">Coroutines</SceneTitle>
      <CodeBlock x={60} y={140} w={620} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [3], 1: [8], 2: [8], 4: [9], 5: [5] })} focus />
      <Box x={830} y={300} w={240} h={110} label="coroutine object" sub={state} labelSize="sm" tone={c.at(4) ? 'success' : 'info'} fill="soft" show={c.at(1)} />
      <Label x={830} y={450} size="xs" tone="warning" show={c.during(2, 2)} wrap={260}>
        never awaited → Python warns: “coroutine was never awaited”
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Coroutines',
  steps: [
    { caption: '`async def` defines a **coroutine function**: a function that can pause in the middle, at each `await`, and continue later.' },
    { caption: 'Calling it, `c = greet(\'a\')`, does **not** run it. Nothing prints. You get a **coroutine object**: a paused call that hasn’t started yet. It is like a generator, which also does nothing until someone drives it.' },
    { caption: 'If you never run it, Python warns “coroutine … was never awaited”. That warning almost always means you forgot an `await`.' },
    {
      caption: 'So what actually runs it?',
      checkpoint: {
        prompt: 'Which of these runs the body of `greet`?',
        options: ['Just calling `greet(\'a\')`', '`asyncio.run(greet(\'a\'))` from normal code, or `await greet(\'a\')` inside another async function', 'Printing the coroutine object'],
        answer: 1,
        explanation: '`asyncio.run` starts the event loop and runs a coroutine from ordinary code. Inside an async function, `await` runs another coroutine and waits for its result.',
      },
    },
    { caption: '`asyncio.run(c)` starts the **event loop**, the engine that runs coroutines, and runs `c` to the end. Inside an async function you would write `await greet(\'a\')` instead.' },
    { caption: '`await asyncio.sleep(1)` is the interesting line. It means: “I am waiting for one second; **others may run meanwhile**.” The next chapters show who those others are and how they get their turn.' },
  ],
  Scene,
});
