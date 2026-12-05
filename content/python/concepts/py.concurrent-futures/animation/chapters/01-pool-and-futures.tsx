'use client';
import { Arrow, Box, Label, Queue, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { QueueItem, Tone } from '@/lesson';

const task = (n: number): QueueItem => ({ id: `t${n}`, label: `fetch(${n})` });
const WORKER_X = [300, 500, 700];
const FUTURE_X = [200, 400, 600, 800];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const errorStep = s === 6;
  const pool = !summary && !errorStep && c.at(1);

  const line = c.pick<QueueItem[]>({ 0: [], 2: [task(1), task(2), task(3), task(4)], 3: [task(4)], 4: [] });
  const work = c.pick<string[]>({ 0: ['idle', 'idle', 'idle'], 3: ['fetch(1)', 'fetch(2)', 'fetch(3)'], 4: ['fetch(4)', 'fetch(2)', 'fetch(3)'], 5: ['idle', 'idle', 'idle'] });
  const futs = c.pick<(string | null)[]>({ 0: [null, null, null, null], 2: ['pending', 'pending', 'pending', 'pending'], 4: ['10', 'pending', 'pending', 'pending'], 5: ['10', '20', '30', '40'] });
  const procs = s === 7;
  const call = c.pick<string>({ 1: 'pool = ThreadPoolExecutor(max_workers=3)', 2: 'f1 = pool.submit(fetch, 1)  … f4', 3: 'free workers take tasks from the front', 4: 'f1.result()  →  10', 5: 'f4.result() waits, then  →  40', 7: 'pool = ProcessPoolExecutor(max_workers=3)' });
  const futTone = (v: string | null): Tone => (v === 'pending' ? 'faint' : 'success');

  return (
    <>
      <SceneTitle sub="submit a task, get a future back at once">Executors and futures</SceneTitle>

      <Queue items={line} x={212} y={245} slot={140} capacity={4} label="tasks waiting" show={pool} />
      <Arrow from={[290, 331]} to={[300, 393]} tone="muted" show={pool && (s === 3 || s === 4)} />

      {WORKER_X.map((x, i) => (
        <Box key={x} x={x} y={445} w={180} h={96} label={procs ? `process ${i + 1}` : `worker ${i + 1}`} sub={work[i]} mono tone={procs ? 'info' : work[i] === 'idle' ? 'muted' : 'accent'} glow={procs} show={pool} delay={i * 0.08} />
      ))}
      <Label x={500} y={521} size="xs" tone="faint" show={pool}>
        {procs ? 'same code, but each worker is a process with its own GIL' : 'the pool: workers are created once and reused'}
      </Label>

      {FUTURE_X.map((x, i) => (
        <Box key={x} x={x} y={600} w={170} h={80} label={`f${i + 1}`} sub={futs[i] ?? ''} mono tone={futTone(futs[i] ?? null)} dashed={futs[i] === 'pending'} fill={futs[i] && futs[i] !== 'pending' ? 'soft' : 'surface'} glow={(s === 4 && i === 0) || (s === 5 && i === 3)} show={pool && futs[i] !== null && !procs} delay={s === 2 ? i * 0.1 : 0} />
      ))}
      <Label x={40} y={545} size="xs" tone="faint" anchor="start" show={pool && c.at(2) && !procs}>
        futures
      </Label>

      <Label x={500} y={700} size="sm" mono weight={620} tone="accent" wrap={920} show={pool}>
        {call}
      </Label>

      {FUTURE_X.map((x, i) => (
        <Box key={`intro${x}`} x={x} y={380} w={170} h={80} label={`fetch(${i + 1})`} mono tone="muted" show={s === 0} delay={i * 0.1} />
      ))}
      <Label x={500} y={480} size="sm" tone="muted" show={s === 0}>
        four slow tasks, each waits about a second
      </Label>

      {/* errors travel through the future */}
      <Box x={500} y={300} w={460} h={110} label="f = pool.submit(boom)" sub="boom() raised ValueError" mono tone="danger" fill="soft" show={errorStep} />
      <Arrow from={[500, 360]} to={[500, 450]} tone="danger" show={errorStep} />
      <Box x={500} y={500} w={460} h={90} label="f.result()" sub="raises ValueError here" mono tone="danger" glow show={errorStep} />
      <Label x={500} y={620} size="sm" tone="muted" wrap={800} show={errorStep}>
        the error is stored in the future, not lost in the worker
      </Label>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        A pool, a line, and futures
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        submit() returns a future at once; result() waits for the value
      </Label>
      <Label x={500} y={450} size="md" tone="info" wrap={820} show={summary} delay={0.4}>
        threads for waiting work, processes for CPU-heavy work
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        map() keeps input order; with waits for all tasks
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A pool hands back futures',
  steps: [
    { caption: 'You have four slow tasks, say four network calls. Making and joining a thread for each by hand is fiddly. An **executor** does it for you.' },
    { caption: '`ThreadPoolExecutor(max_workers=3)` creates a **pool**: three worker threads that wait for work and are **reused** for every task.' },
    { caption: 'Each `pool.submit(fetch, n)` puts a task in the **line** and returns **immediately** with a **future**: an empty placeholder for a result that does not exist yet.', duration: 9500 },
    { caption: 'Free workers take tasks from the front of the line. Three run at once; `fetch(4)` waits, because every worker is busy.' },
    { caption: '`fetch(1)` finishes. Its worker puts `10` into future `f1`, then takes `fetch(4)` from the line. `f1.result()` now returns `10` straight away.', duration: 9500 },
    {
      caption: 'All tasks finish and every future fills. `f4.result()` simply **waited** until its value arrived.',
      checkpoint: {
        prompt: 'You call f4.result() while fetch(4) is still running. What happens?',
        options: ['It returns None', 'It raises an error because the task is not done', 'It waits until fetch(4) finishes, then returns 40'],
        answer: 2,
        explanation: 'result() blocks until the future is filled, then returns the value.',
      },
    },
    { caption: 'If a task raises an error, the future stores it. Calling `result()` raises **that same error** in your code, so failures are not silently lost.', duration: 8000 },
    { caption: 'Swap in `ProcessPoolExecutor` and nothing else changes, except each worker is now a **process** with its own GIL. Use it for CPU-heavy work; threads for work that mostly waits.', duration: 10000 },
    { caption: 'Remember: an executor keeps reusable workers. `submit` returns a future at once; `result()` waits for the value or re-raises the error. `map` keeps input order.', duration: 9000 },
  ],
  Scene,
});
