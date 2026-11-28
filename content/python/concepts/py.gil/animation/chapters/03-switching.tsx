'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const until = c.pick({ 0: 0, 1: 5, 2: 5, 3: 5.4, 4: 10.4, 5: 15.8, 7: 21 });
  return (
    <>
      <SceneTitle sub="sys.getswitchinterval() → 0.005">Handing off: the switch interval</SceneTitle>
      <Timeline
        x={60}
        y={170}
        w={880}
        laneH={78}
        domain={[0, 21]}
        until={until}
        cursor={c.at(1) ? until : undefined}
        ticks={[0, 5, 10, 15, 20]}
        tickFormat={(v) => `${v} ms`}
        lanes={[
          { id: 'a', label: 'T1 (CPU)', segments: [{ start: 0, end: 5.4, tone: 'accent', label: 'holds GIL' }, { start: 5.4, end: 10.4, ghost: true, label: 'waits' }, { start: 10.4, end: 15.8, tone: 'accent', label: 'holds GIL' }, { start: 15.8, end: 21, ghost: true, label: 'waits' }] },
          { id: 'b', label: 'T2 (CPU)', segments: [{ start: 0, end: 5.4, ghost: true, label: 'waits' }, { start: 5.4, end: 10.4, tone: 'info', label: 'holds GIL' }, { start: 10.4, end: 15.8, ghost: true, label: 'waits' }, { start: 15.8, end: 21, tone: 'info', label: 'holds GIL' }] },
        ]}
      />
      <Box x={290} y={470} w={360} h={90} label="1. T2 waits ≤ 5 ms" sub="timed wait on a condition variable" show={c.during(2, 6)} tone={c.during(2, 2) ? 'accent' : 'ink'} labelSize="sm" />
      <Box x={710} y={470} w={360} h={90} label="2. sets drop request" sub="eval_breaker flag on T1" show={c.during(3, 6)} tone={c.during(3, 3) ? 'accent' : 'ink'} labelSize="sm" />
      <Box x={290} y={600} w={360} h={90} label="3. T1 notices at a safe point" sub="loop back-edge / function entry" show={c.during(3, 6)} tone={c.during(3, 3) ? 'accent' : 'ink'} labelSize="sm" delay={0.15} />
      <Box x={710} y={600} w={360} h={90} label="4. T1 releases, T2 acquires" sub="forced switch: T1 can’t grab it back" show={c.during(3, 6)} tone={c.during(3, 3) ? 'accent' : 'ink'} labelSize="sm" delay={0.3} />
      {c.at(7) && <CodeBlock x={160} y={470} w={680} code={`import sys\nsys.getswitchinterval()     # 0.005\nsys.setswitchinterval(0.001)  # rarely a good idea`} lineNumbers={false} />}
      <Callout at={[500, 700]} text="Not after every bytecode: CPython only checks the drop request at specific safe points." show={c.during(5, 6)} width={700} />
      <Label x={500} y={140} size="xs" tone="faint" show={c.at(1)}>
        two CPU-bound threads
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Handing off: the switch interval',
  steps: [
    { caption: 'Two CPU-bound threads, T1 and T2. Neither ever blocks on I/O. So how does T2 ever get a turn? CPython uses a **switch interval**.' },
    { caption: 'T1 holds the GIL and runs. T2 wants it, so it does a **timed wait** — by default up to `sys.getswitchinterval()` = **5 ms**.' },
    { caption: 'If T1 has not released the GIL by itself within those 5 ms, T2 stops waiting politely…' },
    {
      caption: '…and sets a **drop request** flag. T1 checks this “eval breaker” flag at safe points in the bytecode loop, releases the GIL, and T2 acquires it.',
      notes: 'CPython 3.2+ “new GIL” (Antoine Pitrou). The waiting thread does a timed wait of the switch interval, then sets gil_drop_request; the running thread drops the GIL at its next eval-breaker check. FORCE_SWITCHING makes the releasing thread wait until another thread has actually taken the GIL.',
    },
    { caption: 'Now T1 is the one waiting. After ~5 ms it sets the flag in turn, and the GIL comes back. The two threads take turns in slices of roughly the switch interval.' },
    {
      caption: 'Precision matters here: the check is **not** between every bytecode. CPython looks at the flag at specific points — notably loop back-edges and function entries — so a slice can run a bit past 5 ms.',
      checkpoint: {
        prompt: 'T1 is in the middle of a single long C call — say, sorting a huge list with `list.sort()`. T2 has set the drop request. When does T1 release the GIL?',
        options: ['Immediately — the flag interrupts it', 'When the C call returns and the bytecode loop reaches its next check', 'After exactly 5 ms'],
        answer: 1,
        explanation: 'The flag is only checked by the bytecode loop. A long C call that does not release the GIL itself holds it until it returns — which is why one slow C call can stall every other thread.',
      },
    },
    { caption: 'So the switch interval is a target, not a guarantee. A long C function that doesn’t release the GIL can starve every other thread until it returns.' },
    { caption: 'You can read and change it with `sys.setswitchinterval`. Lowering it means more handoffs and more overhead; it rarely helps. The real fix for CPU-bound work is elsewhere — chapter 6.' },
  ],
  Scene,
});
