'use client';
import { Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane } from '@/lesson';

const BAD = `async def slow():
    time.sleep(2)            # blocks!

async def main():
    await asyncio.gather(tick(), slow())`;

const ASYNC_FIX = `async def slow():
    await asyncio.sleep(2)   # async version`;

const THREAD_FIX = `async def slow():
    await asyncio.to_thread(time.sleep, 2)`;

const CPU_FIX = `loop = asyncio.get_running_loop()
with ProcessPoolExecutor() as pool:
    await loop.run_in_executor(pool, crunch, n)`;

const tick = (t: number) => ({ start: t, end: t + 0.2, tone: 'accent' as const, label: 'tick' });

const LANES = {
  bad: [
    { id: 'tick', label: 'tick task', segments: [tick(0), { start: 0.2, end: 2.2, ghost: true, label: 'stuck' }, tick(2.2), tick(2.7)] },
    { id: 'slow', label: 'slow task', segments: [{ start: 0.2, end: 2.2, tone: 'danger', label: 'time.sleep(2)' }] },
  ],
  good: [
    { id: 'tick', label: 'tick task', segments: [tick(0), tick(0.5), tick(1)] },
    { id: 'slow', label: 'slow task', segments: [{ start: 0.2, end: 2.2, ghost: true, label: 'awaiting' }] },
    { id: 'helper', label: 'helper thread', segments: [{ start: 0.2, end: 2.2, tone: 'info', label: 'time.sleep(2)' }] },
  ],
} satisfies Record<string, Lane[]>;

const HIDDEN = ['time.sleep(...)', 'requests.get(...)', 'big file reads', 'long computing loops'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const badTl = c.during(1, 3);
  const goodTl = s === 6;

  const code = c.pick<string>({ 0: BAD, 5: ASYNC_FIX, 6: THREAD_FIX, 7: CPU_FIX });
  const hl = c.pick<number[]>({ 0: [5], 1: [5], 2: [2], 4: [2], 5: [2], 6: [2], 7: [3] });
  const until = c.pick<number>({ 1: 0.2, 2: 2.2, 3: 3 });

  return (
    <>
      <SceneTitle sub="tasks switch only at await">Never block the loop</SceneTitle>

      <CodeBlock key={code} x={40} y={140} w={730} lineH={40} code={code} lineNumbers={false} highlight={hl} focus show={!summary} />

      <Box x={880} y={240} w={200} h={140} label="tick task" sub="every 0.5 s" mono tone="accent" show={s === 0} />

      {/* hidden blocking calls */}
      <Box x={500} y={530} w={560} h={250} tone="danger" show={s === 4}>
        <Label y={-90} size="sm" weight={650} tone="danger">
          blocking calls that never await
        </Label>
        {HIDDEN.map((h, i) => (
          <Label key={h} y={-35 + i * 42} size="sm" mono>
            {h}
          </Label>
        ))}
      </Box>

      <Timeline key="bad" lanes={LANES.bad} x={40} y={420} w={920} laneH={78} labelW={210} domain={[0, 3]} until={until} ticks={[0, 0.5, 1, 1.5, 2, 2.5, 3]} tickFormat={(v) => `${v} s`} show={badTl} />
      <Timeline key="good" lanes={LANES.good} x={40} y={385} w={920} laneH={78} labelW={210} domain={[0, 3]} ticks={[0, 0.5, 1, 1.5, 2, 2.5, 3]} tickFormat={(v) => `${v} s`} show={goodTl} />

      <Label x={500} y={680} size="sm" weight={620} tone="muted" show={s === 1}>
        tick prints, then awaits: the loop switches to slow
      </Label>
      <Label x={500} y={680} size="sm" weight={620} tone="danger" show={s === 2}>
        time.sleep never awaits: the loop is frozen
      </Label>
      <Label x={500} y={680} size="sm" weight={620} tone="danger" show={s === 3}>
        tick should print at 0.5 s but prints after 2 s
      </Label>
      <Label x={500} y={360} size="sm" weight={620} tone="success" show={s === 5}>
        pauses only this task; the loop keeps running others
      </Label>
      <Label x={500} y={700} size="sm" weight={620} tone="success" show={goodTl}>
        the helper thread waits; the loop stays free, so tick stays on time
      </Label>
      <Label x={500} y={360} size="sm" weight={620} tone="info" wrap={880} show={s === 7}>
        heavy computing runs in another process; the coroutine just awaits it
      </Label>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        One thread, so never block it
      </Label>
      <Label x={500} y={350} size="md" tone="danger" wrap={820} show={summary} delay={0.2}>
        a call that never awaits freezes every task
      </Label>
      <Label x={500} y={450} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        async libraries, or asyncio.to_thread for blocking calls
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        CPU-heavy work goes to a process pool
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One blocking call freezes everyone',
  steps: [
    { caption: 'Two tasks run on one event loop. `tick` prints every half second. `slow` calls `time.sleep(2)`, a normal **blocking** call: it holds the thread while it waits.', duration: 9000 },
    { caption: '`tick` prints and then awaits `asyncio.sleep(0.5)`. Its `await` hands the thread back, and the loop runs `slow`.' },
    {
      caption: '`time.sleep(2)` **never awaits**. It holds the one thread for 2 seconds, so the loop cannot run `tick`. The whole loop is **frozen**.',
      duration: 9000,
      checkpoint: {
        prompt: 'slow() calls time.sleep(2). tick() wants to print again at 0.5 s. When does it actually print?',
        options: ['At 0.5 s, on time', 'At about 2 s, after the sleep ends', 'Never'],
        answer: 1,
        explanation: 'The loop can only switch tasks at an await. time.sleep blocks the only thread, so tick waits until it returns.',
      },
    },
    { caption: 'Only when `time.sleep` returns can the loop run `tick` again, 1.5 seconds late. In a web server, every user would have waited.', duration: 8000 },
    { caption: 'Many calls block like this: `time.sleep`, non-async network libraries such as `requests`, big file reads, and long loops of computing.' },
    { caption: '**Fix 1:** use the async version. `await asyncio.sleep(2)` pauses only this task; the loop keeps running the others. Use async libraries for network and databases.', duration: 8500 },
    { caption: '**Fix 2:** if there is no async version, use `await asyncio.to_thread(time.sleep, 2)`. The blocking call runs in a **helper thread**; the coroutine awaits, so the loop stays free and `tick` stays on time.', duration: 10500 },
    { caption: '**Fix 3:** heavy computing would still hold the GIL in a thread. Send it to a **process pool** with `run_in_executor` and await the result.', duration: 8500 },
    { caption: 'Remember: asyncio tasks switch only at `await`, so one blocking call freezes them all. Use async libraries, `asyncio.to_thread` for blocking calls, and processes for heavy computing.', duration: 9500 },
  ],
  Scene,
});
