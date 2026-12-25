'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BAD = `age = input("Age? ")
print(age + 1)`;

const GOOD = `age = int(input("Age? "))
print(age + 1)`;

function Scene() {
  const c = useLessonClock();
  const fixed = c.at(4);
  const hl = c.pick<number[]>({ 0: [], 1: [1], 3: [2], 4: [1], 6: [2] });
  const converted = c.at(5);
  return (
    <>
      <SceneTitle sub="what the user types always arrives as text">print() and input()</SceneTitle>
      <CodeBlock x={40} y={160} w={560} code={fixed ? GOOD : BAD} highlight={hl} highlightTone={c.during(3, 3) ? 'danger' : 'accent'} />

      <Box x={790} y={200} w={300} h={80} tag="keyboard" label="2   0   ⏎" mono tone="muted" fill="surface" show={c.at(1)} />
      <Arrow from={[790, 240]} to={[790, 318]} show={c.at(1)} trim={[4, 6]} />
      <Box x={790} y={410} w={200} h={90} tag="input() returns" label={converted ? '20' : '"20"'} mono tone={converted ? 'success' : 'warning'} fill="soft" glow={c.during(2, 2) || c.during(5, 5)} show={c.at(1)} />
      <Box key={converted ? 'int' : 'str'} x={945} y={410} w={90} h={40} label={converted ? 'int' : 'str'} mono labelSize="xs" tone={converted ? 'success' : 'warning'} fill="solid" show={c.at(2)} />
      <Label x={790} y={505} size="sm" tone="muted" wrap={360} show={c.during(2, 2)}>
        two characters of text, not a number
      </Label>
      <Label x={790} y={505} size="sm" tone="success" wrap={360} show={c.during(5, 5)}>
        int() turned the text into a whole number
      </Label>

      <Box x={500} y={600} w={860} h={90} label={'TypeError: can only concatenate str (not "int") to str'} mono labelSize="sm" tone="danger" fill="soft" glow show={c.during(3, 3)} />
      <Box x={500} y={600} w={860} h={90} tag="output" label="21" mono tone="success" fill="soft" glow show={c.at(6)} />
      <Label x={500} y={700} size="md" tone="success" weight={620} wrap={860} show={c.at(7)}>
        input() gives text. Convert it before doing maths.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'input() always returns text',
  steps: [
    { caption: '`print()` shows values on the screen. `input()` waits for the user to type a line and gives back what they typed. Here we ask for an age.' },
    { caption: '`input("Age? ")` shows the prompt `Age? ` and waits. The user types `2`, `0` and presses Enter.' },
    { caption: 'Look at what comes back: `"20"` with quotes. It is a **string** (type `str`): two characters of text. `input()` never hands you a number.', duration: 6500 },
    {
      caption: 'Line 2 tries `age + 1` and stops with a **TypeError**: an error that means the types do not work together. Text plus a number has no clear meaning, so Python refuses.',
      checkpoint: {
        prompt: 'The user typed 20. What does `print(age + 1)` do?',
        options: ['Prints 21', 'Prints 201', 'Stops with a TypeError'],
        answer: 2,
        explanation: '`age` is the text "20". Python will not add the number 1 to text, so it raises a TypeError instead of guessing.',
      },
    },
    { caption: 'The fix: wrap `input()` in `int()`. Read it from the inside out: `input()` runs first and returns `"20"`, then `int()` converts it.' },
    { caption: 'Now `age` refers to the **integer** `20`, a real whole number. Use `float()` instead if the user might type decimals.', duration: 6000 },
    { caption: '`age + 1` is now ordinary maths, and `print` shows `21`.' },
    { caption: 'Remember: `print()` writes out, `input()` reads in, and what it reads is **always a string**. Convert before you calculate.' },
  ],
  Scene,
});
