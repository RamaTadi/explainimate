'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'end', 4: 'return', 6: 'pep479' });
  return (
    <>
      <SceneTitle sub="falling off the end raises StopIteration">How a generator ends</SceneTitle>
      {part === 'end' && (
        <>
          <CodeBlock x={60} y={150} w={560} size="xs" lineH={36} code={`next(g)   # 1   (after 3, 2)\nnext(g)   # prints "done", then…\n          # StopIteration\nnext(g)   # StopIteration again`} highlight={c.pick({ 0: [1], 1: [2, 3], 3: [4] })} focus />
          <Box x={810} y={260} w={300} h={110} label={c.at(1) ? 'GEN_CLOSED' : 'GEN_SUSPENDED'} sub={c.at(1) ? 'frame released' : 'n = 1'} mono labelSize="sm" tone={c.at(1) ? 'faint' : 'info'} fill="soft" />
          <Label x={500} y={520} size="sm" tone="muted" show={c.at(2)} wrap={820}>
            A for loop never shows you this exception: it is the loop’s normal exit.
          </Label>
        </>
      )}
      {part === 'return' && (
        <>
          <CodeBlock x={60} y={150} w={720} size="xs" lineH={36} code={`def g():\n    yield 1\n    return "summary"\n\nit = g(); next(it)\ntry:\n    next(it)\nexcept StopIteration as e:\n    print(e.value)   # "summary"`} highlight={c.pick({ 4: [3], 5: [9] })} focus />
        </>
      )}
      {part === 'pep479' && (
        <>
          <CodeBlock x={60} y={150} w={880} size="xs" lineH={36} code={`def first_items(iters):\n    for it in iters:\n        yield next(it)   # empty → StopIteration`} highlight={[3]} highlightTone="danger" focus />
          <Box x={500} y={430} w={800} h={110} label="RuntimeError: generator raised StopIteration" sub="PEP 479 (3.7+): a leaked StopIteration is converted" mono labelSize="sm" tone="danger" fill="soft" show={c.at(7)} />
          <Label x={500} y={600} size="sm" tone="muted" show={c.at(8)} wrap={840}>
            Before 3.7 this silently ended the generator early — a bug hiding in plain sight.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'How a generator ends',
  steps: [
    { caption: 'Our countdown has yielded 3, 2, 1. Call `next(g)` once more: the loop condition fails, `print("done")` runs…' },
    { caption: '…and the function **falls off the end**. For a generator, that means `next()` raises `StopIteration`. The frame is released; state becomes `GEN_CLOSED`.' },
    { caption: 'Inside a `for` loop you never see this: `StopIteration` is how the loop knows to stop.' },
    { caption: 'A finished generator stays finished. Every later `next(g)` raises `StopIteration` immediately — generators are one-shot iterators.' },
    { caption: 'A generator may also `return` a value. It is not yielded; it rides along as **`StopIteration.value`**.' },
    { caption: 'Normal iteration ignores it, but `yield from` (chapter 6) receives it as the result of the delegation. That is how generator-based coroutines returned results.' },
    { caption: 'One more rule. What if code *inside* a generator accidentally raises `StopIteration` — say, by calling `next()` on an empty iterator?' },
    {
      caption: 'Since **Python 3.7 (PEP 479)** it becomes a `RuntimeError`. Otherwise it would look exactly like a normal end, and the generator would stop early with no error.',
      checkpoint: {
        prompt: 'Inside a generator, `next(it)` is called on an empty iterator. In Python 3.12, what does the consumer see?',
        options: ['The generator just stops (looks like normal exhaustion)', '`RuntimeError: generator raised StopIteration`', '`StopIteration` propagates to the consumer'],
        answer: 1,
        explanation: 'PEP 479 converts a StopIteration escaping a generator body into RuntimeError, so the bug is loud instead of silent.',
      },
    },
    { caption: 'Fix: use `next(it, default)` or catch `StopIteration` and `return`. Inside generators, end with `return`, never by raising `StopIteration`.' },
  ],
  Scene,
});
