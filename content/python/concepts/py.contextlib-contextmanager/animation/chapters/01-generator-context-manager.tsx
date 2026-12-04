'use client';
import { Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `@contextmanager
def tag(name):
    print(f'<{name}>')
    try:
        yield name
    finally:
        print(f'</{name}>')
with tag('b') as t:
    print('hi')`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(7);
  const out = c.pick({ 0: [], 2: ['<b>'], 4: ['<b>', 'hi'], 5: ['<b>', 'hi', '</b>'] }) as string[];
  const part = c.pick({ 0: '', 2: 'SET UP', 3: 'BLOCK RUNS (generator paused)', 5: 'CLEAN UP' });
  const partTone = c.at(5) ? 'success' : c.at(3) ? 'info' : 'accent';
  return (
    <>
      <SceneTitle sub="one generator = setup, yield, cleanup">@contextmanager</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={135} w={620} lineH={34} code={CODE} highlight={c.pick({ 0: [], 1: [8], 2: [3], 3: [5], 4: [9], 5: [7], 6: [7] })} focus={c.at(1)} />
          <Label x={840} y={190} size="md" weight={650} tone={partTone} wrap={280} show={c.at(2) && !c.at(6)}>
            {part}
          </Label>
          <Cells values={out} keys={out} x={500 - (3 * 110 + 2 * 14) / 2} y={620} cell={110} gap={14} label="printed so far" indices={false} show={c.at(2)} />
          <Label x={840} y={290} size="sm" tone="muted" wrap={260} show={c.during(3, 3)}>
            yield hands "b" to t
          </Label>
          <Label x={500} y={705} size="sm" tone="muted" wrap={820} show={c.at(6)}>
            an error in the block is re-raised at the yield line, so finally still cleans up
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            @contextmanager in one picture
          </Label>
          <Label x={500} y={350} size="md" mono tone="accent">
            set up  →  yield  →  block  →  finally: clean up
          </Label>
          <Label x={500} y={450} size="sm" tone="muted" wrap={780}>
            short and readable for small jobs; use a class when the manager keeps a lot of state
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Setup, yield, cleanup',
  steps: [
    { caption: 'Writing a context manager as a class needs `__enter__` and `__exit__`. With **`@contextmanager`** you write one generator function instead.' },
    { caption: '`with tag(\'b\') as t:` starts by running the generator function from the top.' },
    { caption: 'It runs until the `yield`. Everything before it is the **set-up**: it prints `<b>`.' },
    { caption: '`yield name` hands the value `"b"` to `as t` and **pauses** the generator. While it is paused, the `with` block runs.', duration: 7000 },
    {
      caption: 'The block runs: `print(\'hi\')`.',
      checkpoint: {
        prompt: 'The block has finished. What happens to the paused generator?',
        options: ['It stays paused forever', 'It resumes after the `yield` and runs the clean-up'],
        answer: 1,
        explanation: 'When the block ends, Python resumes the generator right after the yield, so the code in finally runs as the clean-up.',
      },
    },
    { caption: 'The block ended, so the generator resumes right after `yield`. The `finally` part is the **clean-up**: it prints `</b>`.', duration: 7000 },
    { caption: 'Why `try/finally`? If the block raised an error, Python would re-raise it at the `yield` line. `finally` makes sure the clean-up runs anyway.', duration: 8000 },
    { caption: 'Remember: set-up, `yield`, the block, then clean-up in a `finally`. It is the short way to write a context manager for small jobs.', duration: 7500 },
  ],
  Scene,
});
