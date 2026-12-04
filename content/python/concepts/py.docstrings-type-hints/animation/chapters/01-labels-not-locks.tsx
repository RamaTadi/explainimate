'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def double(x: int) -> int:
    """Return x multiplied by two."""
    return x * 2`;

function Scene() {
  const c = useLessonClock();
  const call = c.pick({ 0: '', 3: 'double(4)', 4: 'double("hi")' });
  const result = c.pick({ 0: '', 3: '8', 5: "'hihi'" });
  return (
    <>
      <SceneTitle sub="notes for people and tools; Python does not check them">Docstrings and type hints</SceneTitle>
      <CodeBlock x={40} y={150} w={620} lineH={44} code={CODE} highlight={c.pick({ 0: [], 1: [2], 2: [1], 3: [3], 6: [1], 7: [] })} highlightTone={c.during(1, 1) ? 'info' : 'accent'} lineNumbers={false} />

      <Label x={830} y={190} size="sm" weight={620} tone="info" wrap={300} show={c.during(1, 1)}>
        docstring: first string in the body
      </Label>
      <Label x={830} y={250} size="sm" mono tone="muted" show={c.during(1, 1)}>
        help(double)
      </Label>
      <Label x={830} y={190} size="sm" weight={620} tone="accent" wrap={300} show={c.during(2, 2)}>
        {'x: int  ·  -> int'}
      </Label>
      <Label x={830} y={240} size="sm" tone="muted" wrap={300} show={c.during(2, 2)}>
        labels for the expected types
      </Label>

      <Label x={330} y={400} size="md" mono weight={620} tone={c.during(4, 5) ? 'warning' : 'accent'} show={c.during(3, 5)}>
        {call}
      </Label>
      <Arrow from={[460, 400]} to={[560, 400]} show={c.during(3, 3) || c.during(5, 5)} />
      <Box x={680} y={400} w={200} h={80} mono label={result} tone={c.during(5, 5) ? 'warning' : 'success'} fill="soft" glow={c.during(5, 5)} show={c.during(3, 3) || c.during(5, 5)} />
      <Label x={500} y={510} size="sm" weight={620} tone="warning" wrap={860} show={c.during(5, 5)}>
        no error: Python ignores the hints at run time and just runs x * 2
      </Label>

      <Box x={250} y={470} w={360} h={110} label="editor" sub="autocomplete, underlines" tone="info" fill="soft" show={c.during(6, 6)} />
      <Box x={750} y={470} w={360} h={110} label="type checker" sub="reads code before it runs" tone="info" fill="soft" show={c.during(6, 6)} />
      <Label x={500} y={600} size="sm" mono tone="danger" wrap={900} show={c.during(6, 6)}>
        {'double("hi"): argument has type str, expected int'}
      </Label>

      <Label x={500} y={430} size="md" weight={620} tone="accent" wrap={860} show={c.at(7)}>
        a one-line docstring on every shared function
      </Label>
      <Label x={500} y={490} size="md" weight={620} tone="accent" wrap={860} show={c.at(7)}>
        hints on parameters and return values
      </Label>
      <Label x={500} y={560} size="sm" mono tone="muted" wrap={860} show={c.at(7)}>
        {'need a run-time check? if not isinstance(x, int): raise TypeError(...)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Labels, not locks',
  steps: [
    { caption: 'Two kinds of notes can be attached to a function: a **docstring** and **type hints**. Neither changes what the function does.' },
    { caption: 'The **docstring** is a string written as the first statement in the body. Python keeps it with the function: `help(double)` prints it and editors show it on hover. A `#` comment, by contrast, is thrown away.' },
    { caption: '**Type hints**: `x: int` says x is expected to be an int, and `-> int` says the function returns an int. They are labels Python stores on the function.' },
    { caption: '`double(4)` returns 8, as the labels promise.' },
    { caption: 'Now call it with a string: `double("hi")`. The hint says `int`.' },
    {
      caption: 'It returns `\'hihi\'` with **no error**. Python does not check hints when the code runs; it simply runs `x * 2`, and a string times 2 repeats it.',
      duration: 8000,
      checkpoint: {
        prompt: 'What does double("hi") do?',
        options: ['Raises TypeError: expected int', "Returns 'hihi'", 'Returns None'],
        answer: 1,
        explanation: 'Type hints are not enforced at run time. The body runs as written, and "hi" * 2 is "hihi".',
      },
    },
    { caption: 'Hints are read by tools **before** the code runs. Your editor flags the call, and a **type checker**, a separate program such as mypy, reports "argument has type str, expected int". An early warning, with no cost while running.', duration: 9000 },
    { caption: 'Rule of thumb: a one-line docstring on every shared function, hints on parameters and return values. If you truly need a run-time check, write it yourself with `isinstance`.' },
  ],
  Scene,
});
