'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `nums = [10, 20, 30]
it = iter(nums)
next(it)
list(it)`;

const X = 340;
const CELL = 100;
const GAP = 10;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(10);
  // Which cell the iterator has just handed out (-1 = before the first).
  const pos = c.pick({ 0: -2, 2: -1, 3: 0, 4: 1, 5: 2, 6: 3, 7: 3, 9: -1 }) as number;
  const out = c.pick({ 0: '', 3: '10', 4: '20', 5: '30' });
  const done = pos === 3;
  const px = pos < 0 ? X - 60 : done ? cellX(X, 2, CELL, GAP) + CELL + 60 : cellX(X, pos, CELL, GAP);
  return (
    <>
      <SceneTitle sub="iterable = can give an iterator; iterator = one-time cursor">for loops use iter and next</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={440} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [3], 5: [3], 6: [3], 7: [4], 9: [2] })} focus={c.at(1)} />
          <Cells values={['10', '20', '30']} keys={['a', 'b', 'c']} x={X} y={480} cell={CELL} gap={GAP} label="nums  (the iterable)" show={c.at(1)} highlight={pos >= 0 && pos < 3 ? { [pos]: 'accent' } : {}} />
          <Pointer x={px} y={545} label="it" dir="up" tone="accent" length={40} show={c.at(2) && pos > -2} />
          <Label x={800} y={250} size="lg" mono weight={650} tone="success" show={c.during(3, 5)}>
            {`→ ${out}`}
          </Label>
          <Label x={760} y={250} size="md" mono weight={650} tone="danger" show={c.during(6, 6)}>
            StopIteration
          </Label>
          <Label x={500} y={705} size="sm" tone="muted" wrap={760} show={c.during(6, 6)}>
            no items left. A for loop catches this signal and simply ends
          </Label>
          <Label x={760} y={250} size="lg" mono weight={650} tone="danger" show={c.during(8, 8)}>
            []
          </Label>
          <Label x={500} y={705} size="sm" tone="muted" wrap={760} show={c.during(8, 8)}>
            the cursor is already at the end, so there is nothing to give
          </Label>
          <Label x={500} y={705} size="sm" tone="success" wrap={760} show={c.at(9) && !c.at(10)}>
            iter(nums) again gives a fresh cursor at the start
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={260} size="md" weight={650} tone="info">
            ITERABLE
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            can be looped over; gives a fresh iterator each time (list, str, dict, file)
          </Label>
          <Label x={710} y={260} size="md" weight={650} tone="accent">
            ITERATOR
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            a one-time cursor; next() returns the next item; used up at the end
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'How a for loop uses iter and next',
  steps: [
    { caption: 'What does `for x in nums` really do? It does not count positions. It asks the object for an **iterator**, then pulls items from it one at a time.' },
    { caption: '`nums` is a list. Anything you can loop over, such as a list, string, dict or file, is called an **iterable**.' },
    { caption: '`iter(nums)` returns an **iterator**: a cursor that has not given out anything yet. It sits just before the first item.' },
    { caption: '`next(it)` returns the next item, `10`, and moves the cursor forward.' },
    { caption: 'Another `next(it)` returns `20`. The cursor remembers where it is.' },
    { caption: 'One more `next(it)` returns `30`, the last item.' },
    { caption: 'The next call has nothing left to give, so the iterator raises **StopIteration**. A `for` loop catches this signal quietly and ends.', duration: 7500 },
    {
      caption: 'The cursor now sits at the end. Suppose we ask for everything again with `list(it)`.',
      checkpoint: {
        prompt: 'What does `list(it)` return after the iterator was used up?',
        options: ['`[10, 20, 30]`', '`[]`, an empty list'],
        answer: 1,
        explanation: 'An iterator is a one-time cursor. Once it has reached the end it stays there, so there is nothing left to collect.',
      },
    },
    { caption: '`list(it)` returns an empty list. The cursor had already reached the end, so there is nothing left to collect.', duration: 6500 },
    { caption: 'To loop again you ask the **iterable** for a new iterator: `iter(nums)` starts a fresh cursor at the beginning. A `for` loop does this every time, so a list can be looped over repeatedly.', duration: 8500 },
    { caption: 'Remember: an **iterable** hands out a fresh iterator. An **iterator** is a one-time cursor that `next()` advances until `StopIteration`.', duration: 8000 },
  ],
  Scene,
});
