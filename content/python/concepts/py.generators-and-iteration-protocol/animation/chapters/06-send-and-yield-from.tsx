'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'send', 4: 'yf', 7: 'async' });
  return (
    <>
      <SceneTitle sub="generators are two-way">send(), yield from, and the road to async</SceneTitle>
      {part === 'send' && (
        <>
          <CodeBlock x={60} y={140} w={600} size="xs" lineH={36} code={`def averager():\n    total = count = 0\n    avg = None\n    while True:\n        x = yield avg      # receives sent value\n        total += x; count += 1\n        avg = total / count\n\na = averager(); next(a)    # prime: run to first yield\na.send(10)   # 10.0\na.send(20)   # 15.0`} highlight={c.pick({ 0: [5], 1: [9], 2: [10, 5, 6, 7], 3: [11] })} focus />
          <Box x={830} y={260} w={260} h={110} label={c.pick({ 0: 'avg = None', 2: 'avg = 10.0', 3: 'avg = 15.0' })} sub={c.pick({ 0: 'not started', 1: 'paused at yield', 2: 'total=10 count=1', 3: 'total=30 count=2' })} mono labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[830, 480]} to={[830, 380]} label="send(x)" tone="accent" show={c.at(2)} trim={[0, 6]} />
          <Label x={830} y={520} size="xs" tone="faint" show={c.at(2)}>
            x becomes the value of the yield expression
          </Label>
        </>
      )}
      {part === 'yf' && (
        <>
          <CodeBlock x={60} y={140} w={880} size="xs" lineH={36} code={`def inner():\n    yield 1\n    yield 2\n    return "inner done"\n\ndef outer():\n    result = yield from inner()   # forwards next/send/throw\n    yield result`} highlight={c.pick({ 4: [7], 5: [2, 3], 6: [4, 7, 8] })} focus />
          <Label x={500} y={540} size="sm" mono show={c.at(6)}>
            list(outer())  →  [1, 2, 'inner done']
          </Label>
        </>
      )}
      {part === 'async' && (
        <>
          <Box x={250} y={330} w={300} h={100} label="yield / send()" sub="generators (2.5, PEP 342)" labelSize="sm" />
          <Box x={500} y={330} w={160} h={100} label="yield from" sub="3.3, PEP 380" labelSize="sm" delay={0.15} />
          <Box x={780} y={330} w={300} h={100} label="async / await" sub="3.5, PEP 492" labelSize="sm" tone="accent" fill="soft" delay={0.3} />
          <Arrow from={[400, 330]} to={[420, 330]} trim={[0, 2]} delay={0.2} />
          <Arrow from={[580, 330]} to={[630, 330]} trim={[0, 4]} delay={0.35} />
          <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={c.at(8)}>
            A coroutine is a suspendable frame driven by an event loop — the same idea: pause at a point, hand control back, resume later.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'send(), yield from, and the road to async',
  steps: [
    { caption: '`yield` is an **expression**. Its value is whatever the caller sends in. This running averager receives numbers through `send()`.' },
    { caption: 'A new generator must be **primed**: `next(a)` runs it to the first `yield`. (Sending a non-None value to a just-started generator is a `TypeError`.)' },
    { caption: '`a.send(10)` resumes the frame; the paused `yield` expression evaluates to 10. The body updates the totals, loops, and yields the new average, 10.0, back to `send`’s caller.' },
    { caption: '`a.send(20)` → 15.0. State lives in the frame between calls: a coroutine in the original sense. `a.close()` would raise `GeneratorExit` inside it to finish cleanly.' },
    { caption: '`yield from inner()` (Python 3.3) **delegates**: the outer generator forwards every `next`, `send` and `throw` to the inner one until it finishes.' },
    { caption: 'The consumer sees 1 and 2 coming straight from `inner`, as if `outer` yielded them itself.' },
    {
      caption: 'When `inner` returns, its return value — `StopIteration.value` — becomes the value of the `yield from` expression. `outer` then yields it.',
      checkpoint: {
        prompt: '`inner` yields 1, 2 and returns "inner done". What does `list(outer())` produce?',
        options: ['`[1, 2]`', '`[1, 2, "inner done"]`', '`["inner done"]`'],
        answer: 1,
        explanation: '`yield from` passes 1 and 2 through, then evaluates to the return value, which `outer` yields explicitly.',
      },
    },
    { caption: 'This lineage matters: `send()` and `yield from` were the foundation of `asyncio`’s original coroutines. Python 3.5 gave them dedicated syntax: `async def` / `await`.' },
    { caption: 'So when you explain generators, you are explaining the core of async Python too: **a frame that can pause, give control back, and resume where it left off.**' },
  ],
  Scene,
});
