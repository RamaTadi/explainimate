'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def avg(nums):
    return sum(nums) / len(nums)

def report(xs):
    print(avg(xs))

report([])`;

const TB = `Traceback (most recent call last):
  File "report.py", line 7, in <module>
    report([])
  File "report.py", line 5, in report
    print(avg(xs))
  File "report.py", line 2, in avg
    return sum(nums) / len(nums)
ZeroDivisionError: division by zero`;

const CY = 130;
const TY = 395;
const LH = 32;
const cy = (n: number) => codeLineY(CY, n, LH);
const ty = (n: number) => codeLineY(TY, n, LH);

function Scene() {
  const c = useLessonClock();
  const main = c.during(0, 6);
  const tb = c.during(2, 6);
  const syntax = c.during(7, 7);
  return (
    <>
      <SceneTitle sub="an error object raised while the program runs">Exceptions and tracebacks</SceneTitle>

      <CodeBlock
        x={30}
        y={CY}
        w={600}
        lineH={LH}
        size="sm"
        code={CODE}
        show={main || c.at(8)}
        highlight={c.pick({ 0: [7], 1: [2], 2: [], 4: [2], 5: [5], 6: [7], 7: [], 8: [7] })}
        highlightTone={c.during(1, 1) || c.during(4, 4) ? 'danger' : 'accent'}
        focus={c.during(1, 1)}
      />
      <Label x={810} y={190} size="sm" weight={620} tone="danger" wrap={320} show={c.during(1, 1)}>
        len([]) is 0: dividing by zero is impossible
      </Label>
      <Box x={810} y={300} w={300} h={70} label="ZeroDivisionError" mono labelSize="sm" tone="danger" fill="soft" glow show={c.during(1, 1)} />
      <Label x={810} y={380} size="sm" tone="muted" wrap={320} show={c.during(1, 1)}>
        an error object: normal flow stops
      </Label>

      <CodeBlock
        x={30}
        y={TY}
        w={600}
        lineH={LH}
        size="sm"
        lang="text"
        code={TB}
        show={tb}
        highlight={c.pick({ 2: [], 3: [8], 4: [6, 7], 5: [4, 5], 6: [1, 2, 3] })}
        highlightTone={c.during(3, 4) ? 'danger' : 'accent'}
        focus={c.at(3)}
      />

      <Label x={660} y={ty(8)} anchor="start" size="sm" weight={620} tone="danger" show={c.during(3, 6)}>
        1. what went wrong
      </Label>
      <Arrow from={[640, ty(6)]} to={[640, cy(2)]} bend={-0.35} tone="danger" show={c.during(4, 4)} />
      <Label x={800} y={(ty(6) + cy(2)) / 2} anchor="start" size="sm" weight={620} tone="danger" show={c.during(4, 4)}>
        2. where it broke
      </Label>
      <Arrow from={[640, ty(4)]} to={[640, cy(5)]} bend={-0.4} tone="accent" show={c.during(5, 5)} />
      <Label x={760} y={(ty(4) + cy(5)) / 2} anchor="start" size="sm" weight={620} tone="accent" show={c.during(5, 5)}>
        3. who called it
      </Label>
      <Arrow from={[640, ty(2)]} to={[640, cy(7)]} bend={-0.45} tone="accent" show={c.during(6, 6)} />
      <Label x={710} y={(ty(2) + cy(7)) / 2} anchor="start" size="sm" weight={620} tone="accent" show={c.during(6, 6)}>
        4. top level
      </Label>
      <Label x={500} y={712} size="sm" weight={620} tone="muted" wrap={900} show={c.during(2, 2)}>
        nothing handled it, so the program stopped and printed this
      </Label>
      <Label x={500} y={712} size="sm" weight={620} tone="accent" wrap={900} show={c.during(6, 6)}>
        oldest call at the top, newest at the bottom: start reading at the bottom
      </Label>

      {/* syntax error vs exception */}
      <Box x={270} y={260} w={420} h={90} label="SyntaxError" sub="code is not valid Python" mono tone="warning" fill="soft" show={syntax} />
      <Label x={270} y={360} size="sm" tone="ink" wrap={400} show={syntax}>
        found while Python reads the file
      </Label>
      <Label x={270} y={420} size="sm" weight={620} tone="warning" wrap={400} show={syntax}>
        no line runs at all
      </Label>
      <CodeBlock x={70} y={480} w={400} lineH={LH} code={'print("start")\nx = (1 +'} show={syntax} highlight={[2]} highlightTone="warning" />
      <Label x={270} y={630} size="sm" tone="muted" show={syntax}>
        &quot;start&quot; is never printed
      </Label>
      <Box x={730} y={260} w={420} h={90} label="ZeroDivisionError" sub="an exception" mono tone="danger" fill="soft" show={syntax} />
      <Label x={730} y={360} size="sm" tone="ink" wrap={400} show={syntax}>
        happens while valid code runs
      </Label>
      <Label x={730} y={420} size="sm" weight={620} tone="danger" wrap={400} show={syntax}>
        lines before it already ran
      </Label>

      <Label x={500} y={470} size="md" weight={620} tone="accent" wrap={880} show={c.at(8)}>
        the line that broke is not always the line with the bug
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={c.at(8)}>
        avg is fine; report([]) passed an empty list. Walk up the chain to your own mistake.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Read it bottom up',
  steps: [
    { caption: 'A small program: `report([])` calls `report`, which calls `avg` to divide the sum by the length. What happens with an empty list?' },
    { caption: 'Inside `avg`, `len(nums)` is 0, and dividing by zero is impossible. Python creates an **exception**: an error object, here a `ZeroDivisionError`. Normal flow stops at that line.' },
    { caption: 'No code handles the exception, so the program ends and prints a **traceback**: a report of where the error happened and how the program got there.', notes: 'File paths are shortened to "report.py". Python may also print ~~~^^^ markers under the failing part of each line; they are omitted here.' },
    {
      caption: 'Start at the **bottom**. The last line says **what went wrong**: the exception type, `ZeroDivisionError`, and a message.',
      checkpoint: {
        prompt: 'Which part of a traceback tells you what went wrong?',
        options: ['The first line', 'The last line', 'The middle entry'],
        answer: 1,
        explanation: 'The last line holds the exception type and message. Tracebacks list the newest call at the bottom, right next to the error.',
      },
    },
    { caption: 'Just above it: **where it broke**. File, line 2, inside `avg`, followed by the line of code itself.' },
    { caption: 'One entry up: **who called it**. `avg` was called from line 5, inside `report`.' },
    { caption: 'At the top: line 7, in `<module>`, which means the file\'s top level, outside any function. The header says **most recent call last**: oldest call at the top, newest at the bottom.', duration: 8500 },
    { caption: 'Not every error is an exception. A **syntax error** means the code is not valid Python. Python finds it while reading the file, so nothing runs. An exception happens later, while valid code is running.', duration: 9000 },
    { caption: 'One more habit: the line that broke is not always the bug. `avg` is fine; the real mistake is `report([])` passing an empty list. Walk up the chain until you reach your own wrong decision.' },
  ],
  Scene,
});
