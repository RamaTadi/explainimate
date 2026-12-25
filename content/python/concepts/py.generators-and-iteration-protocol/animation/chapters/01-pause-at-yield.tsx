'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def countdown(n):
    while n > 0:
        yield n
        n -= 1`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const n = c.pick({ 1: '3', 4: '2', 5: '1', 6: '0' });
  const cursor = c.pick({ 0: 0, 2: 3, 4: 3, 6: 2 }) as number;
  const handed = c.pick({ 0: [], 2: ['3'], 4: ['3', '2'], 5: ['3', '2', '1'] }) as string[];
  const state = c.pick({ 0: '', 1: 'not started', 2: 'paused at yield', 4: 'paused at yield', 6: 'finished' });
  const stateTone = c.at(6) ? 'danger' : c.at(1) && !c.at(2) ? 'muted' : 'info';
  return (
    <>
      <SceneTitle sub="return ends a function; yield pauses it">A function that can pause</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={460} code={CODE} cursor={cursor || undefined} highlight={cursor ? [cursor] : []} focus={c.at(2)} />
          <Box x={760} y={200} w={300} h={70} tag="g = countdown(3)" label={state} tone={stateTone} fill="soft" show={c.at(1)} />
          <Box key={`n${n}`} x={760} y={330} w={300} h={70} tag="remembered local" label={`n = ${n}`} mono tone="accent" fill="surface" glow={c.during(4, 5)} show={c.at(1)} />
          <Cells values={handed} keys={handed} x={500 - (3 * 100 + 2 * 12) / 2} y={560} cell={100} gap={12} label="handed out so far" indices={false} show={c.at(2)} />
          <Label x={500} y={660} size="sm" tone="muted" wrap={800} show={c.at(1) && !c.at(2)}>
            calling it does NOT run the body: it only returns a generator object
          </Label>
          <Label x={500} y={660} size="sm" tone="info" wrap={800} show={c.during(4, 4)}>
            resumed right after the yield, with n still remembered
          </Label>
          <Label x={500} y={660} size="sm" tone="danger" wrap={800} show={c.at(6)}>
            the loop ended and the function finished: StopIteration
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={260} size="md" weight={650} tone="muted">
            RETURN
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            hands back one result and ends the function for good
          </Label>
          <Label x={710} y={260} size="md" weight={650} tone="accent">
            YIELD
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            hands out a value, pauses, and resumes at the same spot on the next next()
          </Label>
          <Label x={500} y={480} size="md" weight={620} tone="success" wrap={820}>
            Values appear one at a time, only when asked: tiny memory
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A function that pauses at yield',
  steps: [
    { caption: 'A normal function runs to the end and returns once. A **generator** is a function that can **pause** in the middle and resume later. It is marked by the word `yield`.' },
    { caption: '`g = countdown(3)` does **not** run the body. It only returns a **generator object** `g`, which is an iterator, and remembers `n = 3`.', duration: 7500 },
    { caption: '`next(g)` starts the body. It runs until the first `yield`, hands out `3`, and **pauses** right there, keeping `n` and its place.', duration: 7500 },
    {
      caption: 'We call `next(g)` again. The function is paused at the `yield` line.',
      checkpoint: {
        prompt: 'Where does the function continue on the second `next(g)`?',
        options: ['From the top of the function, with `n = 3` again', 'Right after the `yield`, remembering `n`'],
        answer: 1,
        explanation: 'A generator keeps its local variables and its current line. Each next() resumes exactly where the last yield paused it.',
      },
    },
    { caption: 'It resumed after the `yield`: `n -= 1` made `n` equal to `2`, the loop repeated, and `yield n` handed out `2` and paused again.', duration: 7500 },
    { caption: 'The third `next(g)` does the same and hands out `1`. Each value is made only when asked for.' },
    { caption: 'The fourth `next(g)` makes `n` zero, so the `while` loop ends and the function finishes. The generator raises `StopIteration`, which a `for` loop treats as "done".', duration: 8000 },
    { caption: 'That is why generators save memory: a list would hold every value at once, but a generator holds only its current position and local variables.', duration: 7500 },
    { caption: 'Remember: `return` ends a function for good; **`yield` hands out a value and pauses**, so the function can resume. A generator, like any iterator, can be used only once.', duration: 8500 },
  ],
  Scene,
});
