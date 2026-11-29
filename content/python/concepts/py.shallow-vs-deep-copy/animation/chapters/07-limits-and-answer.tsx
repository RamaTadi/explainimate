'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const FAIL = `import copy, threading
copy.deepcopy(threading.Lock())
# TypeError: cannot pickle '_thread.lock' object`;

const BETTER = `config = {'db': {'host': 'a'}, 'debug': False}

# copy only the part you will change
new = {**config, 'db': {**config['db'], 'host': 'b'}}`;

function Scene() {
  const c = useLessonClock();
  const final = c.at(5);
  return (
    <>
      <SceneTitle sub="deepcopy is not a free “make it safe” button">Limits, and the answer</SceneTitle>
      {!final && (
        <>
          <Box x={270} y={380} w={360} h={150} show={c.during(0, 0)} label="copy.copy(big)" sub="one new container" mono labelSize="sm" tone="muted" />
          <Box x={730} y={380} w={360} h={150} show={c.during(0, 0)} label="deepcopy(big)" sub="every object inside, rebuilt" mono labelSize="sm" tone="danger" delay={0.15} />
          <Label x={500} y={540} size="sm" tone="muted" show={c.during(0, 0)} wrap={860}>
            Deep-copy cost grows with everything inside, not with what you change.
          </Label>
          <CodeBlock x={60} y={150} w={880} size="xs" lineH={36} code={FAIL} highlightTone="danger" highlight={[3]} show={c.during(1, 2)} />
          <Label x={500} y={360} size="sm" tone="muted" show={c.during(1, 2)} wrap={860}>
            Things tied to the outside world, like locks, open files and network connections, can’t be deep-copied.
          </Label>
          <CodeBlock x={60} y={150} w={880} size="xs" lineH={36} code={BETTER} highlight={c.pick({ 3: [1], 4: [4] })} highlightTone="success" show={c.at(3)} />
          <Label x={500} y={420} size="sm" tone="success" show={c.at(4)} wrap={860}>
            New outer dict and new 'db' dict; 'debug' is shared, which is fine because it can’t change.
          </Label>
        </>
      )}
      {final && (
        <Box x={500} y={400} w={880} h={260} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Assignment copies nothing. A shallow copy (a[:], list(a), dict.copy, copy.copy) makes a new container holding the same references. copy.deepcopy recursively copies everything mutable, using a memo to keep shared references shared and handle cycles.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Limits, and the answer',
  steps: [
    { caption: 'Deep copy has a real cost. It visits and rebuilds **every mutable object inside** the original, so copying something large is slow and doubles its memory, even if you only meant to change one value.' },
    { caption: 'Some objects can’t be deep-copied at all. A lock, an open file or a network connection belongs to the outside world, and `deepcopy` raises `TypeError` when it reaches one.' },
    {
      caption: 'Your object holds a lock. What will `copy.deepcopy(obj)` do?',
      checkpoint: {
        prompt: 'An object stores `self.lock = threading.Lock()`. What does `copy.deepcopy(obj)` do?',
        options: ['Copies everything, including a new lock', 'Raises `TypeError` when it reaches the lock', 'Shares the lock automatically'],
        answer: 1,
        explanation: 'The walk reaches the lock and has no way to copy it, so it raises. Deep copy is not a universal tool.',
      },
    },
    { caption: 'It raises. So what should you do instead? Often the best move is to copy **only the part you will change**. Here is a nested settings dict.' },
    { caption: 'We build a new outer dict and a new `db` dict, then change `host` in the new one. `debug` is still shared, which is fine because a bool can’t change. It is cheaper than `deepcopy`, and it shows exactly what is new.' },
    { caption: 'The interview answer: say what each operation creates, and finish with the memo. Mentioning the memo shows you know how deepcopy handles sharing and cycles.', duration: 9000 },
  ],
  Scene,
});
