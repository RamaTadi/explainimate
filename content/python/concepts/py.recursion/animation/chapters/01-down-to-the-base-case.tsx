'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(3))`;

interface FrameBox {
  n: number;
  text: string;
  tone: Tone;
}

const STACKS: Record<number, FrameBox[]> = {
  0: [],
  1: [{ n: 3, text: 'n = 3: 3 * factorial(2) … waiting', tone: 'accent' }],
  2: [
    { n: 3, text: 'n = 3: 3 * factorial(2) … waiting', tone: 'faint' },
    { n: 2, text: 'n = 2: 2 * factorial(1) … waiting', tone: 'accent' },
  ],
  3: [
    { n: 3, text: 'n = 3: 3 * factorial(2) … waiting', tone: 'faint' },
    { n: 2, text: 'n = 2: 2 * factorial(1) … waiting', tone: 'faint' },
    { n: 1, text: 'n = 1: base case → return 1', tone: 'success' },
  ],
  4: [
    { n: 3, text: 'n = 3: 3 * factorial(2) … waiting', tone: 'faint' },
    { n: 2, text: 'n = 2: 2 * 1 → return 2', tone: 'success' },
  ],
  5: [{ n: 3, text: 'n = 3: 3 * 2 → return 6', tone: 'success' }],
  6: [],
};

const BAD: FrameBox[] = [3, 2, 1, 0, -1].map((n) => ({ n, text: `n = ${n}: ${n} * bad(${n - 1}) … waiting`, tone: n < 1 ? 'danger' : 'warning' }));

function Scene() {
  const c = useLessonClock();
  const main = c.during(0, 6);
  const stack = c.at(7) && !c.at(8) ? BAD : main ? c.pick(STACKS) : [];
  return (
    <>
      <SceneTitle sub="a function that calls itself on a smaller input">Recursion</SceneTitle>
      <CodeBlock
        x={30}
        y={140}
        w={460}
        lineH={40}
        size="sm"
        code={c.during(7, 7) ? 'def bad(n):\n    return n * bad(n - 1)\n\n# no base case!' : CODE}
        highlight={c.pick({ 0: [2, 3], 1: [4], 3: [2, 3], 4: [4], 6: [6], 7: [2], 8: [] })}
        highlightTone={c.during(7, 7) ? 'danger' : c.during(3, 3) ? 'success' : 'accent'}
        focus={!c.at(8)}
        lineNumbers={false}
      />
      <Label x={745} y={175} size="sm" weight={620} tone="faint" show={stack.length > 0}>
        call stack (newest at the bottom)
      </Label>
      {stack.map((f, i) => (
        <Box key={f.n} x={745} y={235 + i * 86} w={470} h={70} mono labelSize="sm" label={f.text} tone={f.tone} fill={f.tone === 'faint' ? 'surface' : 'soft'} glow={c.during(3, 3) && f.n === 1} />
      ))}
      <Label x={260} y={470} size="sm" weight={620} tone="muted" wrap={440} show={c.during(0, 0)}>
        base case: answer directly. recursive case: call on a smaller input
      </Label>
      <Label x={260} y={470} size="sm" weight={620} tone="success" wrap={440} show={c.during(4, 5)}>
        unwinding: each waiting call finishes once the answer from below arrives
      </Label>
      <Label x={745} y={330} size="xl" mono weight={680} tone="success" show={c.during(6, 6)}>
        6
      </Label>
      <Label x={745} y={400} size="sm" tone="muted" show={c.during(6, 6)}>
        3 * 2 * 1, and every frame is gone
      </Label>
      <Label x={500} y={690} size="sm" mono weight={620} tone="danger" wrap={900} show={c.during(7, 7)}>
        RecursionError: maximum recursion depth exceeded
      </Label>

      <Label x={500} y={540} size="md" weight={620} tone="accent" wrap={880} show={c.at(8)}>
        recursion fits nested data: folders in folders, trees
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={880} show={c.at(8)}>
        for simple counting, a loop is simpler and has no depth limit
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Down to the base case and back',
  steps: [
    { caption: '`factorial` calls **itself**. It has a **base case**, `n <= 1`, that answers directly, and a **recursive case** that calls itself on a smaller input, `n - 1`.' },
    { caption: '`factorial(3)` starts. It needs `factorial(2)` before it can multiply, so it **waits**. Unfinished calls wait on the **call stack**.' },
    { caption: '`factorial(2)` is a separate call with its **own** local `n`, now 2. It needs `factorial(1)`, so it waits too.' },
    {
      caption: '`factorial(1)` hits the base case and returns 1 directly. No further call: the pile stops growing here.',
      checkpoint: {
        prompt: 'factorial(1) is called. What happens next?',
        options: ['It calls factorial(0)', 'It returns 1 directly', 'It raises an error'],
        answer: 1,
        explanation: 'n <= 1 is true, so the base case returns 1 without another call. That is what stops the recursion.',
      },
    },
    { caption: 'Now the stack **unwinds**. The waiting `factorial(2)` receives 1, computes 2 × 1 and returns 2. Its frame disappears.' },
    { caption: '`factorial(3)` receives 2, computes 3 × 2 and returns 6. The work happened on the way back up.' },
    { caption: '`print` shows 6, and every frame is gone. Each call had its own `n`; none of them overwrote the others.' },
    { caption: 'Without a base case the calls never stop: `bad(n)` always calls `bad(n - 1)`, and the stack keeps growing. Python stops it at a fixed depth, by default about a thousand calls, with `RecursionError`.', duration: 9000 },
    { caption: 'Every recursive function needs a base case and a step toward it. Recursion fits nested data like folders and trees; for simple counting a loop is simpler and has no depth limit.' },
  ],
  Scene,
});
