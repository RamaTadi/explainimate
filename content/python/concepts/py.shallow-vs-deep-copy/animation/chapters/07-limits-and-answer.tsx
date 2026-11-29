'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const FAIL = `copy.deepcopy(threading.Lock())
# TypeError: cannot pickle '_thread.lock' object`;

const CUSTOM = `class Model:
    def __deepcopy__(self, memo):
        new = Model.__new__(Model)
        memo[id(self)] = new              # register first
        new.cache = self.cache            # share on purpose
        new.weights = copy.deepcopy(self.weights, memo)
        return new`;

function Scene() {
  const c = useLessonClock();
  const final = c.at(6);
  return (
    <>
      <SceneTitle sub="deepcopy is not a free “make it safe” button">Limits, customising, and the answer</SceneTitle>
      {!final && (
        <>
          <Box x={270} y={380} w={360} h={150} show={c.during(0, 0)} label="copy.copy(big)" sub="one new container" mono labelSize="sm" tone="muted" />
          <Box x={730} y={380} w={360} h={150} show={c.during(0, 0)} label="deepcopy(big)" sub="every reachable mutable object" mono labelSize="sm" tone="danger" delay={0.15} />
          <Label x={500} y={540} size="sm" tone="muted" show={c.during(0, 0)} wrap={860}>
            Deep-copy cost grows with the whole object graph, not with what you change.
          </Label>
          <CodeBlock x={60} y={150} w={880} size="xs" lineH={36} code={FAIL} highlightTone="danger" highlight={[2]} show={c.during(1, 2)} />
          <Label x={500} y={330} size="sm" tone="muted" show={c.during(1, 2)} wrap={860}>
            Locks, open files, sockets and DB connections can’t be deep-copied, and often must not be.
          </Label>
          <CodeBlock x={60} y={150} w={880} size="xs" lineH={36} code={CUSTOM} highlight={c.pick({ 3: [2], 4: [4], 5: [5, 6] })} show={c.at(3)} />
          <Label x={500} y={480} size="sm" tone="muted" show={c.during(3, 5)} wrap={860}>
            __copy__(self) customises copy.copy; __deepcopy__(self, memo) customises deepcopy.
          </Label>
          <Label x={500} y={560} size="sm" tone="success" show={c.during(5, 5)} wrap={860}>
            Often better: immutable data, or build exactly the new structure you need.
          </Label>
        </>
      )}
      {final && (
        <Box x={500} y={400} w={880} h={260} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Assignment copies nothing. A shallow copy (a[:], list(a), dict.copy, copy.copy) makes a new container holding the same references. copy.deepcopy recursively copies everything mutable, using a memo to preserve sharing and handle cycles.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Limits, customising, and the answer',
  steps: [
    { caption: 'Deep copy has real costs. It visits and rebuilds **every reachable mutable object**, so copying a large graph is slow and doubles its memory, even if you only meant to change one field.' },
    {
      caption: 'Some objects cannot be deep-copied at all. A lock, an open file or a socket raises `TypeError`, because deepcopy falls back to the pickle protocol, and those objects refuse to be pickled.',
      notes: 'Verified on CPython 3.13: deepcopy(threading.Lock()) → TypeError: cannot pickle \'_thread.lock\' object; an open text file → cannot pickle \'TextIOWrapper\' instances. Functions and classes are treated as atomic and returned as-is.',
    },
    {
      caption: 'Your object holds a lock. What will `copy.deepcopy(obj)` do?',
      checkpoint: {
        prompt: 'An object has `self.lock = threading.Lock()` and no `__deepcopy__`. What does `copy.deepcopy(obj)` do?',
        options: ['Copies everything, including a new lock', 'Raises `TypeError` while trying to copy the lock', 'Shares the lock automatically'],
        answer: 1,
        explanation: 'The walk reaches the lock and tries to copy it through pickling, which locks do not support. Define `__deepcopy__` to decide what to share.',
      },
    },
    { caption: 'It raises. Even when copying works, it may copy things that should be **shared**: a cache, a connection pool, a large lookup table. A class can take control by defining `__deepcopy__(self, memo)`.' },
    { caption: 'Inside, register the new object in `memo` **first**, the same rule the built-in walk follows, so cycles back to `self` still work. Then decide field by field.' },
    { caption: 'Here `cache` is shared on purpose and `weights` is deep-copied, passing `memo` along. Often the simplest fix is design, though: use immutable data, or build exactly the new structure you need instead of cloning everything.' },
    { caption: 'The interview answer: say what each operation creates, and finish with the memo. Mentioning the memo shows you know how deepcopy handles sharing and cycles.', duration: 9000 },
  ],
  Scene,
});
