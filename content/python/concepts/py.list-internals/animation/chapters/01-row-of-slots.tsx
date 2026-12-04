'use client';
import { Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X = 72;
const CELL = 100;
const GAP = 8;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const grown = c.at(5);
  const shifted = c.at(7);
  const rowA = [7, 3, 9, c.at(3) ? 4 : null].map((v) => (v === null ? null : String(v)));
  const rowB = shifted
    ? ['1', '7', '3', '9', '4', '5', null, null]
    : ['7', '3', '9', '4', '5', null, null, null];
  const keysB = shifted ? ['s1', 's7', 's3', 's9', 's4', 's5', 'e2', 'e3'] : ['s7', 's3', 's9', 's4', 's5', 'e1', 'e2', 'e3'];
  return (
    <>
      <SceneTitle sub="each slot holds a reference to an object">A list is a row of slots</SceneTitle>
      {!summary && (
        <>
          <Cells values={rowA} keys={['a0', 'a1', 'a2', 'a3']} x={X} y={290} cell={CELL} gap={GAP} label="xs: a row of 4 slots" show={c.at(1)} dim={grown ? [0, 1, 2, 3] : []} highlight={c.during(3, 3) ? { 3: 'accent' } : {}} />
          <Pointer x={cellX(X, 2, CELL, GAP)} y={226} dir="down" label="xs[2]" length={36} show={c.during(2, 2)} />
          <Cells values={rowB} keys={keysB} x={X} y={565} cell={CELL} gap={GAP} label="a bigger row, with spare room" show={grown} highlight={c.during(5, 5) ? { 4: 'accent' } : shifted ? { 0: 'accent' } : {}} />
          <Label x={500} y={420} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
            three slots in use and one spare slot at the end
          </Label>
          <Label x={500} y={420} size="sm" tone="info" wrap={860} show={c.during(2, 2)}>
            slot 2 is found by arithmetic (start of the row + 2): same time for any size, O(1)
          </Label>
          <Label x={500} y={420} size="sm" tone="success" wrap={860} show={c.during(3, 3)}>
            append fills the spare slot: instant
          </Label>
          <Label x={500} y={420} size="sm" tone="warning" wrap={860} show={c.during(4, 4)}>
            the row is full. There is no spare slot left for 5
          </Label>
          <Label x={500} y={420} size="sm" tone="info" wrap={860} show={c.during(5, 5)}>
            Python makes a bigger row and copies the references across, then adds 5
          </Label>
          <Label x={500} y={420} size="sm" tone="success" wrap={860} show={c.during(6, 6)}>
            the new row has lots of spare room, so this copying is rare: append is O(1) on average
          </Label>
          <Label x={500} y={710} size="sm" tone="danger" wrap={860} show={shifted}>
            no spare room at the front: insert(0, x) shifts every item one slot, O(n)
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={260} size="md" weight={650} tone="success">
            FAST
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            xs[i] and append (O(1) on average)
          </Label>
          <Label x={710} y={260} size="md" weight={650} tone="danger">
            SLOW
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            x in xs and insert/pop at the front (O(n)). For queues use collections.deque
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A growable row of slots',
  steps: [
    { caption: 'A Python **list** is a row of slots, one per item, side by side. Each slot holds a **reference**: an arrow to an object stored elsewhere. This row shows the values for clarity.' },
    { caption: '`xs = [7, 3, 9]` fills three slots. The list also keeps a **spare slot** at the end.' },
    { caption: '`xs[2]` is instant. The slots sit side by side, so Python finds slot 2 by arithmetic, with no searching. That is **O(1)**, constant time.', duration: 8000 },
    { caption: '`xs.append(4)` just fills the spare slot. Instant.' },
    {
      caption: '`xs.append(5)`: now the row is full.',
      checkpoint: {
        prompt: 'The row is full and we append 5. What does Python do?',
        options: ['Makes a bigger row and copies the references across', 'Refuses with an error'],
        answer: 0,
        explanation: 'A list can always grow. Python allocates a larger row, copies the references into it and keeps extra spare slots for next time.',
      },
    },
    { caption: 'Python makes a **bigger** row, copies the references across, and puts `5` in the next slot. This one append was slow.', duration: 7500 },
    { caption: 'But the new row has plenty of spare slots, so this copying is rare. On average, `append` is still **O(1)**.', duration: 8000 },
    { caption: 'The front is different. `xs.insert(0, 1)` has no spare room before the first slot, so **every item shifts one slot right**. That is **O(n)**: slow on big lists.', duration: 9000 },
    { caption: 'Remember: a list is a growable row of references. Indexing and append are fast; searching with `in` and changing the front are O(n), so use `collections.deque` for queues.', duration: 9500 },
  ],
  Scene,
});
