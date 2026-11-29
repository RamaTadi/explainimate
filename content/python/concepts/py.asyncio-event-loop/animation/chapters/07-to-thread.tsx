'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock } from '@/lesson';

const BETTER = `async def better():
    await asyncio.sleep(0.1)
    await asyncio.to_thread(time.sleep, 1)
    print("done", elapsed())`;

const PROCS = `def crunch(n):            # pure Python, CPU-bound
    return sum(i * i for i in range(n))

async def main():
    loop = asyncio.get_running_loop()
    with ProcessPoolExecutor() as pool:
        r = await loop.run_in_executor(pool, crunch, 10**7)`;

function Scene() {
  const c = useLessonClock();
  if (c.at(6)) {
    return (
      <>
        <SceneTitle sub="CPU-bound pure Python: a process has its own GIL">Escape hatches: processes for CPU</SceneTitle>
        {c.during(6, 6) && <CodeBlock x={40} y={150} w={920} size="xs" lineH={38} code={PROCS} title="cpu.py" highlight={[7]} focus />}
        {c.during(6, 6) && (
          <Label x={500} y={540} size="sm" tone="muted" wrap={860}>
            Arguments and results are pickled between processes, so crunch must be importable at module level and the data small enough to copy.
          </Label>
        )}
        {c.at(7) && (
          <Table
            x={20}
            y={190}
            columns={['work', 'runs on', 'call']}
            colW={[330, 190, 440]}
            rowH={60}
            rows={[
              ['async-native I/O', 'loop thread', 'await client.get(...)'],
              ['blocking I/O, sync lib', 'thread pool', 'await asyncio.to_thread(f)'],
              ['C code that drops GIL', 'thread pool', 'await asyncio.to_thread(f)'],
              ['pure-Python CPU', 'process pool', 'loop.run_in_executor(pool, f)'],
            ]}
            highlightRows={c.at(8) ? {} : { 1: 'accent', 3: 'success' }}
            label="where should this work run?"
          />
        )}
        <Box x={500} y={620} w={900} h={90} label="from other threads, touch the loop only via" sub="loop.call_soon_threadsafe(cb)  ·  asyncio.run_coroutine_threadsafe(coro, loop)" labelSize="sm" tone="warning" fill="soft" show={c.at(8)} />
      </>
    );
  }
  const out = c.pick<string[]>({ 0: [], 3: ['tick 0  0.0', 'tick 1  0.5', 'tick 2  1.0', 'done    1.1'] });
  return (
    <>
      <SceneTitle sub="asyncio.to_thread (3.9+) = loop.run_in_executor(None, …)">Escape hatches: to_thread and executors</SceneTitle>
      <CodeBlock x={40} y={140} w={570} size="xs" lineH={34} title="same tick() as before, plus:" code={BETTER} highlight={c.pick<number[]>({ 0: [3], 3: [4], 4: [3], 5: [] })} focus={c.during(0, 4)} />
      <Label x={660} y={160} anchor="start" size="xs" tone="faint" show={c.at(3)}>
        stdout (measured)
      </Label>
      {out.map((ln, i) => (
        <Label key={ln} x={660} y={200 + i * 36} anchor="start" size="sm" mono delay={i * 0.15} tone={i === 1 ? 'success' : 'ink'}>
          {ln}
        </Label>
      ))}

      <Box x={230} y={440} w={360} h={84} label="loop thread" sub={c.during(2, 2) ? 'better() parked · in select' : 'runs tasks + select'} mono labelSize="sm" show={c.at(1)} tone="accent" fill={c.during(2, 2) ? 'soft' : 'surface'} />
      <Box x={770} y={440} w={360} h={84} label="worker thread" sub="pool thread: time.sleep(1)" mono labelSize="sm" show={c.at(1)} tone="info" fill={c.during(1, 4) ? 'soft' : 'surface'} delay={0.15} />
      <Arrow from={[410, 420]} to={[590, 420]} tone="info" label="submit(func)" labelSize="xs" show={c.at(1)} trim={[4, 6]} />
      <Arrow from={[590, 462]} to={[410, 462]} tone="success" show={c.at(4)} trim={[4, 6]} />
      <Label x={500} y={512} size="xs" tone="success" show={c.during(4, 4)}>
        result: call_soon_threadsafe + a byte on the self-pipe wakes select()
      </Label>
      <Label x={500} y={512} size="xs" tone="muted" show={c.during(5, 5)} wrap={820}>
        time.sleep and blocking I/O release the GIL, so the loop thread keeps running Python.
      </Label>

      <Timeline
        x={40}
        y={560}
        w={920}
        laneH={46}
        domain={[0, 1.3]}
        until={c.at(3) ? 1.3 : 0}
        show={c.at(3)}
        ticks={[0, 0.5, 1]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          { id: 'tick', label: 'tick', segments: [{ start: 0, end: 0.01, tone: 'accent' }, { start: 0.5, end: 0.51, tone: 'accent' }, { start: 1.0, end: 1.01, tone: 'accent' }] },
          { id: 'loop', label: 'loop thr', segments: [{ start: 0.01, end: 1.1, ghost: true, label: 'free: select + other tasks' }] },
          { id: 'work', label: 'worker', segments: [{ start: 0.1, end: 1.1, tone: 'info', label: 'time.sleep(1)' }] },
        ]}
      />
    </>
  );
}

export default defineChapter({
  title: 'Escape hatches: to_thread and executors',
  steps: [
    { caption: 'Same program, one change: instead of calling `time.sleep(1)` directly, `bad` — now `better` — awaits `asyncio.to_thread(time.sleep, 1)`.' },
    {
      caption: '`to_thread` hands the function to the loop’s **default executor**, a `ThreadPoolExecutor`. A worker thread runs the blocking call; the loop thread does not.',
      notes: 'Lib/asyncio/threads.py (3.12): to_thread copies the current contextvars context and calls loop.run_in_executor(None, functools.partial(ctx.run, func, *args, **kwargs)). The default ThreadPoolExecutor has max_workers = min(32, os.cpu_count() + 4).',
    },
    { caption: 'What `better` awaits is an asyncio future wrapping the executor’s `concurrent.futures.Future`. It is pending, so `better` suspends the normal way, and the loop goes back to `select` and other tasks.' },
    {
      caption: 'The ticks are back on time: 0.0, 0.5, 1.0 — and `done` prints at 1.1. The second of sleeping happened on another thread.',
      duration: 8500,
      checkpoint: {
        prompt: 'With time.sleep(1) moved into asyncio.to_thread, when does tick 1 print?',
        options: ['≈ 0.5 s — the loop is free', '≈ 1.1 s — same as before', 'It depends on the GIL switch interval'],
        answer: 0,
        explanation: 'The loop thread only awaits a future; the blocking sleep runs in a worker thread (and releases the GIL while it sleeps), so timers keep firing.',
      },
      notes: 'Measured with python3.12 on Linux: tick 0 0.0, tick 1 0.5, tick 2 1.0, done 1.1.',
    },
    {
      caption: 'How does the result get back? The worker finishes and calls `loop.call_soon_threadsafe(...)`, which queues the callback **and** writes a byte to the loop’s self-pipe, so a sleeping `select` wakes up at once.',
      notes: 'BaseEventLoop.call_soon_threadsafe appends the handle and calls self._write_to_self(); the selector loop watches the read end of that socketpair. run_in_executor uses futures.wrap_future, whose copy-state callback goes through call_soon_threadsafe.',
    },
    { caption: 'Threads work here because blocking calls **release the GIL**. C code that releases it — `hashlib` on big inputs, `zlib`, NumPy — is fine too. But pure-Python CPU work in a thread gains nothing: it competes with the loop thread for the one GIL.' },
    {
      caption: 'For pure-Python CPU work, pass a `ProcessPoolExecutor` to `loop.run_in_executor`. Each worker process has its own interpreter and GIL, so the work runs in parallel while the loop stays responsive.',
      notes: 'Arguments and return values are pickled; the function must be importable (module level), and process start-up costs tens of milliseconds, so it pays off only for substantial work. Free-threaded 3.13t/3.14t builds change the thread-vs-process trade-off; not covered here.',
    },
    { caption: 'The decision in one table: async-native I/O stays on the loop; blocking libraries and GIL-releasing C code go to a thread with `to_thread`; pure-Python CPU work goes to a process pool.' },
    {
      caption: 'One rule when threads are involved: the loop is **not thread-safe**. From another thread, only use `loop.call_soon_threadsafe` or `asyncio.run_coroutine_threadsafe` to talk to it.',
      notes: 'asyncio docs, “Concurrency and Multithreading”: almost all asyncio objects are not thread safe; call_soon_threadsafe and run_coroutine_threadsafe are the supported entry points from other threads.',
    },
  ],
  Scene,
});
