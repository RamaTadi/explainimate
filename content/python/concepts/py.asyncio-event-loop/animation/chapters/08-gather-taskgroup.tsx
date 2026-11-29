'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

const GATHER = `async def f(name, delay):
    await asyncio.sleep(delay)
    print("done", name)
    return name

r = await asyncio.gather(
    f("a", .3), f("b", .1), f("c", .2))
print(r)`;

const FAIL = `async def ok():
    await asyncio.sleep(0.2)
    print("ok finished")
    return 1
async def boom():
    await asyncio.sleep(0.1)
    raise ValueError("boom")

try:
    await asyncio.gather(ok(), boom())
except ValueError as e:
    print("gather raised", e)`;

const TG = `try:
    async with asyncio.TaskGroup() as tg:
        a = tg.create_task(ok())
        b = tg.create_task(boom())
except* ValueError as eg:
    print(eg.exceptions, a.cancelled())`;

const RECAP = [
  { label: 'coroutine', sub: 'paused call' },
  { label: 'Task', sub: 'drives send()' },
  { label: 'ready queue', sub: 'callbacks to run' },
  { label: 'select()', sub: 'sleep until I/O / timer' },
];

function Scene() {
  const c = useLessonClock();
  if (c.at(7)) {
    return (
      <>
        <SceneTitle sub="CPython 3.12 · asyncio">The whole picture</SceneTitle>
        {RECAP.map((r, i) => (
          <Box key={r.label} x={140 + i * 240} y={250} w={200} h={100} label={r.label} sub={r.sub} mono labelSize="sm" delay={i * 0.12} tone={i === 3 ? 'accent' : 'ink'} />
        ))}
        {[0, 1, 2].map((i) => (
          <Arrow key={i} from={[240 + i * 240, 250]} to={[280 + i * 240, 250]} trim={[2, 4]} delay={0.4 + i * 0.1} />
        ))}
        <Arrow from={[860, 300]} to={[620, 300]} bend={-0.35} tone="faint" trim={[4, 6]} delay={0.8} />
        <Label x={740} y={380} size="xs" tone="faint">
          one thread, forever
        </Label>
        <Box x={500} y={560} w={900} h={210} fill="soft" tone="accent" show={c.at(8)} glow={c.at(8)}>
          <Label x={0} y={0} size="sm" wrap={840} lineHeight={1.4}>
            “A coroutine is a paused function; a task schedules it on the event loop — one thread that runs ready callbacks and sleeps in select until I/O or a timer fires. await on a pending future hands control back, so it’s cooperative: any blocking call freezes everything. I use async libraries or to_thread, processes for CPU work, and TaskGroup to run tasks together.”
          </Label>
        </Box>
      </>
    );
  }
  const phase = c.at(5) ? 'tg' : c.at(2) ? 'fail' : 'gather';
  const code = phase === 'tg' ? TG : phase === 'fail' ? FAIL : GATHER;
  const out = c.pick<string[]>({
    0: ['done b', 'done c', 'done a'],
    1: ['done b', 'done c', 'done a', "['a', 'b', 'c']"],
    2: [],
    3: ['gather raised boom', 'ok finished'],
    4: ['[1, ValueError(\'boom\')]'],
    5: [],
    6: ["(ValueError('boom'),) True"],
  });
  return (
    <>
      <SceneTitle sub={phase === 'tg' ? 'asyncio.TaskGroup (3.11+) · structured concurrency' : 'asyncio.gather(*aws, return_exceptions=False)'}>{phase === 'tg' ? 'TaskGroup: fail together' : 'Many at once: gather'}</SceneTitle>
      <CodeBlock
        key={phase}
        x={40}
        y={140}
        w={560}
        size="xs"
        lineH={phase === 'gather' ? 34 : 30}
        title={phase === 'tg' ? 'taskgroup.py' : phase === 'fail' ? 'gather_fail.py' : 'gather.py'}
        code={code}
        highlight={c.pick<number[]>({ 0: [6, 7], 1: [8], 2: [10], 3: [7, 12, 3], 4: [10], 5: [2, 3, 4], 6: [5, 6] })}
        focus
      />
      <Label x={640} y={160} anchor="start" size="xs" tone="faint" show={out.length > 0}>
        stdout (measured)
      </Label>
      {out.map((ln, i) => (
        <Label key={`${phase}-${ln}`} x={640} y={200 + i * 36} anchor="start" size="xs" mono wrap={330} delay={i * 0.15} tone={phase === 'fail' && i === 1 ? 'warning' : 'ink'}>
          {ln}
        </Label>
      ))}
      <Cells x={640} y={400} values={["'a'", "'b'", "'c'"]} label="r — argument order" show={c.during(1, 1)} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent' }} indices={false} />
      {c.during(4, 4) && (
        <Label x={640} y={330} anchor="start" size="xs" tone="muted" wrap={330}>
          with return_exceptions=True, errors come back as values instead
        </Label>
      )}
      {phase === 'gather' && (
        <Timeline
          key="g"
          x={40}
          y={540}
          w={920}
          laneH={44}
          domain={[0, 0.35]}
          ticks={[0, 0.1, 0.2, 0.3]}
          tickFormat={(v) => `${v.toFixed(1)} s`}
          lanes={[
            { id: 'a', label: 'f("a")', segments: [{ start: 0, end: 0.3, ghost: true, label: 'sleep .3' }, { start: 0.3, end: 0.305, tone: 'accent' }] },
            { id: 'b', label: 'f("b")', segments: [{ start: 0, end: 0.1, ghost: true, label: 'sleep .1' }, { start: 0.1, end: 0.105, tone: 'accent' }] },
            { id: 'c', label: 'f("c")', segments: [{ start: 0, end: 0.2, ghost: true, label: 'sleep .2' }, { start: 0.2, end: 0.205, tone: 'accent' }] },
          ]}
        />
      )}
      {phase !== 'gather' && (
        <Timeline
          key={phase}
          x={40}
          y={600}
          w={920}
          laneH={46}
          domain={[0, 0.3]}
          until={c.at(3) && !c.during(5, 5) ? 0.3 : 0.1}
          ticks={[0, 0.1, 0.2, 0.3]}
          tickFormat={(v) => `${v.toFixed(1)} s`}
          lanes={
            phase === 'fail'
              ? [
                  { id: 'ok', label: 'ok()', segments: [{ start: 0, end: 0.2, ghost: true, label: 'still running after the error' }, { start: 0.2, end: 0.205, tone: 'warning' }] },
                  { id: 'boom', label: 'boom()', segments: [{ start: 0, end: 0.1, ghost: true }, { start: 0.1, end: 0.11, tone: 'danger' }] },
                ]
              : [
                  { id: 'ok', label: 'ok()', segments: [{ start: 0, end: 0.1, ghost: true }, { start: 0.1, end: 0.3, ghost: true, label: 'cancelled at 0.1 s' }] },
                  { id: 'boom', label: 'boom()', segments: [{ start: 0, end: 0.1, ghost: true }, { start: 0.1, end: 0.11, tone: 'danger' }] },
                ]
          }
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Many at once: gather vs TaskGroup',
  steps: [
    {
      caption: '`asyncio.gather` takes several awaitables, wraps each coroutine in a Task, and waits for all of them. Here they finish in the order b, c, a — shortest sleep first.',
      notes: 'Measured with python3.12: done b, done c, done a, then [\'a\', \'b\', \'c\'].',
    },
    { caption: 'But the result list is in **argument** order, not completion order: `[\'a\', \'b\', \'c\']`. That makes gather convenient for “fetch these N things”.' },
    { caption: 'What if one fails? `boom` raises after 0.1 s; `ok` needs 0.2 s. With the default `return_exceptions=False`…' },
    {
      caption: '…gather raises `ValueError` to the awaiter **immediately** — but `ok` is **not cancelled**. It keeps running in the background and prints `ok finished` after the error was already handled.',
      duration: 9500,
      checkpoint: {
        prompt: 'gather(ok(), boom()) — boom raises at 0.1 s. What happens to ok(), which needed 0.2 s?',
        options: ['It is cancelled along with gather', 'It keeps running and finishes at 0.2 s', 'gather waits for it, then raises'],
        answer: 1,
        explanation: 'gather propagates the first exception right away and leaves the other awaitables running. Nobody awaits them any more — easy to leak work or lose errors.',
      },
      notes: 'Verified with python3.12: “gather raised boom” is printed, then “ok finished” 0.1 s later. If the gather itself is cancelled, it does cancel its children.',
    },
    { caption: 'With `return_exceptions=True`, gather waits for everything and returns exceptions **as values**: `[1, ValueError(\'boom\')]`. Fine for collecting results, but you must check each one.' },
    { caption: '`asyncio.TaskGroup` (3.11+) is the structured alternative. Tasks are created inside an `async with` block, and the block does not exit until all of them are done.' },
    {
      caption: 'When `boom` fails, the group **cancels** `ok`, waits for it to finish cancelling, then raises an `ExceptionGroup` that you handle with `except*`. `a.cancelled()` is `True`: no task outlives the block.',
      notes: 'Verified with python3.12: except* ValueError receives (ValueError(\'boom\'),) and a.cancelled() is True. TaskGroup is the recommended choice for new code; gather remains useful with return_exceptions=True.',
    },
    { caption: 'The whole picture: a **coroutine** is a paused call; a **Task** drives it; the loop runs ready callbacks, then sleeps in **select** until I/O or a timer wakes it. One thread, switching only at awaits that hit a pending future.' },
    {
      caption: 'The interview answer: a coroutine is a paused function; a task schedules it on the event loop, one thread that runs ready callbacks and sleeps in `select` until I/O or a timer fires. `await` on a pending future hands control back, so it is **cooperative** — any blocking call freezes everything.',
      duration: 16000,
    },
  ],
  Scene,
});
