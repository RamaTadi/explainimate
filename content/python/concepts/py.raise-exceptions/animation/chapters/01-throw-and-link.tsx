'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const AGE = `def set_age(age):
    if age < 0:
        raise ValueError("negative age")
    return age

set_age(-3)`;

const PORT = `def read_port(text):
    try:
        return int(text)
    except ValueError as e:
        raise RuntimeError("bad port") from e

read_port("http")`;

const RERAISE = `def read_port(text):
    try:
        return int(text)
    except ValueError:
        print("could not parse", text)
        raise

read_port("http")`;

const Y = 135;
const LH = 38;
const ly = (n: number) => codeLineY(Y, n, LH);

function Scene() {
  const c = useLessonClock();
  const partA = c.during(0, 2);
  const partB = c.during(3, 5);
  const partC = c.at(6);
  const code = partA ? AGE : partB ? PORT : RERAISE;
  const highlight = c.pick<number[]>({ 0: [6], 1: [2, 3], 2: [4], 3: [3], 4: [4, 5], 5: [5], 6: [4, 5, 6], 7: [] });
  const hlTone = c.during(1, 1) || c.during(3, 3) ? 'danger' : c.during(2, 2) ? 'faint' : 'accent';
  return (
    <>
      <SceneTitle sub="raise throws an error; from links its cause">raise and chaining</SceneTitle>
      <CodeBlock x={30} y={Y} w={760} lineH={LH} code={code} highlight={highlight} highlightTone={hlTone} focus={!c.at(7)} />

      {/* part A: raise */}
      <Arrow from={[560, 395]} to={[500, 466]} tone="danger" show={c.during(1, 2)} />
      <Box x={500} y={510} w={440} h={80} label={'ValueError'} sub={'"negative age"'} mono tone="danger" fill="soft" glow={c.during(1, 1)} show={c.during(1, 2)} />
      <Label x={500} y={600} size="sm" weight={620} tone="danger" show={c.during(1, 1)}>
        created and thrown: the function stops here
      </Label>
      <Label x={500} y={600} size="sm" weight={620} tone="muted" wrap={880} show={c.during(2, 2)}>
        return age never runs; the error goes up to the caller
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={c.during(2, 2)}>
        a caller with except ValueError can catch it; otherwise the program stops
      </Label>

      {/* part B: chaining */}
      <Box x={250} y={490} w={400} h={80} label="ValueError" sub="invalid literal for int()" mono tone="danger" fill="soft" show={c.during(3, 4)} />
      <Box x={750} y={490} w={360} h={80} label="RuntimeError" sub={'"bad port"'} mono tone="accent" fill="soft" glow={c.during(4, 4)} show={c.during(4, 4)} />
      <Arrow from={[750, 490]} to={[250, 490]} trim={[180, 200]} tone="accent" label="cause" labelSize="sm" show={c.during(4, 4)} />
      <Label x={500} y={600} size="sm" weight={620} tone="muted" wrap={880} show={c.during(3, 3)}>
        a low-level error: it does not say which setting is wrong
      </Label>
      <Label x={500} y={600} size="sm" weight={620} tone="accent" wrap={880} show={c.during(4, 4)}>
        the new error remembers the old one as its cause
      </Label>

      {/* the chained traceback */}
      <Box x={500} y={465} w={900} h={56} label="ValueError: invalid literal for int() with base 10: 'http'" mono labelSize="sm" tone="danger" fill="soft" show={c.during(5, 5)} />
      <Label x={500} y={545} size="sm" italic tone="muted" wrap={860} show={c.during(5, 5)}>
        The above exception was the direct cause of the following exception:
      </Label>
      <Box x={500} y={625} w={900} h={56} label="RuntimeError: bad port" mono labelSize="sm" tone="accent" fill="soft" show={c.during(5, 5)} />
      <Label x={500} y={700} size="sm" tone="faint" show={c.during(5, 5)}>
        traceback, shortened: the cause first, the new error last
      </Label>

      {/* part C: bare raise */}
      <Box x={500} y={560} w={440} h={80} label="ValueError" sub="the same object, unchanged" mono tone="danger" fill="soft" glow={c.during(6, 6)} show={c.during(6, 6)} />
      <Label x={500} y={650} size="sm" weight={620} tone="muted" wrap={880} show={c.during(6, 6)}>
        note it, then let the same error go on up
      </Label>

      <Label x={500} y={540} size="md" weight={620} tone="accent" wrap={880} show={c.at(7)}>
        raise: throw. raise alone: throw it again. from e: link the cause
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Throw an error, link its cause',
  steps: [
    { caption: 'So far Python raised the errors. You can raise one yourself. `set_age` should never accept a negative age. What should it do with `-3`?' },
    { caption: '`ValueError("negative age")` builds an exception object holding the message, and **`raise`** throws it. The function stops right there.' },
    {
      caption: '`return age` never runs. The error travels up to the caller, exactly like a built-in error: a matching `except` can catch it, and if nothing does, the program stops with a traceback.',
      duration: 9000,
      checkpoint: {
        prompt: '`raise ValueError(...)` runs on line 3. Does `return age` on line 4 run?',
        options: ['Yes, then the error is raised', 'No: the function stops at the raise'],
        answer: 1,
        explanation: 'raise throws the exception immediately. Nothing after it in the function runs; the error goes straight up to the caller.',
      },
    },
    { caption: 'A different problem. `read_port("http")` fails inside `int()`, with a `ValueError` about an "invalid literal". True, but it does not say **which setting** is broken.' },
    { caption: 'Catch it as `e` and raise a clearer error: `raise RuntimeError("bad port") from e`. The word **`from`** records the original error as the new one\'s **cause**.', duration: 8000 },
    { caption: 'The traceback now shows **both**: the original `ValueError`, then "The above exception was the direct cause of the following exception:", then `RuntimeError: bad port`. Clear message, real reason kept.', duration: 9500 },
    { caption: 'Sometimes you only want to note the error and let it carry on. Inside `except`, a bare **`raise`** throws the **same** exception again, unchanged, after the print.' },
    { caption: 'In short: `raise` creates and throws an error and stops the function. A bare `raise` re-throws the current one. `raise NewError(...) from e` throws a clearer error and keeps the original as its cause.' },
  ],
  Scene,
});
