'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

const AWAIT = `def __await__(self):  # Future
    if not self.done():
        yield self   # → Task
    return self.result()`;

const SPIN = `async def noop():
    return 1

async def spin():              # ~0.5 s
    t0 = time.perf_counter()
    while time.perf_counter() - t0 < 0.5:
        await noop()

async def ticker():
    for i in range(3):
        print("tick", i, elapsed())
        await asyncio.sleep(0.1)`;

const CHAIN = [
  { id: 'loop', label: 'event loop', sub: 'runs a ready callback' },
  { id: 'step', label: 'Task step', sub: 'coro.send(None)' },
  { id: 'main', label: 'main()', sub: 'await fetch()' },
  { id: 'fetch', label: 'fetch()', sub: 'return await fut' },
  { id: 'fut', label: 'fut.__await__()', sub: 'yield self' },
];
const CY = [180, 270, 360, 450, 540];

function Scene() {
  const c = useLessonClock();
  if (c.at(7)) {
    return (
      <>
        <SceneTitle sub="cooperative: a task gives up the thread only voluntarily">An await that never yields</SceneTitle>
        <CodeBlock x={40} y={140} w={600} size="xs" lineH={30} title="starve.py — asyncio.gather(ticker(), spin())" code={SPIN} highlight={c.pick<number[]>({ 7: [6, 7], 8: [7], 9: [7] })} focus />
        <Label x={680} y={170} anchor="start" size="xs" tone="faint" show={c.at(8)}>
          stdout (measured)
        </Label>
        {['tick 0  0.00', 'tick 1  0.50', 'tick 2  0.60'].map((ln, i) => (
          <Label key={ln} x={680} y={210 + i * 38} anchor="start" size="sm" mono show={c.at(8)} delay={i * 0.2} tone={i === 1 ? 'danger' : 'ink'}>
            {ln}
          </Label>
        ))}
        <Box x={810} y={440} w={300} h={110} label="fix: yield inside" sub="await asyncio.sleep(0)" labelSize="sm" tone="success" fill="soft" show={c.at(9)} />
        <Timeline
          x={40}
          y={605}
          w={920}
          laneH={50}
          domain={[0, 0.7]}
          until={c.at(8) ? 0.7 : 0}
          show={c.at(8)}
          ticks={[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]}
          tickFormat={(v) => `${v.toFixed(1)}`}
          lanes={[
            { id: 'tk', label: 'ticker', segments: [{ start: 0, end: 0.01, tone: 'accent' }, { start: 0.1, end: 0.5, ghost: true, label: 'due at 0.1 s — not run' }, { start: 0.5, end: 0.51, tone: 'accent' }, { start: 0.6, end: 0.61, tone: 'accent' }] },
            { id: 'sp', label: 'spin', segments: [{ start: 0.01, end: 0.5, tone: 'danger', label: 'holds the thread' }] },
          ]}
        />
      </>
    );
  }
  const suspended = c.during(2, 4);
  const resumed = c.at(5);
  return (
    <>
      <SceneTitle sub="await on a pending future = yield to the Task">What await actually does</SceneTitle>
      {CHAIN.map((b, i) => (
        <Box
          key={b.id}
          x={240}
          y={CY[i]!}
          w={340}
          h={66}
          label={b.label}
          sub={i >= 2 && suspended ? `suspended: ${b.sub}` : b.sub}
          mono
          labelSize="sm"
          tone={i === 0 && c.during(3, 4) ? 'accent' : i === 4 && c.during(1, 2) ? 'accent' : i >= 2 && suspended ? 'muted' : 'ink'}
          fill={i === 0 && c.during(3, 4) ? 'soft' : 'surface'}
          show={i < 4 || c.at(1)}
          delay={i * 0.08}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[150, CY[i]! + 33]} to={[150, CY[i + 1]! - 33]} trim={[2, 4]} width="hair" show={i < 3 || c.at(1)} label={i === 1 ? 'send' : undefined} labelSize="xs" />
      ))}
      <Arrow from={[420, CY[4]!]} to={[420, CY[1]!]} bend={0.22} tone="accent" label="fut" labelSize="sm" labelOffset={-30} show={c.during(2, 4)} />
      <Arrow from={[420, CY[1]!]} to={[420, CY[4]!]} bend={-0.22} tone="success" label="result" labelSize="sm" labelOffset={30} show={resumed && !c.at(6)} />

      <CodeBlock x={550} y={150} w={420} size="xs" lineH={36} code={AWAIT} title="asyncio/futures.py (simplified)" highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 5: [4], 6: [3] })} focus={c.during(1, 6)} />
      <Box
        x={765}
        y={470}
        w={380}
        h={96}
        label={c.at(4) ? 'fut: done (result = data)' : 'fut: pending'}
        sub={c.at(3) ? 'callbacks: [task wake-up]' : 'callbacks: []'}
        mono
        labelSize="sm"
        tone={c.at(4) ? 'success' : 'warning'}
        fill="soft"
        show={c.at(1)}
        glow={c.during(3, 3)}
      />
      <Box x={765} y={620} w={380} h={80} label="fut.set_result(data)" sub="called by a selector callback" labelSize="sm" mono show={c.during(4, 5)} tone="success" />
      <Arrow from={[765, 585]} to={[765, 518]} tone="success" show={c.during(4, 4)} trim={[2, 4]} />
      <Label x={500} y={665} size="sm" tone="muted" wrap={900} show={c.at(6)}>
        Only an await that reaches a pending future (or a bare yield, like sleep(0)) gives the thread back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What await actually does',
  steps: [
    {
      caption: 'Here is a task mid-flight. The loop called the Task’s step, the step called `coro.send(None)` on `main`, and `main` is awaiting `fetch()`. Awaiting a **coroutine** just runs it on the same stack, like `yield from`.',
      notes: '`await x` calls x.__await__() and delegates to the resulting iterator exactly like `yield from`. Nothing is scheduled by awaiting a coroutine; it is a plain nested call that can suspend.',
    },
    { caption: 'Now `fetch` awaits a **Future** — a placeholder for data that hasn’t arrived yet, say bytes from a socket. Its `__await__` checks: not done? Then `yield self`.' },
    {
      caption: 'That `yield` travels **up** through every `await` in the chain. `fetch` and `main` are suspended with their frames intact, and the future pops out of `coro.send()` in the Task’s step.',
      duration: 8500,
    },
    {
      caption: 'The Task sees it was handed a future, attaches its wake-up with `fut.add_done_callback(...)`, and simply returns. The loop is free: it runs other callbacks, then sleeps in `select`.',
      notes: 'Pure-Python reference: Task.__step checks `getattr(result, "_asyncio_future_blocking", None)`, then `result.add_done_callback(self.__wakeup, context=self._context)`. In 3.12 this runs in C (_asyncio), with the same logic.',
    },
    { caption: 'Later, the socket becomes readable. A selector callback calls `fut.set_result(data)`. A finished future schedules all its callbacks with `call_soon` — so the task’s wake-up joins the ready queue.' },
    { caption: 'The wake-up calls `coro.send(None)` again. Execution resumes right after the `yield` inside `__await__`, which returns `self.result()` — and `data` flows down into `fetch`, then `main`.' },
    { caption: 'So there is exactly one way to give the thread back: an `await` chain that ends in a pending future (or a bare `yield`, which `asyncio.sleep(0)` uses). An `await` that never reaches one never switches.' },
    { caption: 'Test that. `spin` awaits `noop()` in a tight loop for half a second. `ticker` wants to print every 0.1 s. Both run under `gather`.' },
    {
      caption: '`tick 1` prints at **0.50 s**, not 0.10. `await noop()` returns without ever yielding to the loop, so `spin` held the thread the whole time. `await` is not a switch point by itself.',
      duration: 9500,
      checkpoint: {
        prompt: 'spin() calls `await noop()` in a loop for 0.5 s. When does ticker print tick 1?',
        options: ['≈ 0.10 s — every await lets others run', '≈ 0.50 s — after spin finishes', 'Never'],
        answer: 1,
        explanation: 'noop() completes without awaiting a pending future, so control never returns to the loop. The 0.1 s timer is due, but the loop doesn’t get to run until spin returns.',
      },
      notes: 'Measured with python3.12 on Linux: tick 0 0.00, tick 1 0.50, tick 2 0.60.',
    },
    { caption: 'The fix for a long-running loop is to yield explicitly: `await asyncio.sleep(0)` every so often hands the thread back for one pass. Or better: get the CPU work off the loop entirely — chapter 7.' },
  ],
  Scene,
});
