'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const GOOD = `# greet adults
age = 20
if age >= 18:
    print("adult")
    print("welcome")
print("done")`;

const BAD = `age = 20
if age >= 18:
print("adult")
print("done")`;

function Scene() {
  const c = useLessonClock();
  const bad = c.at(6);
  const hl = c.pick<number[]>({ 0: [], 1: [1], 2: [3], 3: [4, 5], 4: [6], 5: [4, 5], 6: [3] });
  return (
    <>
      <SceneTitle sub="spaces at the start of a line group code together">Comments and code blocks</SceneTitle>
      <CodeBlock
        x={50}
        y={160}
        w={520}
        code={bad ? BAD : GOOD}
        highlight={hl}
        highlightTone={bad ? 'danger' : c.at(5) ? 'faint' : 'accent'}
        focus={c.at(1)}
      />
      <Label x={790} y={200} size="sm" tone="muted" wrap={300} show={c.during(1, 1)}>
        # starts a comment: Python ignores it
      </Label>
      <Label x={790} y={250} size="sm" tone="muted" wrap={300} show={c.during(2, 2)}>
        the colon says: a block comes next
      </Label>
      <Label x={790} y={330} size="sm" tone="accent" wrap={300} show={c.during(3, 3)}>
        indented 4 spaces → inside the if
      </Label>
      <Label x={790} y={400} size="sm" tone="success" wrap={300} show={c.during(4, 4)}>
        back at the left → outside, always runs
      </Label>
      <Box x={500} y={600} w={760} h={90} label='age is 10 → output: done' mono tone="success" fill="soft" show={c.during(5, 5)} />
      <Box x={500} y={600} w={760} h={90} label="IndentationError: expected an indented block" mono labelSize="sm" tone="danger" fill="soft" glow show={bad} />
    </>
  );
}

export default defineChapter({
  title: 'Indentation makes blocks',
  steps: [
    { caption: 'Here is a small program. Unlike many languages, Python does not use curly braces to group lines. It uses **indentation**: the spaces at the start of a line.' },
    { caption: 'Line 1 starts with `#`. That is a **comment**: a note for people. Python ignores it completely.' },
    { caption: 'Line 3 ends with a colon `:`. In Python a colon at the end of a line says "a **block** of lines comes next".' },
    { caption: 'The two lines indented underneath (4 spaces) form the block. They belong to the `if` and run only when `age >= 18` is true.' },
    {
      caption: 'The last line is back at the left edge, so it is **outside** the block. The block is over and this line runs every time.',
    },
    {
      caption: 'Change `age` to 10. The condition is false, so the block is skipped. Only the line outside the block runs: the output is `done`.',
      checkpoint: {
        prompt: 'With `age = 10`, which prints appear?',
        options: ['adult, welcome, done', 'welcome, done', 'only done'],
        answer: 2,
        explanation: 'The two indented prints belong to the `if` and are skipped. The unindented `print("done")` is outside the block, so it always runs.',
      },
    },
    { caption: 'Indentation matters. If the line after a colon is not indented, Python cannot find the block and stops with an `IndentationError`.' },
  ],
  Scene,
});
