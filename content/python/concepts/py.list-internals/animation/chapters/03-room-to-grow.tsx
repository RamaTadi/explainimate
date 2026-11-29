'use client';
import { Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const top = c.pick<(number | null)[]>({
    0: [7, 3, 9, 4, null, null, null, null],
    1: [7, 3, 9, 4, 1, null, null, null],
    2: [7, 3, 9, 4, 1, 8, 6, 2],
  });
  const big = c.pick<(number | null)[]>({
    4: [7, 3, 9, 4, 1, 8, 6, 2, null, null, null, null],
    5: [7, 3, 9, 4, 1, 8, 6, 2, 5, null, null, null],
  });
  const len = top.filter((v) => v !== null).length;
  const code = c.pick({ 0: 'xs = [7, 3, 9, 4]', 1: 'xs.append(1)', 2: 'xs.append(8); xs.append(6); xs.append(2)', 3: 'xs.append(5)   # but the row is full…' });
  return (
    <>
      <SceneTitle sub="spare slots make appending cheap">Room to grow</SceneTitle>
      <CodeBlock x={60} y={140} w={760} code={code} highlight={[1]} />
      <Cells x={60} y={330} cell={70} values={top} label={`length ${len} · capacity 8`} highlight={c.during(1, 1) ? { 4: 'accent' } : c.during(2, 3) ? { 7: 'warning' } : {}} dim={c.at(4) ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
      <Cells x={60} y={540} cell={70} values={big} label={`length ${c.at(5) ? 9 : 8} · capacity 12  (a new, bigger row)`} show={c.at(4)} highlight={c.at(5) ? { 8: 'accent' } : {}} />
      <Label x={500} y={680} size="sm" tone="warning" show={c.during(4, 4)} wrap={860}>
        all 8 references are copied into the new row, then the old row is thrown away
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" show={c.at(6)} wrap={860}>
        Capacities shown are illustrative; Python picks the exact sizes for you.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Room to grow',
  steps: [
    { caption: 'A list usually has **more slots than items**. This one holds 4 items but has room for 8. The number of items is its **length**; the number of slots is its **capacity**.' },
    { caption: '`xs.append(1)` simply writes a reference into the next empty slot. Nothing else moves, so it is very fast.' },
    { caption: 'Three more appends fill the remaining spare slots. Now length equals capacity: the row is **full**.' },
    {
      caption: 'Another `append` arrives.',
      checkpoint: {
        prompt: 'The row is full and you call `xs.append(5)`. What must Python do?',
        options: ['Raise an error: the list is full', 'Get a bigger row and copy every reference into it', 'Overwrite the last item'],
        answer: 1,
        explanation: 'Python lists grow automatically. When the row is full, Python allocates a larger row and moves the references over.',
      },
    },
    { caption: 'Python allocates a **bigger row** and copies all 8 references into it. This copy touches every item, so this one append is slow: O(n).' },
    { caption: 'Now there is spare room again, and `5` goes into the next free slot. The next several appends will be cheap again.' },
    { caption: 'You never see any of this: Python manages capacity for you. The point to remember is that most appends are instant, and an occasional one pays for a copy. The next chapter shows why that is still fast overall.' },
  ],
  Scene,
});
