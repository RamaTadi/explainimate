'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const TRY = `text = "abc"
try:
    n = int(text)
except ValueError:
    print("Please type a number")`;

function Scene() {
  const c = useLessonClock();
  const call = c.pick({ 0: 'int("42")', 3: 'int(3.9)', 4: 'int("abc")' });
  const input = c.pick({ 0: '"42"', 3: '3.9', 4: '"abc"' });
  const inTone = c.pick<'warning' | 'info'>({ 0: 'warning', 3: 'info', 4: 'warning' });
  const out = c.pick({ 0: '', 2: '42', 3: '3', 4: '' });
  const failed = c.during(5, 6);
  const machine = !c.at(7);
  return (
    <>
      <SceneTitle sub="build a new value of another type">Converting between types</SceneTitle>

      <Box key={input} x={170} y={300} w={190} h={96} tag="in" label={input} mono labelSize="lg" tone={inTone} fill="soft" show={machine && c.at(1)} />
      <Arrow from={[265, 300]} to={[390, 300]} show={machine && c.at(1)} trim={[4, 6]} />
      <Box x={500} y={300} w={220} h={120} label={call} mono tone={failed ? 'danger' : 'accent'} fill="soft" glow={c.during(2, 3)} show={machine && c.at(1)} />
      <Arrow from={[610, 300]} to={[735, 300]} show={machine && c.at(2) && out !== ''} trim={[6, 4]} />
      <Box key={out} x={830} y={300} w={190} h={96} tag="out" label={out} mono labelSize="lg" tone="success" fill="soft" glow show={machine && c.at(2) && out !== ''} />
      <Label x={830} y={380} size="xs" tone="success" show={machine && c.at(2) && out !== ''}>
        int
      </Label>

      <Label x={500} y={440} size="sm" tone="muted" wrap={820} show={c.during(2, 2)}>
        a brand new integer; the string "42" is unchanged
      </Label>
      <Label x={500} y={440} size="sm" tone="info" wrap={820} show={c.during(3, 3)}>
        int() cuts off the decimal part. It does not round.
      </Label>

      <Box x={500} y={540} w={860} h={84} label="ValueError: invalid literal for int() with base 10: 'abc'" mono labelSize="sm" tone="danger" fill="soft" glow show={failed} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={c.during(6, 6)}>
        ValueError: the type is fine (text), but this value cannot be used
      </Label>

      <CodeBlock x={60} y={170} w={620} code={TRY} highlight={c.pick<number[]>({ 7: [2, 3], 8: [4, 5] })} highlightTone={c.at(8) ? 'success' : 'accent'} show={!machine} />
      <Box x={500} y={520} w={760} h={84} tag="output" label="Please type a number" mono tone="success" fill="soft" show={c.at(8)} />
      <Label x={500} y={680} size="md" tone="success" weight={620} wrap={860} show={c.at(9)}>
        int(), float(), str() make new values. Bad text raises ValueError.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Turning one type into another',
  steps: [
    { caption: 'Text and numbers do not mix: `"42" + 1` is an error. **Type conversion** builds a new value of the type you need, by calling the type\'s name like a function.' },
    { caption: 'Feed the text `"42"` into `int()`. `int()` reads the characters and tries to make a whole number from them.' },
    { caption: 'Out comes the integer `42`, ready for maths. The original string is untouched: conversion always makes a **new** value. `float()` and `str()` work the same way.' },
    { caption: '`int(3.9)` gives `3`, not 4. Converting a float to an int **cuts off** the decimal part. Use `round()` when you want rounding.' },
    { caption: 'Now feed it the text `"abc"`.' },
    { caption: 'The conversion fails with a **ValueError**. ("Literal" just means the text you gave; "base 10" means ordinary decimal digits.)',
      checkpoint: {
        prompt: 'What does `int("abc")` do?',
        options: ['Returns 0', 'Returns None', 'Stops with an error'],
        answer: 2,
        explanation: 'There is no sensible whole number in "abc", so Python refuses rather than guessing. It raises a ValueError.',
      },
    },
    { caption: 'A ValueError means "right type, wrong value": text is a fine input for `int()`, but this particular text is not a number. The same happens with `int("3.5")`.', duration: 6500 },
    { caption: 'The program does not have to crash. `try:` says "attempt this". If `int(text)` fails with a ValueError, Python jumps to the matching `except` block.' },
    { caption: 'The `except ValueError:` block runs and prints a friendly message instead of crashing. (try/except gets its own lesson later.)' },
    { caption: 'So: convert with `int()`, `float()`, `str()`; each returns a new value; `int()` truncates decimals; text that is not a number raises a **ValueError**.' },
  ],
  Scene,
});
