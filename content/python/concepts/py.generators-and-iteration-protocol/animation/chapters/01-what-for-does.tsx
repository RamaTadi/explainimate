'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const FOR = `for x in [10, 20, 30]:
    print(x)`;
const DESUGAR = `it = iter([10, 20, 30])
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)`;

function Scene() {
  const c = useLessonClock();
  const idx = c.pick({ 0: -1, 3: 0, 4: 1, 5: 2, 6: 3 });
  const desugared = c.at(1);
  return (
    <>
      <SceneTitle sub="the for statement is sugar over two calls">What `for` really does</SceneTitle>
      {!desugared ? (
        <CodeBlock x={60} y={150} w={520} code={FOR} />
      ) : (
        <CodeBlock x={60} y={150} w={520} size="xs" lineH={36} code={DESUGAR} highlight={c.pick({ 1: [1, 2, 3, 4, 5, 6, 7], 2: [1], 3: [4, 7], 6: [5, 6] })} focus={c.at(2)} />
      )}
      <Cells x={620} y={250} cell={86} values={[10, 20, 30]} highlight={idx >= 0 && idx < 3 ? { [idx]: 'accent' } : {}} dim={idx >= 0 ? [0, 1, 2].filter((i) => i < idx) : []} label="the list" show={c.at(2)} />
      {c.at(2) && idx < 3 && <Pointer x={cellX(620, Math.max(0, idx), 86)} y={308} label={idx < 0 ? 'next index 0' : `index ${idx}`} />}
      <Box x={800} y={470} w={300} h={90} label="list_iterator" sub={`position = ${Math.min(Math.max(idx + 1, 0), 3)}`} mono labelSize="sm" tone="accent" show={c.at(2)} />
      <Label x={800} y={570} size="sm" tone="danger" mono show={c.at(6)}>
        raise StopIteration
      </Label>
      <Label x={330} y={560} anchor="middle" size="md" mono show={c.during(3, 5)}>
        {`print → ${[10, 20, 30][Math.max(0, Math.min(2, idx))]}`}
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" show={c.at(7)}>
        Every for loop, comprehension, unpacking and `in` test runs this protocol.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What `for` really does',
  steps: [
    { caption: 'A plain `for` loop over a list. It looks like it indexes `xs[0]`, `xs[1]`… It doesn’t. It speaks the **iteration protocol**.' },
    { caption: 'This is (almost exactly) what Python executes. Two built-in calls do all the work: `iter()` once, then `next()` repeatedly until `StopIteration`.' },
    { caption: 'First, `iter(the_list)` asks the list for an **iterator** — a separate small object, here a `list_iterator`, that remembers a position. The list itself stores no cursor.' },
    { caption: '`next(it)` returns the element at the iterator’s position and advances it. `x = 10`, body prints 10.' },
    { caption: '`next(it)` again: 20.' },
    { caption: 'And 30. The iterator’s position is now 3 — past the end.' },
    {
      caption: 'The next `next(it)` has nothing to return, so it **raises `StopIteration`**. The loop catches it and ends. Exceptions are the protocol’s “done” signal.',
      checkpoint: {
        prompt: 'After yielding 30, the loop calls `next(it)` once more. How does the iterator tell the loop it is finished?',
        options: ['It returns `None`', 'It raises `StopIteration`', 'It returns a sentinel `-1`'],
        answer: 1,
        explanation: '`None` could be a legitimate element, so the protocol uses an exception. `for` catches `StopIteration` and exits cleanly.',
      },
    },
    { caption: 'The same two-step dance powers comprehensions, `list(x)`, tuple unpacking, `sum()`, `zip()`, and `x in obj` for many objects. Learn it once, see it everywhere.' },
  ],
  Scene,
});
