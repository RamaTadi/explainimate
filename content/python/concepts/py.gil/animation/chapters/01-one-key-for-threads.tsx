'use client';
import { Box, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane } from '@/lesson';

const LANES = {
  cpu: [
    { id: 'a', label: 'thread A', segments: [{ start: 0, end: 3, tone: 'accent', label: 'computing' }] },
    { id: 'b', label: 'thread B', segments: [{ start: 0, end: 3, ghost: true, label: 'waits for GIL' }, { start: 3, end: 6, tone: 'accent', label: 'computing' }] },
  ],
  io: [
    { id: 'a', label: 'thread A', segments: [{ start: 0, end: 1, tone: 'accent', label: 'run' }, { start: 1, end: 4, tone: 'info', label: 'network' }] },
    { id: 'b', label: 'thread B', segments: [{ start: 0, end: 1, ghost: true }, { start: 1, end: 2, tone: 'accent', label: 'run' }, { start: 2, end: 5, tone: 'info', label: 'network' }] },
  ],
  proc: [
    { id: 'a', label: 'process A', segments: [{ start: 0, end: 3, tone: 'accent', label: 'computing' }] },
    { id: 'b', label: 'process B', segments: [{ start: 0, end: 3, tone: 'accent', label: 'computing' }] },
  ],
} satisfies Record<string, Lane[]>;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const scen = c.pick({ 0: 'cpu', 5: 'io', 7: 'proc' }) as keyof typeof LANES;
  const until = c.pick({ 0: 0, 2: 3, 4: 6, 5: 2, 6: 5, 7: 3 }) as number;
  return (
    <>
      <SceneTitle sub="only the thread holding the GIL runs Python code">The GIL: one key, many threads</SceneTitle>
      {!summary && (
        <>
          <Box x={500} y={205} w={340} h={70} label="the GIL" sub="one key for the program" tone="warning" fill="soft" glow={c.at(1) && !c.at(2)} show={c.at(1) && scen !== 'proc'} />
          <Box x={500} y={205} w={420} h={70} label="two processes" sub="each has its own GIL" tone="success" fill="soft" show={c.at(7)} />
          <Timeline key={scen} lanes={LANES[scen]} x={50} y={310} w={900} laneH={92} domain={[0, 8]} until={until} ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]} labelW={170} show={c.at(2)} />
          <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={c.during(2, 3)}>
            two threads, each needs 3 time units of pure-Python computing
          </Label>
          <Label x={500} y={560} size="md" weight={620} tone="danger" wrap={860} show={c.at(4) && !c.at(5)}>
            done at 6: no faster than one after the other
          </Label>
          <Label x={500} y={560} size="sm" tone="info" wrap={860} show={c.during(5, 5)}>
            while A waits for the network it lets go of the GIL
          </Label>
          <Label x={500} y={560} size="md" weight={620} tone="success" wrap={860} show={c.during(6, 6)}>
            done at 5, instead of 8 one after the other
          </Label>
          <Label x={500} y={560} size="md" weight={620} tone="success" wrap={860} show={c.at(7)}>
            done at 3: both really run at the same time
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={260} size="md" weight={650} tone="success">
            THREADS HELP
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            when the work is mostly waiting: network, disk, sleep
          </Label>
          <Label x={710} y={260} size="md" weight={650} tone="info">
            USE PROCESSES
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            when the work is pure-Python computing: each process has its own GIL
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'One key, many threads',
  steps: [
    { caption: 'A **thread** is a separate line of work inside one program. Do two threads make a Python program twice as fast? It depends on a lock called the **GIL**.' },
    { caption: 'The **GIL** (Global Interpreter Lock) is one key for the whole program. A thread must hold it to run Python code, so only one thread runs Python at any moment.', duration: 8500 },
    { caption: 'CPU-bound case: both threads need to **compute** for 3 time units. Thread A takes the key and runs. Thread B has to wait for it.', duration: 8000 },
    {
      caption: 'When A finishes, it hands over the key, and B can start computing.',
      checkpoint: {
        prompt: 'Two threads each compute for 3 units. How long until both finish?',
        options: ['3 units, they run side by side', '6 units, they take turns on the one key'],
        answer: 1,
        explanation: 'Only the thread holding the GIL runs Python code, so pure-Python computing happens one thread at a time. Two threads are no faster than one after the other.',
      },
    },
    { caption: 'Both threads finish at **6**, exactly as if the work had run one after the other. For pure-Python computing, threads give no speed-up.', duration: 8000 },
    { caption: 'I/O-bound case: each task computes for 1 unit, then **waits** 3 units for the network. When a thread waits, it **lets go of the GIL**.', duration: 8500 },
    { caption: 'While A waits for the network, B takes the key and runs. Both waits overlap, so everything finishes at **5** instead of 8. Threads help when the work is mostly waiting.', duration: 9000 },
    { caption: 'For heavy pure-Python computing, use **processes**. Each process has its own Python and its own GIL, so they really run at the same time.', duration: 8500 },
    { caption: 'Remember: the GIL lets one thread run Python at a time. Threads help for **waiting** work; for **computing** use processes. It does not make your own data thread-safe.', duration: 9500 },
  ],
  Scene,
});
