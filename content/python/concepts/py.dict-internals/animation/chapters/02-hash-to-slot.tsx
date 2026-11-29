'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X0 = 120;
const CELL = 96;

function Scene() {
  const c = useLessonClock();
  const slots = c.pick<(string | null)[]>({
    0: [null, null, null, null, null, null, null, null],
    3: [null, null, null, null, null, 'ann', null, null],
    4: [null, null, 'bob', null, null, 'ann', null, null],
  });
  const ptr = c.pick({ 0: -1, 2: 5, 4: 2, 5: 2, 7: -1 });
  const code = c.pick({
    0: "hash('ann')   # a big number, e.g. 7941…",
    1: "hash('ann') % 8   →  5   (pretend numbers)",
    4: "hash('bob') % 8   →  2",
    5: "ages['bob']: hash('bob') % 8 → 2 → found",
  });
  return (
    <>
      <SceneTitle sub="turn the key into a slot number">Hashing: key → slot</SceneTitle>
      <CodeBlock x={60} y={140} w={820} code={code} highlight={[1]} />
      <Label x={X0 - 10} y={300} anchor="start" size="xs" tone="faint">
        THE DICT’S TABLE: 8 SLOTS (each holds a key and its value)
      </Label>
      <Cells x={X0} y={380} cell={CELL} values={slots} highlight={ptr >= 0 ? { [ptr]: c.during(5, 6) ? 'success' : 'accent' } : {}} />
      {ptr >= 0 && <Pointer x={cellX(X0, ptr, CELL)} y={450} dir="up" label={`slot ${ptr}`} />}
      <Label x={500} y={600} size="sm" tone="muted" show={c.at(7)} wrap={860}>
        Same key → same hash → same slot, every time. No searching.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hashing: key → slot',
  steps: [
    { caption: 'Python’s built-in `hash()` turns a key into a big integer. The same key always gives the same number while your program runs.' },
    { caption: 'The dict has a **table of slots**, here 8. It takes the hash and keeps only the remainder after dividing by 8, written `% 8`. That always gives a slot number from 0 to 7. (The numbers here are made up to keep things simple.)' },
    { caption: 'For `\'ann\'` we get slot 5.' },
    { caption: 'So the pair `\'ann\': 31` is stored in slot 5.' },
    { caption: '`\'bob\'` hashes to slot 2, so its pair goes there.' },
    {
      caption: 'Now look up `ages[\'bob\']`.',
      checkpoint: {
        prompt: 'How does the dict find `\'bob\'`?',
        options: ['It checks slots 0, 1, 2… in order', 'It hashes `\'bob\'` again, gets slot 2 and looks only there'],
        answer: 1,
        explanation: 'The same key always hashes to the same number, so the dict can compute the slot instead of searching.',
      },
    },
    { caption: 'It hashes `\'bob\'` again, gets slot 2, checks that the key there really is `\'bob\'`, and returns 25. One calculation, one slot.' },
    { caption: 'That is the whole idea of a hash table: **compute** where a key belongs instead of **searching** for it. That is why dict lookup takes constant time, O(1), on average.' },
  ],
  Scene,
});
