'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const GOOD = 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("liftoff")';
const BAD = 'n = 3\nwhile n > 0:\n    print(n)\n    # forgot n -= 1\nprint("liftoff")';

interface Frame {
  n: number;
  checked: number;
  check: 'none' | 'true' | 'false';
  out: string[];
  line: number[];
  bad?: boolean;
}

const FRAMES: Record<number, Frame> = {
  0: { n: 3, checked: 3, check: 'none', out: [], line: [1] },
  1: { n: 2, checked: 3, check: 'true', out: ['3'], line: [2, 3, 4] },
  2: { n: 1, checked: 2, check: 'true', out: ['3', '2'], line: [2, 3, 4] },
  3: { n: 0, checked: 1, check: 'true', out: ['3', '2', '1'], line: [2, 3, 4] },
  4: { n: 0, checked: 0, check: 'none', out: ['3', '2', '1'], line: [2] },
  5: { n: 0, checked: 0, check: 'false', out: ['3', '2', '1', 'liftoff'], line: [5] },
  6: { n: 3, checked: 3, check: 'true', out: ['3', '3', '3', '3', '3', '…'], line: [2, 3], bad: true },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const table = c.at(7);
  const checkTone = f.check === 'true' ? (f.bad ? 'danger' : 'success') : f.check === 'false' ? 'muted' : 'accent';
  return (
    <>
      <SceneTitle sub="the condition is checked before each lap">while loops</SceneTitle>
      <CodeBlock x={40} y={140} w={420} code={f.bad ? BAD : GOOD} highlight={f.line} highlightTone={f.bad ? 'danger' : 'accent'} lineNumbers={false} show={!table} />

      <Box x={700} y={190} w={260} h={80} mono label={`${f.checked} > 0 ?`} tone={checkTone} fill="soft" glow={c.during(4, 4)} show={!table} />
      <Label x={700} y={260} size="sm" weight={620} tone={checkTone} show={!table && f.check !== 'none'}>
        {f.check === 'true' ? 'True → run the body' : 'False → leave the loop'}
      </Label>
      <Arrow from={[780, 350]} to={[850, 232]} bend={-0.3} trim={0} tone={f.bad ? 'danger' : 'faint'} show={!table && c.during(1, 6)} />
      <Box x={700} y={350} w={160} h={70} mono label={`n = ${f.n}`} tone={f.bad ? 'danger' : 'ink'} show={!table} />

      <Box x={240} y={555} w={300} h={230} tone="muted" fill="surface" show={!table && f.out.length > 0} />
      {f.out.map((line, i) => (
        <Label key={`${line}${i}`} x={120} y={470 + i * 32} size="sm" mono anchor="start" tone={line === 'liftoff' ? 'success' : f.bad ? 'danger' : 'ink'} show={!table}>
          {line}
        </Label>
      ))}
      <Label x={700} y={520} size="sm" tone="danger" wrap={460} show={c.during(6, 6)}>
        nothing changes n, so n &gt; 0 stays True forever: an infinite loop
      </Label>

      <Table
        columns={['use', 'when']}
        rows={[
          ['for', 'you have the items, or know how many laps'],
          ['while', 'repeat until something happens'],
        ]}
        x={90}
        y={230}
        colW={[160, 660]}
        rowH={80}
        show={table}
      />
      <Label x={500} y={520} size="sm" mono tone="muted" show={table}>
        {'x = 1;  while x < 100: x *= 2   →  128 after 7 laps'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Check before every lap',
  steps: [
    { caption: 'A **while loop** repeats its block for as long as a condition stays true. Here we start with `n = 3` and count down.' },
    { caption: 'Before the first lap Python checks `n > 0`. 3 is greater than 0, so it is True: the body prints 3 and lowers `n` to 2. Then Python goes **back to the check**.' },
    { caption: 'Check again: `2 > 0` is True. Print 2, and `n` becomes 1.' },
    { caption: 'Check again: `1 > 0` is True. Print 1, and `n` becomes 0.' },
    {
      caption: 'Back to the check once more, with `n` now 0.',
      checkpoint: {
        prompt: 'n is 0. What happens at the check n > 0?',
        options: ['The body runs one more time', 'The loop ends and "liftoff" is printed', 'An error'],
        answer: 1,
        explanation: '0 > 0 is False, so Python skips the body and continues after the loop, printing "liftoff".',
      },
    },
    { caption: '`0 > 0` is False, so the loop ends and the program continues after it: `liftoff`. If the condition were false the very first time, the body would never run at all.' },
    { caption: 'Now forget the line `n -= 1`. Nothing in the body changes `n`, so `n > 0` stays True forever: an **infinite loop** that prints 3 until you stop it. The body must always move the condition towards false.', duration: 9000 },
    { caption: '`for` or `while`? Use `for` when you have the items or know the number of laps: it ends by itself. Use `while` when you repeat **until something happens**, like doubling until a value passes 100, without knowing how many laps that takes.', duration: 9000 },
  ],
  Scene,
});
