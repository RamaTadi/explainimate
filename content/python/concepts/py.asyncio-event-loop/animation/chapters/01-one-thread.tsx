'use client';
import { Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

const GREET = `async def greet(name):
    print("start", name)
    await asyncio.sleep(1)
    print("end", name)

async def main():`;

const SEQ = `${GREET}
    await greet("a")
    await greet("b")`;

const TASKS = `${GREET}
    t1 = asyncio.create_task(greet("a"))
    t2 = asyncio.create_task(greet("b"))
    await t1
    await t2`;

const ROADMAP = [
  { label: 'coroutine object', sub: 'a paused call' },
  { label: 'Task', sub: 'schedules it on the loop' },
  { label: 'event loop', sub: 'ready queue + selector' },
  { label: 'await', sub: 'yields to the loop' },
  { label: 'blocking call', sub: 'freezes everything' },
  { label: 'to_thread · TaskGroup', sub: 'escape hatches, structure' },
];

function Scene() {
  const c = useLessonClock();
  const tasks = c.at(3);
  const roadmap = c.at(7);
  const seqOut = c.pick<string[]>({ 0: [], 1: ['start a', 'end a'], 2: ['start a', 'end a', 'start b', 'end b'], 3: [] });
  const out = tasks ? (c.at(5) ? ['start a', 'start b', 'end a', 'end b'] : []) : seqOut;
  if (roadmap) {
    return (
      <>
        <SceneTitle sub="the rest of this lesson">How does one thread do that?</SceneTitle>
        {ROADMAP.map((r, i) => (
          <Box
            key={r.label}
            x={i % 2 === 0 ? 290 : 710}
            y={230 + Math.floor(i / 2) * 150}
            w={380}
            h={110}
            label={r.label}
            sub={r.sub}
            labelSize="sm"
            mono={i < 4}
            delay={i * 0.12}
            tone={i === 0 ? 'accent' : 'ink'}
          />
        ))}
        <Label x={500} y={680} size="sm" tone="muted" wrap={860}>
          Each box is a chapter. We start with the object that calling an async function gives you.
        </Label>
      </>
    );
  }
  return (
    <>
      <SceneTitle sub="CPython 3.12 · asyncio">Two waits, one thread</SceneTitle>
      <CodeBlock
        x={60}
        y={140}
        w={560}
        size="xs"
        lineH={34}
        title="greet.py"
        code={tasks ? TASKS : SEQ}
        highlight={c.pick<number[]>({ 0: [], 1: [7], 2: [8], 3: [7, 8], 4: [9, 10], 6: [] })}
        focus={c.during(1, 4)}
      />
      <Label x={670} y={160} anchor="start" size="xs" tone="faint">
        stdout
      </Label>
      {out.map((ln, i) => (
        <Label key={`${tasks ? 't' : 's'}-${ln}`} x={670} y={200 + i * 38} anchor="start" size="sm" mono delay={i * 0.15} tone={tasks && i === 1 ? 'accent' : 'ink'}>
          {ln}
        </Label>
      ))}
      {!tasks && (
        <Timeline
          key="seq"
          x={60}
          y={580}
          w={880}
          laneH={56}
          domain={[0, 2.2]}
          until={c.pick({ 0: 0, 1: 1.06, 2: 2.2 })}
          ticks={[0, 0.5, 1, 1.5, 2]}
          tickFormat={(v) => `${v} s`}
          show={c.at(1)}
          lanes={[
            { id: 'sa', label: 'greet a', segments: [{ start: 0, end: 0.04, tone: 'accent' }, { start: 0.04, end: 1, ghost: true, label: 'sleeping 1 s' }, { start: 1, end: 1.04, tone: 'accent' }] },
            { id: 'sb', label: 'greet b', segments: [{ start: 1.04, end: 1.08, tone: 'accent' }, { start: 1.08, end: 2.04, ghost: true, label: 'sleeping 1 s' }, { start: 2.04, end: 2.08, tone: 'accent' }] },
          ]}
        />
      )}
      {tasks && (
        <Timeline
          key="tasks"
          x={60}
          y={580}
          w={880}
          laneH={56}
          domain={[0, 2.2]}
          until={c.at(4) ? 2.2 : 0}
          ticks={[0, 0.5, 1, 1.5, 2]}
          tickFormat={(v) => `${v} s`}
          show={c.at(4)}
          lanes={[
            { id: 'ta', label: 'task t1', segments: [{ start: 0, end: 0.04, tone: 'accent' }, { start: 0.04, end: 1, ghost: true, label: 'sleeping 1 s' }, { start: 1, end: 1.04, tone: 'accent' }] },
            { id: 'tb', label: 'task t2', segments: [{ start: 0.04, end: 0.08, tone: 'info' }, { start: 0.08, end: 1.04, ghost: true, label: 'sleeping 1 s' }, { start: 1.04, end: 1.08, tone: 'info' }] },
          ]}
        />
      )}
      <Box x={810} y={460} w={260} h={80} label={tasks ? 'total ≈ 1.0 s' : 'total ≈ 2.0 s'} mono labelSize="md" show={tasks ? c.at(4) : c.at(2)} tone={tasks ? 'success' : 'ink'} fill="soft" glow={c.during(4, 4)} />
      <Label x={810} y={520} size="xs" tone="faint" show={c.at(6)}>
        1 OS thread · no locks
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two waits, one thread',
  steps: [
    {
      caption: 'A web server may hold 10,000 open connections, each mostly **waiting** on the network. One thread per connection is expensive. asyncio handles them all on **one thread**. Here is the smallest version of that trick.',
    },
    {
      caption: '`main` awaits `greet("a")`. It prints `start a`, sleeps one second, prints `end a`. The blocks on the timeline are the tiny moments of real CPU work; the dashed part is waiting.',
      notes: 'Timeline proportions are illustrative: the printing takes microseconds, not 40 ms. Measured with python3.12: the sequential version takes 2.0 s, the task version 1.0 s.',
    },
    { caption: 'Only then does it await `greet("b")`. Awaiting one coroutine after another runs them **one after another**: total ≈ 2 seconds, even though the thread was idle almost the whole time.' },
    { caption: 'Change one thing: wrap each coroutine in `asyncio.create_task(...)` first, then await the two tasks. Same `greet`, same one second of sleeping each.' },
    {
      caption: 'Both sleeps **overlap**: total ≈ 1 second. Neither task blocks the other while it waits, yet there is still only one thread.',
      duration: 8000,
      checkpoint: {
        prompt: 'Both greetings are now created as tasks before either is awaited. How long does main take?',
        options: ['≈ 2.0 s — same as before', '≈ 1.0 s — the waits overlap', '≈ 0.5 s — two tasks split the second'],
        answer: 1,
        explanation: 'Each task sleeps for one second, but they sleep at the same time. The total is the longest wait, not the sum.',
      },
    },
    { caption: 'Look at the output order: `start a`, **`start b`**, `end a`, `end b`. While task 1 was sleeping, the thread went off and ran task 2.' },
    { caption: 'No threads were started and no locks were needed. Something switched between the tasks at exactly the `await` lines. That something is the **event loop**.' },
    { caption: 'To see how, we need six pieces: the coroutine object, the Task, the loop’s ready queue and selector, what `await` really does, why a blocking call ruins it, and the tools that fix and structure it.' },
  ],
  Scene,
});
