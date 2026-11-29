'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const UI = `for name in ['save', 'open', 'quit']:
    button = Button(text=name)
    button.on_click(lambda: run(name))   # all run 'quit'`;

const THREAD = `for i in range(3):
    Thread(target=lambda: work(i)).start()   # racy
for i in range(3):
    Thread(target=work, args=(i,)).start()   # value passed now`;

function Scene() {
  const c = useLessonClock();
  const final = c.at(5);
  return (
    <>
      <SceneTitle sub="where the bug shows up in real code">In the wild, and the answer</SceneTitle>
      {!final && (
        <>
          <CodeBlock x={60} y={140} w={880} size="xs" lineH={36} code={UI} highlight={c.during(0, 0) ? [3] : []} highlightTone="danger" />
          <CodeBlock x={60} y={330} w={880} size="xs" lineH={36} code={THREAD} show={c.at(1)} highlight={c.pick({ 1: [1, 2], 3: [3, 4] })} highlightTone={c.at(3) ? 'success' : 'danger'} />
          <Label x={500} y={540} size="sm" tone="danger" show={c.during(1, 2)} wrap={860}>
            Each thread reads i whenever it happens to run: 0, 1, 2, or 2, 2, 2, or anything in between.
          </Label>
          <Label x={500} y={540} size="sm" tone="success" show={c.at(3)} wrap={860}>
            args=(i,) evaluates i now, the same idea as a default argument.
          </Label>
          <Label x={500} y={620} size="sm" tone="muted" show={c.at(4)} wrap={860}>
            Same pattern: asyncio callbacks, loop.call_later, signal handlers, GUI events, retry wrappers.
          </Label>
        </>
      )}
      {final && (
        <Box x={500} y={400} w={880} h={240} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Closures capture variables, not values: free variables are looked up when the function runs, through a shared cell. In a loop all closures see the last value. Bind it at creation: a default argument, a factory function or functools.partial.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'In the wild, and the answer',
  steps: [
    { caption: 'The classic real-world case is wiring callbacks in a loop. Every button gets a handler that reads `name` when it is **clicked**, long after the loop has finished, so all three run `\'quit\'`.' },
    {
      caption: 'With threads it is worse, because the bug becomes **non-deterministic**. Each thread reads `i` whenever it gets scheduled, which may be before or after the loop moves on.',
      checkpoint: {
        prompt: '`for i in range(3): Thread(target=lambda: work(i)).start()`. What will `work` receive?',
        options: ['Always 0, 1, 2', 'Always 2, 2, 2', 'It depends on thread scheduling'],
        answer: 2,
        explanation: 'Each lambda reads the shared `i` when its thread actually runs. A thread that starts quickly may see the current value; a slow one sees a later value.',
      },
    },
    { caption: 'It depends on timing, so it may pass every test on your laptop and then fail in production. Late binding plus concurrency is a classic heisenbug.' },
    { caption: 'The fix is to pass the value explicitly: `Thread(target=work, args=(i,))`. The tuple `(i,)` is built **now**, which is the same principle as `i=i` or `partial`.' },
    { caption: 'Look for this pattern anywhere a function is created now and run later: asyncio callbacks, `call_later`, signal handlers, GUI events and retry wrappers.' },
    {
      caption: 'The interview answer. Name the mechanism (a variable is captured, then looked up at call time through a cell), the symptom (every closure sees the last value) and the three fixes.',
      duration: 9500,
    },
  ],
  Scene,
});
