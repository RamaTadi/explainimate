'use client';
import { BarChart, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const cpu = c.at(5);
  return (
    <>
      <SceneTitle sub="blocking calls release the GIL">I/O overlaps, CPU doesn’t</SceneTitle>
      {!cpu && (
        <>
          <Timeline
            x={60}
            y={170}
            w={880}
            laneH={70}
            domain={[0, 110]}
            until={c.pick({ 0: 0, 1: 8, 2: 110 })}
            ticks={[0, 25, 50, 75, 100]}
            tickFormat={(v) => `${v} ms`}
            lanes={[
              { id: '1', label: 'fetch #1', segments: [{ start: 0, end: 2, tone: 'accent' }, { start: 2, end: 100, ghost: true, label: 'waiting on socket (GIL released)' }, { start: 100, end: 102, tone: 'accent' }] },
              { id: '2', label: 'fetch #2', segments: [{ start: 2, end: 4, tone: 'accent' }, { start: 4, end: 102, ghost: true, label: 'waiting on socket (GIL released)' }, { start: 102, end: 104, tone: 'accent' }] },
              { id: '3', label: 'fetch #3', segments: [{ start: 4, end: 6, tone: 'accent' }, { start: 6, end: 104, ghost: true, label: 'waiting on socket (GIL released)' }, { start: 104, end: 106, tone: 'accent' }] },
            ]}
          />
          <Label x={500} y={480} size="md" show={c.at(3)}>
            3 requests × 100 ms ≈ 106 ms total, not 300 ms
          </Label>
          <Label x={500} y={540} size="sm" tone="muted" show={c.at(4)} wrap={800}>
            socket.recv, file reads, time.sleep, many DB drivers: Py_BEGIN_ALLOW_THREADS … syscall … Py_END_ALLOW_THREADS
          </Label>
        </>
      )}
      {cpu && (
        <>
          <CodeBlock x={60} y={140} w={430} size="xs" lineH={34} code={`def count(n):\n    while n > 0:\n        n -= 1\n\n# 2 threads × count(50_000_000)\n# vs. count twice in a row`} lineNumbers={false} />
          <BarChart
            x={540}
            y={190}
            w={400}
            h={300}
            max={5}
            yLabel="wall time (illustrative)"
            format={(v) => `${v.toFixed(1)} s`}
            bars={[
              { label: 'sequential', value: c.at(6) ? 4.0 : 0 },
              { label: '2 threads', value: c.at(7) ? 4.2 : 0, tone: 'accent' },
              { label: '2 processes', value: c.at(9) ? 2.1 : 0, tone: 'success' },
            ]}
          />
          <Label x={500} y={640} size="sm" tone="muted" show={c.at(8)} wrap={860}>
            Same total work, one GIL: no speedup — often slightly slower from contention and handoffs.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'I/O overlaps, CPU doesn’t',
  steps: [
    { caption: 'Three threads each fetch a URL that takes about 100 ms to respond. Does the GIL make them wait in line?' },
    { caption: 'Each thread runs a little Python to build its request — holding the GIL — then calls into the socket layer…' },
    { caption: '…and **releases the GIL before blocking**. While a thread waits on the network, it is not executing Python, so it doesn’t need the token.' },
    { caption: 'All three waits overlap. Total ≈ 106 ms instead of ≈ 300 ms. For **I/O-bound** work, threads genuinely help, GIL or not.' },
    { caption: 'C code releases the GIL with the `Py_BEGIN_ALLOW_THREADS` / `Py_END_ALLOW_THREADS` macros around blocking system calls. The standard library does this for sockets, files, `time.sleep` and more.' },
    { caption: 'Now a **CPU-bound** job: a pure-Python countdown loop. No I/O at all — every step is bytecode that needs the GIL.' },
    { caption: 'Run it twice in a row: call that the baseline.', notes: 'Times are illustrative of the typical shape on a multi-core machine with CPython 3.12; exact numbers depend on hardware.' },
    {
      caption: 'Run it in two threads at once. Same total work…',
      checkpoint: {
        prompt: 'Two threads each run the countdown at the same time, on a 4-core machine. Compared with running both sequentially, the threaded version is…',
        options: ['About 2× faster', 'About the same — often slightly slower', 'Twice as slow'],
        answer: 1,
        explanation: 'Only one thread runs bytecode at a time, so the work is serialized. Handoffs and lock contention usually add a little overhead.',
      },
    },
    { caption: '…no faster. Often a little slower, because of GIL contention and handoffs. Threads interleave the work; they don’t parallelize it.' },
    { caption: 'Two **processes** — each with its own interpreter and its own GIL — do run in parallel: roughly half the time. That trade-off is the first escape hatch.' },
  ],
  Scene,
});
