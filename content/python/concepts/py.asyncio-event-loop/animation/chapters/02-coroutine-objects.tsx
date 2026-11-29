'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const GREET = `async def greet(name):
    print("start", name)
    await asyncio.sleep(1)
    return name.upper()

c = greet("a")      # prints nothing
print(c)`;

const JOB = `@types.coroutine
def pause():
    yield "paused"   # hand control up

async def job():
    print("step 1")
    await pause()
    print("step 2")
    return 42

c = job()
c.send(None)    # → 'paused'
c.send(None)    # → StopIteration(42)`;

function Scene() {
  const c = useLessonClock();
  const byHand = c.at(5);
  const state = c.pick<string>({ 0: '', 1: 'CORO_CREATED', 3: 'never started', 5: 'CORO_CREATED', 6: 'CORO_SUSPENDED', 7: 'CORO_CLOSED' });
  const where = c.pick<string>({ 0: '', 1: 'frame parked before line 2', 3: 'body never ran', 5: 'frame parked before line 6', 6: 'frame parked at line 7 (await)', 7: 'frame finished' });
  const out = byHand ? c.pick<string[]>({ 5: [], 6: ['step 1'], 7: ['step 1', 'step 2'] }) : c.pick<string[]>({ 0: [], 2: ['<coroutine object greet at 0x…>'], 3: [] });
  const returned = c.pick<string>({ 0: '', 6: "send() returned 'paused'", 7: 'send() raised StopIteration(42)' });
  const objTone = c.during(3, 4) ? 'danger' : c.at(7) ? 'muted' : 'accent';
  return (
    <>
      <SceneTitle sub="async def returns an object; nothing runs yet">Coroutine objects: paused calls</SceneTitle>
      <CodeBlock
        key={byHand ? 'job' : 'greet'}
        x={40}
        y={140}
        w={byHand ? 520 : 500}
        size="xs"
        lineH={byHand ? 32 : 36}
        title={byHand ? 'by_hand.py — no event loop at all' : 'greet.py'}
        code={byHand ? JOB : GREET}
        highlight={c.pick<number[]>({ 0: [6], 2: [7], 3: [6], 4: [], 5: [11], 6: [12, 6, 7, 3], 7: [13, 8, 9], 8: [] })}
        focus={c.during(0, 3) || c.during(5, 7)}
      />
      <Box x={790} y={170} w={300} h={64} label="Task (chapter 3)" mono labelSize="sm" show={c.at(8)} tone="info" fill="soft" />
      <Arrow from={[790, 202]} to={[790, 238]} tone="info" label="send(None)" labelSize="xs" show={c.at(8)} trim={[2, 4]} />
      <Box
        x={790}
        y={300}
        w={340}
        h={120}
        label={byHand ? 'coroutine job' : 'coroutine greet'}
        sub={`state: ${state}`}
        mono
        labelSize="sm"
        show={c.at(1)}
        tone={objTone}
        fill="soft"
        glow={c.during(1, 1) || c.during(6, 6)}
      />
      <Label x={790} y={390} size="xs" tone="muted" show={c.at(1)}>
        {where}
      </Label>
      <Label x={600} y={440} anchor="start" size="xs" tone="faint" show={out.length > 0}>
        stdout
      </Label>
      {out.map((ln, i) => (
        <Label key={`${byHand}-${ln}`} x={600} y={480 + i * 36} anchor="start" size={byHand ? 'sm' : 'xs'} mono delay={0.1}>
          {ln}
        </Label>
      ))}
      <Label x={790} y={600} size="xs" mono tone={c.at(7) ? 'success' : 'accent'} show={c.during(6, 7)}>
        {returned}
      </Label>
      <Callout at={[780, 600]} target={[790, 362]} width={380} tone="danger" text="RuntimeWarning: coroutine 'greet' was never awaited" show={c.during(3, 3)} />
      {c.during(4, 4) && (
        <>
          <Box x={790} y={500} w={380} h={84} label="generator" sub="next() → runs to the next yield" labelSize="sm" />
          <Box x={790} y={620} w={380} h={84} label="coroutine" sub="send() → runs to next suspension" labelSize="sm" tone="accent" delay={0.15} />
        </>
      )}
      <Label x={500} y={700} size="sm" tone="muted" show={c.at(8)} wrap={900}>
        In real code you never call send() yourself: a Task does, when the event loop says so.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Coroutine objects: paused calls',
  steps: [
    { caption: '`greet` is an `async def` function. We call it: `c = greet("a")`. Think about what should appear on the screen.' },
    {
      caption: '**Nothing** prints. Calling an async function does not run its body. It creates a **coroutine object**: a function call frozen before its first line, holding its own frame and arguments.',
      checkpoint: {
        prompt: '`c = greet("a")` runs. What is printed?',
        options: ['start a', 'start a, then end a after 1 s', 'Nothing at all'],
        answer: 2,
        explanation: 'Calling an async def function only builds a coroutine object. The body runs when something drives it — an await, a Task, or asyncio.run.',
      },
    },
    { caption: '`print(c)` shows what we got: `<coroutine object greet at 0x…>`. `inspect.getcoroutinestate(c)` says `CORO_CREATED`.' },
    {
      caption: 'If you forget to await it, the object is just garbage-collected — and Python warns: `RuntimeWarning: coroutine \'greet\' was never awaited`. That warning always means the body never ran.',
      notes: 'The RuntimeWarning is emitted when the never-started coroutine object is finalized (verified with python3.12). Enable tracemalloc to see where it was created.',
    },
    {
      caption: 'This should feel familiar. A **generator** also does nothing until someone calls `next()`/`send()`, then runs until the next `yield`. Coroutines are built on the same suspend/resume machinery.',
      notes: 'Native coroutines (PEP 492) are a separate type from generators but share the frame suspension machinery; `await x` behaves like `yield from x.__await__()`. See py.generators-and-iteration-protocol.',
    },
    { caption: 'Let’s drive one **by hand**, with no event loop at all. `pause()` is a tiny awaitable that just yields a value up. `c = job()` creates the object: `CORO_CREATED`.' },
    {
      caption: 'The first `c.send(None)` runs the body until it hits `await pause()`. `pause` yields `"paused"` — and that value travels **all the way out** of `send()`. The coroutine is now `CORO_SUSPENDED`, frame intact at line 7.',
      duration: 9000,
      checkpoint: {
        prompt: 'What does the first c.send(None) do?',
        options: ["Prints step 1, returns 'paused'", 'Prints step 1 and step 2, returns 42', 'Raises RuntimeError: no running event loop'],
        answer: 0,
        explanation: 'send() runs the coroutine until something in its await chain yields. pause() yields "paused", which becomes send()\'s return value. Nothing here needs a loop.',
      },
      notes: 'Verified with python3.12: getcoroutinestate goes CORO_CREATED → CORO_SUSPENDED → CORO_CLOSED; the second send raises StopIteration with value 42. (asyncio.sleep, by contrast, needs a running loop.)',
    },
    { caption: 'The second `send(None)` resumes **right after** the await, prints `step 2`, and hits `return 42`. A coroutine “returns” by raising `StopIteration(42)`; it is now `CORO_CLOSED`.' },
    { caption: 'That is all a coroutine is: something you can `send()` into until it yields or finishes. In asyncio, the thing that calls `send()` is a **Task**, and the event loop decides *when*. Every `await` in between just passes the yield through.' },
  ],
  Scene,
});
