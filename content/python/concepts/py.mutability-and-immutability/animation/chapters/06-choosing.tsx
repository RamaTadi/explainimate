'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ROWS: (string | null)[][] = [
  ['growable sequence', 'list', 'tuple'],
  ['record / dict key', 'tuple', 'list'],
  ['set used as a key', 'frozenset', 'set'],
  ['text built in a loop', '"".join(parts)', 'str +='],
  ['bytes you edit', 'bytearray', 'bytes'],
  ['immutable record class', 'frozen dataclass', 'plain class'],
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="pick the type for the job, then say why">Choosing, and the interview answer</SceneTitle>
      <Table
        x={60}
        y={150}
        colW={[360, 300, 220]}
        rowH={56}
        columns={['You need…', 'Use', 'Instead of']}
        rows={ROWS}
        show={c.during(0, 2)}
        highlightRows={c.during(1, 1) ? { 1: 'accent' } : {}}
      />
      <Label x={500} y={590} size="sm" tone="muted" show={c.during(1, 1)} wrap={860}>
        A tuple is a fixed-size record where position has meaning, e.g. (x, y).
      </Label>
      <Box x={500} y={400} w={880} h={220} show={c.at(3)} tone="success" fill="soft" glow={c.at(3)}>
        <Label size="md" wrap={820}>
          “An immutable object can’t change after creation, so every ‘change’ builds a new object. That makes it safe to share and hashable. Immutability is shallow: a tuple holding a list can still change.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Choosing, and the interview answer',
  steps: [
    { caption: 'A quick decision table. Choose the mutable type when the data should grow or change in place. Choose the immutable type when it must be a key, be shared safely or stay fixed.' },
    {
      caption: 'The classic “list vs tuple” question has a better answer than “a tuple is a read-only list”. A tuple is a **fixed-size record** where position has meaning, like `(x, y)` or a database row. It is hashable when its items are.',
      notes: 'Tuples are also slightly smaller and faster to create (CPython caches small tuples, and constant tuples are built once at compile time), but that is a minor point; lead with semantics.',
    },
    {
      caption: 'Which type should be a dict key that represents a 2-D point?',
      checkpoint: {
        prompt: 'You need a dict keyed by grid coordinates. Which key type?',
        options: ['`[x, y]`, a list', '`(x, y)`, a tuple', '`{x, y}`, a set'],
        answer: 1,
        explanation: 'A tuple of ints is immutable and hashable. A list is unhashable, and a set loses order (so `{1, 2}` would equal `{2, 1}`) and is also unhashable.',
      },
    },
    { caption: '`(x, y)`. The interview answer in three moves: what immutable means, why it matters (sharing and hashing), and the shallow caveat that shows you really understand it.', duration: 9000 },
  ],
  Scene,
});
