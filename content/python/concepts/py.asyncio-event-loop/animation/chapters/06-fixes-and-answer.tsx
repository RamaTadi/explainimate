'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const TO_THREAD = `# a normal, blocking function you can't change:
def slow_download(url): ...

async def handler(url):
    data = await asyncio.to_thread(slow_download, url)`;
const GATHER = `results = await asyncio.gather(
    fetch('a'), fetch('b'), fetch('c'))
# results are in the order you passed them: [a, b, c]`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'thread', 2: 'gather', 4: 'answer' });
  return (
    <>
      <SceneTitle sub="keep the loop free">Fixes, and the answer</SceneTitle>
      {view === 'thread' && (
        <>
          <CodeBlock x={60} y={140} w={860} size="xs" lineH={36} code={TO_THREAD} highlight={[5]} highlightTone="success" />
          <Label x={500} y={430} size="sm" tone="muted" show={c.at(1)} wrap={860}>
            For heavy computing in pure Python, use processes instead (see the GIL lesson).
          </Label>
        </>
      )}
      {view === 'gather' && <CodeBlock x={60} y={140} w={860} size="xs" lineH={36} code={GATHER} highlight={[1, 2]} highlightTone="success" />}
      {view === 'answer' && (
        <Box x={500} y={400} w={880} h={260} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “asyncio runs many tasks on one thread. A task runs until it reaches an await on something not ready yet, then the event loop runs other tasks and sleeps until a timer or network data wakes one. It’s cooperative, so one blocking call freezes everything.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Fixes, and the answer',
  steps: [
    { caption: 'If you must call a normal blocking function, run it in a helper thread with `await asyncio.to_thread(func, args)`. The loop thread stays free while the helper thread waits.' },
    { caption: 'That works for waiting-type work. For heavy pure-Python computing, threads don’t help because of the GIL, so use processes instead.' },
    { caption: 'To run several coroutines at once and collect their results, use `asyncio.gather`. It turns each one into a task and waits for all of them.' },
    {
      caption: 'One detail people get wrong.',
      checkpoint: {
        prompt: '`fetch(\'a\')` finishes last, `fetch(\'b\')` first. In what order are the results returned by `gather`?',
        options: ['The order they finished: b, c, a', 'The order you passed them: a, b, c'],
        answer: 1,
        explanation: '`gather` always returns results in the same order as its arguments, whatever order the work finishes in.',
      },
    },
    { caption: 'The interview answer: one thread, tasks that pause at `await`, a loop that runs ready tasks and sleeps until something happens, and the cooperative catch.', duration: 10000 },
  ],
  Scene,
});
