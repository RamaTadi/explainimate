'use client';
import { Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

const BYTECODE = `counter += 1
# is really three steps:
tmp = counter     # 1. read
tmp = tmp + 1     # 2. add
counter = tmp     # 3. write back`;

function Scene() {
  const c = useLessonClock();
  const value = c.pick({ 0: 41, 6: 42 });
  return (
    <>
      <SceneTitle sub="one line of Python is several steps">The GIL is not a thread-safety guarantee</SceneTitle>
      <CodeBlock x={60} y={140} w={480} size="xs" lineH={34} code={BYTECODE} highlight={c.pick({ 0: [1], 1: [3, 4, 5], 2: [3], 4: [5], 7: [] })} focus={c.at(1)} />
      <Box x={790} y={240} w={250} h={110} label={String(value)} sub="counter" mono labelSize="xl" tone={c.at(6) ? 'danger' : 'ink'} fill={c.at(6) ? 'soft' : 'surface'} />
      <Timeline
        x={60}
        y={440}
        w={880}
        laneH={70}
        domain={[0, 6]}
        show={c.at(2)}
        until={c.pick({ 2: 1.2, 3: 2.6, 4: 4.2, 5: 6 })}
        ticks={[]}
        lanes={[
          { id: 'a', label: 'thread A', segments: [{ start: 0, end: 1, tone: 'info', label: 'LOAD 41' }, { start: 3, end: 4.2, tone: 'info', label: 'STORE 42' }] },
          { id: 'b', label: 'thread B', segments: [{ start: 1.4, end: 2.6, tone: 'accent', label: 'LOAD 41' }, { start: 4.6, end: 6, tone: 'accent', label: 'STORE 42' }] },
        ]}
      />
      <Label x={500} y={640} size="sm" tone="faint" show={c.during(2, 2)}>
        switch happens here ↑ (between LOAD and STORE)
      </Label>
      <Label x={500} y={660} size="md" mono tone="success" show={c.at(7)}>
        with lock:  counter += 1
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The GIL is not a thread-safety guarantee',
  steps: [
    { caption: 'A common belief: “Python has a GIL, so my threads can’t corrupt shared data.” Take `counter += 1` on a global shared by two threads.' },
    { caption: 'That one line is really **several small steps**: read the value, add 1, store it back. The GIL can switch threads between any two of those steps.' },
    { caption: 'Thread A loads `counter` (41). Then the GIL switches to the other thread, between steps.' },
    { caption: 'Thread B runs, loads `counter` — still 41 — and adds 1.' },
    { caption: 'Eventually A gets the GIL back and stores **its** result, 42.' },
    {
      caption: 'B stores its result: also 42.',
      checkpoint: {
        prompt: 'Both threads executed `counter += 1` once, starting from 41. What is `counter` now?',
        options: ['43', '42 — one increment was lost', 'It raises a RuntimeError'],
        answer: 1,
        explanation: 'Both loaded 41 before either stored. The second store overwrote the first. A lost update — under the GIL.',
      },
    },
    {
      caption: 'Two increments, one effect: **42**. Lost update. Run a million of these across threads and the total comes up short — nondeterministically.',
    },
    { caption: 'Protect compound operations yourself: `with lock:` around the read-modify-write, or use thread-safe structures like `queue.Queue`. The GIL protects the **interpreter**, not **your invariants**.' },
  ],
  Scene,
});
