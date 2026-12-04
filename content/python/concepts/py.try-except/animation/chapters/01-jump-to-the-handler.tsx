'use client';
import { Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const BAD = `try:
    n = int("abc")
    print("got", n)
except ZeroDivisionError:
    print("divide by zero")
except ValueError as e:
    print("bad number:", e)
print("program continues")`;

const GOOD = BAD.replace('"abc"', '"42"');

const BARE = `try:
    n = int(input_text)
    print("got", nn)
except:
    print("bad input")`;

const Y = 135;
const LH = 40;
const ly = (n: number) => codeLineY(Y, n, LH);

function Scene() {
  const c = useLessonClock();
  const bare = c.at(8);
  const code = c.during(7, 7) ? GOOD : bare ? BARE : BAD;
  const highlight = c.pick<number[]>({ 0: [2], 1: [1, 2], 2: [2], 3: [3], 4: [4], 5: [6, 7], 6: [8], 7: [2, 3, 8], 8: [3, 4] });
  const tone = c.during(2, 3) ? 'danger' : c.during(4, 4) ? 'faint' : c.during(5, 7) ? 'success' : bare ? 'warning' : 'accent';
  const out = c.pick<string[]>({
    0: [],
    5: ["bad number: invalid literal for int() with base 10: 'abc'"],
    6: ["bad number: invalid literal for int() with base 10: 'abc'", 'program continues'],
    7: ['got 42', 'program continues'],
    8: ['bad input', '(but the real problem was the typo nn)'],
  });
  return (
    <>
      <SceneTitle sub="an error inside try jumps to the matching except">try / except</SceneTitle>

      <CodeBlock x={30} y={Y} w={560} lineH={LH} code={code} highlight={highlight} highlightTone={tone} focus={!c.during(0, 0)} show={c.at(1)} />
      <Box x={500} y={300} w={640} h={90} label={'int("abc")'} sub="no try: the program stops with a ValueError" mono tone="danger" fill="soft" show={c.during(0, 0)} />
      <Label x={500} y={420} size="sm" tone="muted" wrap={640} show={c.during(0, 0)}>
        try / except lets the program handle it instead
      </Label>

      {/* the exception object */}
      <Box x={810} y={ly(2)} w={300} h={70} label="ValueError" mono tone="danger" fill="soft" glow={c.during(2, 2)} show={c.during(2, 4)} />
      <Box x={810} y={ly(6)} w={300} h={70} label="ValueError" sub="named e" mono tone="success" fill="soft" glow={c.during(5, 5)} show={c.during(5, 6)} />
      <Label x={640} y={ly(3) + 45} anchor="start" size="sm" weight={620} tone="danger" show={c.during(3, 3)}>
        line 3 skipped: jump out
      </Label>
      <Label x={640} y={ly(4)} anchor="start" size="sm" weight={620} tone="muted" show={c.during(4, 4)}>
        ZeroDivisionError? no
      </Label>
      <Label x={640} y={ly(6) + 60} anchor="start" size="sm" weight={620} tone="success" show={c.during(5, 5)}>
        ValueError? yes: run it
      </Label>
      <Label x={810} y={ly(2)} size="sm" weight={620} tone="success" wrap={320} show={c.during(7, 7)}>
        no error: every except is skipped
      </Label>

      {/* bare except */}
      <Label x={800} y={ly(3)} size="sm" weight={620} tone="warning" wrap={340} show={bare}>
        typo: nn does not exist, so NameError
      </Label>
      <Label x={800} y={ly(4) + 30} size="sm" weight={620} tone="warning" wrap={340} show={bare}>
        bare except catches it anyway, and even Ctrl+C
      </Label>

      {/* output */}
      <Box x={500} y={630} w={940} h={110} tag="output" fill="surface" tone="faint" show={c.at(5)} />
      {out.map((line, i) => (
        <Label key={line} x={50} y={605 + i * 44} anchor="start" size="sm" mono tone={bare && i === 1 ? 'warning' : 'ink'} show={c.at(5)}>
          {line}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Jump to the matching handler',
  steps: [
    { caption: '`int("abc")` cannot turn "abc" into a number, so it raises a `ValueError`. On its own, that stops the whole program with a traceback.' },
    { caption: 'Wrap the risky line in `try`. Below it, each `except` branch names an exception type and says what to do if that error happens.' },
    { caption: 'Python runs the `try` block line by line. Line 2 **raises**: it creates a `ValueError` object and throws it.' },
    { caption: 'The rest of the `try` block is **skipped**. `print("got", n)` never runs: Python jumps straight out to look for a handler.' },
    { caption: 'It checks the `except` branches **from top to bottom**. The first one wants `ZeroDivisionError`. That does not match a `ValueError`, so it is passed over.' },
    {
      caption: '`except ValueError as e` matches. That branch runs, and `as e` names the exception object, so its message can be printed.',
      checkpoint: {
        prompt: 'The ValueError skipped past the ZeroDivisionError branch. What runs next?',
        options: ['The ValueError branch', 'Both except branches', 'Nothing: the program crashes'],
        answer: 0,
        explanation: 'Python runs the first except branch whose type matches. Only one branch runs.',
      },
    },
    { caption: 'Only one branch runs. Then the program **continues after** the whole statement and prints "program continues". It did not crash.' },
    { caption: 'With valid input, `int("42")` succeeds: the whole `try` block runs and every `except` branch is skipped. An error that no branch matches would still go up and stop the program.' },
    { caption: 'Why not a bare `except:`? It catches **everything**: here a typo, `nn`, raises a `NameError`, and the program blames the input instead. It even catches Ctrl+C. **Catch the specific type** you expect.', duration: 9500 },
  ],
  Scene,
});
