'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="running off the end raises StopIteration">How a generator ends</SceneTitle>
      <CodeBlock x={60} y={150} w={560} size="xs" lineH={36} code={`next(g)   # 1   (after 3, 2)\nnext(g)   # prints "done", then…\n          # StopIteration\nnext(g)   # StopIteration again`} highlight={c.pick({ 0: [1], 1: [2, 3], 3: [4], 5: [] })} focus={c.during(0, 4)} />
      <Box x={810} y={260} w={300} h={110} label={c.at(1) ? 'finished' : 'paused'} sub={c.at(1) ? 'nothing left to run' : 'n = 1'} labelSize="sm" tone={c.at(1) ? 'faint' : 'info'} fill="soft" />
      <Label x={500} y={520} size="sm" tone="muted" show={c.during(2, 2)} wrap={820}>
        A for loop never shows you this exception: it is the loop’s normal exit.
      </Label>
      <Label x={500} y={520} size="sm" tone="warning" show={c.at(4)} wrap={820}>
        A generator can be used once. To go again, call the generator function again.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How a generator ends',
  steps: [
    { caption: 'Our countdown has given 3, 2 and 1. Call `next(g)` once more: the loop condition fails and `print("done")` runs…' },
    { caption: '…and the function reaches its end. For a generator, that means `next()` raises **`StopIteration`**, the same “no more items” signal every iterator uses. The generator is now **finished**.' },
    { caption: 'Inside a `for` loop you never see this exception: `StopIteration` is how the loop knows to stop.' },
    {
      caption: 'What if you ask a finished generator again?',
      checkpoint: {
        prompt: 'After `g` has finished, what does another `next(g)` do?',
        options: ['Starts the countdown again from 3', 'Raises `StopIteration` again', 'Returns `None`'],
        answer: 1,
        explanation: 'A finished generator stays finished. It never restarts on its own.',
      },
    },
    { caption: 'It raises `StopIteration` again. A generator is **one-shot**. To count down again, call `countdown(3)` to get a brand-new generator.' },
    { caption: 'Summary: a generator ends when its function body ends, or reaches `return`. From then on it raises `StopIteration` forever.' },
  ],
  Scene,
});
