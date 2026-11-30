'use client';
import { CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const SEQ = `async def main():
    await greet('a')
    await greet('b')`;
const CON = `async def main():
    ta = create_task(greet('a'))
    tb = create_task(greet('b'))
    await ta
    await tb`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="create_task is what makes things run together">Tasks</SceneTitle>
      <Split
        y={140}
        h={420}
        leftTitle="await one by one"
        rightTitle="create tasks, then await"
        leftTone="muted"
        rightTone="accent"
        left={
          <>
            <CodeBlock x={14} y={60} w={420} size="xs" lineH={34} code={SEQ} highlight={c.during(0, 0) ? [2, 3] : []} />
            <Label x={224} y={330} size="md" mono tone="danger" show={c.at(0)}>
              ≈ 2 seconds
            </Label>
          </>
        }
        right={
          <>
            <CodeBlock x={14} y={60} w={420} size="xs" lineH={34} code={CON} highlight={c.during(1, 1) ? [2, 3] : c.during(3, 3) ? [4, 5] : []} show={c.at(1)} />
            <Label x={224} y={330} size="md" mono tone="success" show={c.at(3)}>
              ≈ 1 second
            </Label>
          </>
        }
      />
      <Label x={500} y={620} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        await = “wait for this to finish”.  create_task = “start this, and let it run alongside me”.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tasks',
  steps: [
    { caption: '`await greet(\'a\')` runs `greet` and waits for it to finish before going on. Two awaits in a row run **one after the other**: about 2 seconds.' },
    { caption: '`asyncio.create_task(greet(\'a\'))` (shortened to `create_task` here) wraps the coroutine in a **Task** and schedules it to start soon. It doesn’t wait: `main` carries straight on and creates the second task.' },
    {
      caption: 'Now both tasks exist. How long does the program take?',
      checkpoint: {
        prompt: 'Each greet sleeps for 1 second. With two tasks created first and then awaited, how long does `main` take?',
        options: ['About 1 second', 'About 2 seconds', 'About 0 seconds'],
        answer: 0,
        explanation: 'Both tasks start before main waits. While one task sleeps, the other runs, so the two one-second waits overlap.',
      },
    },
    { caption: 'About **1 second**. Both tasks were already scheduled, so while one waits, the other runs, and their waits overlap. `await ta` just waits for a task that is already running.' },
    { caption: 'The rule: `await` on its own runs things **in sequence**. To run things **at the same time**, make them tasks first, with `create_task` or `asyncio.gather`.' },
  ],
  Scene,
});
