'use client';
import { Box, CodeBlock, Label, Queue, SceneTitle, defineChapter, useLessonClock, type QueueItem } from '@/lesson';

const CODE = `async def work():
    print("work: start")
    await asyncio.sleep(0)
    print("work: end")

async def main():
    t = asyncio.create_task(work())
    print("main: created")
    await asyncio.sleep(0)
    print("main: back")
    await t

asyncio.run(main())`;

const main = (n: number): QueueItem => ({ id: `main${n}`, label: 'main' });
const work = (n: number): QueueItem => ({ id: `work${n}`, label: 'work', tone: 'info' });

function Scene() {
  const c = useLessonClock();
  const ready = c.pick<QueueItem[]>({ 0: [main(1)], 1: [], 2: [work(1)], 4: [work(1), main(2)], 5: [main(2), work(2)], 6: [work(2)], 7: [main(3)] });
  const running = c.pick<string>({ 0: '— (loop starting)', 1: 'main', 4: '— (back in the loop)', 5: 'work', 6: 'main', 7: 'work → then main' });
  const out = c.pick<string[]>({ 0: [], 3: ['main: created'], 5: ['main: created', 'work: start'], 6: ['main: created', 'work: start', 'main: back'], 7: ['main: created', 'work: start', 'main: back', 'work: end'] });
  const rules = c.at(8);
  return (
    <>
      <SceneTitle sub="asyncio.create_task(coro) → Task, scheduled with call_soon">Tasks put coroutines on the loop</SceneTitle>
      <CodeBlock
        x={40}
        y={140}
        w={540}
        size="xs"
        lineH={34}
        title="order.py"
        code={CODE}
        highlight={c.pick<number[]>({ 0: [13], 1: [6], 2: [7], 3: [8], 4: [9], 5: [2, 3], 6: [10, 11], 7: [4, 11], 8: [7, 11] })}
        focus
      />
      <Label x={620} y={160} anchor="start" size="xs" tone="faint">
        stdout
      </Label>
      {out.map((ln, i) => (
        <Label key={ln} x={620} y={200 + i * 36} anchor="start" size="sm" mono tone={i === 1 && c.during(5, 5) ? 'accent' : 'ink'}>
          {ln}
        </Label>
      ))}
      {!rules && (
        <>
          <Box x={790} y={400} w={340} h={70} label={`running: ${running}`} mono labelSize="sm" tone={running.startsWith('—') ? 'muted' : 'accent'} fill="soft" glow={c.during(5, 5)} />
          <Label x={790} y={466} size="xs" tone="warning" show={c.during(6, 6)}>
            parked: main — waiting for t to finish
          </Label>
          <Queue x={600} y={600} capacity={4} items={ready} label="loop._ready" />
        </>
      )}
      {rules && (
        <>
          <Box x={790} y={420} w={360} h={96} label="await coro" sub="runs it inline, in this task: sequential" mono labelSize="sm" />
          <Box x={790} y={540} w={360} h={96} label="create_task(coro)" sub="new task on the ready queue: concurrent" mono labelSize="sm" tone="accent" delay={0.15} />
          <Label x={790} y={640} size="xs" tone="warning" wrap={360} delay={0.3}>
            keep a reference: the loop holds tasks only weakly
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Tasks put coroutines on the loop',
  steps: [
    {
      caption: '`asyncio.run(main())` creates a fresh event loop, wraps `main()` in a **Task**, and puts that task’s first step on the loop’s **ready queue**, `loop._ready`.',
      notes: 'asyncio.run (3.7+) creates a new loop, runs the coroutine as a task, then cancels leftover tasks, shuts down async generators and the default executor (3.9+), and closes the loop.',
    },
    {
      caption: 'A Task is the driver from the last chapter: it calls `coro.send(None)` for you, one **step** at a time. The loop pops main’s step and runs it. While it runs, nothing else can.',
      notes: 'In CPython 3.12 Task is implemented in C (_asyncio); the pure-Python reference in Lib/asyncio/tasks.py names the methods __step and __wakeup. A Task is a subclass of Future: it is done when its coroutine returns or raises.',
    },
    { caption: 'Line 7: `create_task(work())` wraps `work()` in a second Task and schedules its first step with `loop.call_soon`. Nothing of `work` has run yet — it is only queued.' },
    { caption: 'Line 8: main keeps running and prints `main: created`. Creating a task never switches; switching only happens when the running task gives up the thread.' },
    { caption: 'Line 9: `await asyncio.sleep(0)` is the explicit “let others run” call. Main’s step **ends**, and main is re-queued **behind** work.' },
    {
      caption: 'The loop pops the front of the queue: **work** runs, prints `work: start`, and its own `sleep(0)` puts it back in line behind main.',
      duration: 8000,
      checkpoint: {
        prompt: 'main has just yielded with await asyncio.sleep(0). Which line prints next?',
        options: ['main: back', 'work: start', 'work: end'],
        answer: 1,
        explanation: 'sleep(0) re-queues main behind work, which was scheduled earlier by create_task. FIFO order: work’s first step runs next.',
      },
      notes: 'Verified with python3.12: output is main: created, work: start, main: back, work: end. asyncio.sleep(0) is special-cased to a bare yield, which makes the Task reschedule itself immediately with call_soon.',
    },
    { caption: 'Main resumes, prints `main: back`, then `await t`. The task `t` is not done, so main **parks**: it registers a callback on `t` and leaves the queue entirely.' },
    { caption: 'Work prints `work: end` and returns. Its Task becomes done, which schedules main’s wake-up. Main resumes, finishes, and `asyncio.run` returns. Four lines, interleaved, on one thread.' },
    {
      caption: 'Two rules fall out. `await coro` runs a coroutine **inline** in the current task — no concurrency. `create_task` is what makes things concurrent. And keep a reference to every task: the loop only holds **weak** references, so a fire-and-forget task can vanish mid-flight.',
      duration: 11000,
      notes: 'asyncio docs for create_task: “Save a reference to the result of this function, to avoid a task disappearing mid-execution. The event loop only keeps weak references to tasks.” 3.12 also adds asyncio.eager_task_factory, which runs a new task’s first step synchronously inside create_task — not the default, and not shown here.',
    },
  ],
  Scene,
});
