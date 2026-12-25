'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stack frames success · the stack limit and the crash danger
 *   the fix (base case) accent
 * The stack is drawn with room for nine frames; a real one holds far more.
 */

const BROKEN = `def countdown(n):
    return countdown(n - 1)

countdown(5)`;

const FIXED = `def countdown(n):
    if n == 0:
        return "liftoff"
    return countdown(n - 1)

print(countdown(5))`;

const STACK = { x: 560, y: 150, w: 400, h: 520 };
const FX = STACK.x + STACK.w / 2;
const frameY = (i: number) => 262 + i * 44;
const LIMIT_Y = 668;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const broken = s <= 3;
  // how many frames are on the stack at the end of each step
  const count = c.pick<number>({ 0: 1, 1: 4, 2: 9, 3: 10, 4: 6, 5: 0 });
  const fixedPhase = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="frames that never pop">Stack overflow</SceneTitle>

      <CodeBlock x={40} y={170} w={470} lineH={40} code={BROKEN} highlight={c.pick<number[]>({ 0: [4], 1: [2], 3: [2] })} highlightTone={s === 3 ? 'danger' : 'accent'} focus show={broken} />
      <Label x={275} y={400} size="sm" tone="danger" wrap={440} show={s === 2} delay={0.6}>
        nothing ever says stop: n goes 0, −1, −2, …
      </Label>
      <Box x={275} y={460} w={460} h={110} label="RecursionError" sub="Python stops it at a depth limit" labelSize="md" tone="danger" fill="soft" show={s === 3} delay={1.2} />
      <Label x={275} y={580} size="sm" tone="muted" wrap={440} show={s === 3} delay={1.6}>
        in C the OS kills the process instead: a crash
      </Label>

      <CodeBlock x={40} y={170} w={470} lineH={40} code={FIXED} highlight={c.pick<number[]>({ 4: [2, 3], 5: [6] })} highlightTone="accent" focus show={fixedPhase} />
      <Label x={275} y={480} size="sm" tone="accent" wrap={440} show={s === 4} delay={0.8}>
        base case: at n = 0, return without calling again
      </Label>
      <Label x={275} y={480} size="md" tone="success" show={s === 5} delay={1.6}>
        prints: liftoff
      </Label>

      <Swimlane x={STACK.x} y={STACK.y} w={STACK.w} h={STACK.h} title="call stack" sub="grows down ↓" tone="success" show={s <= 5} />
      {Array.from({ length: 10 }, (_, i) => (
        <Box
          key={i}
          x={FX}
          y={frameY(i)}
          w={300}
          h={40}
          label={`countdown(${5 - i})`}
          labelSize="sm"
          mono
          tone={i === 9 ? 'danger' : fixedPhase && i === 5 ? 'accent' : 'success'}
          fill="soft"
          glow={(s === 3 && i === 9) || (s === 4 && i === 5)}
          glowTone={i === 9 ? 'danger' : 'accent'}
          show={i < count && (!fixedPhase || i <= 5)}
          delay={s === 1 || s === 2 || s === 4 ? (i % 6) * 0.18 : s === 5 ? (5 - i) * 0.25 : 0}
          from="down"
        />
      ))}
      <Arrow from={[STACK.x - 10, LIMIT_Y]} to={[STACK.x + STACK.w + 10, LIMIT_Y]} head="none" tone="danger" dashed show={s <= 3} />
      <Label x={STACK.x + STACK.w - 10} y={LIMIT_Y + 26} anchor="end" size="xs" tone="danger" show={s <= 3}>
        stack limit
      </Label>
      <Label x={FX} y={STACK.y + STACK.h / 2} size="sm" tone="success" show={s === 5} delay={1.8}>
        every frame popped
      </Label>

      <Box x={270} y={330} w={400} h={190} label="no base case" sub="add the stop condition" tone="danger" fill="soft" show={s === 6} />
      <Box x={730} y={330} w={400} h={190} label="correct but too deep" sub="rewrite as a loop" tone="warning" fill="soft" show={s === 6} delay={0.3} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        Raising the limit only hides the problem.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        A stack overflow is the call stack growing past its fixed limit, usually from recursion with no base case or too deep. Fix the base case or use a loop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Frames past the limit',
  steps: [
    { caption: 'Every function call pushes a **frame** onto the thread\'s **call stack**, and the frame is popped only when the call returns. The stack has a fixed size, marked by the dashed **limit**. The program calls `countdown(5)`.', duration: 12000 },
    { caption: '`countdown(5)` calls `countdown(4)`, which calls `countdown(3)`. None of them has returned yet, so each frame stays on the stack.', duration: 9500 },
    { caption: 'There is no condition that says "stop". `n` reaches 0 and keeps going: −1, −2, −3. Frames keep piling up toward the limit.', duration: 10000 },
    {
      caption: 'The next frame does not fit: a **stack overflow**. Python counts nested calls and raises a **RecursionError** at a fixed depth before the real stack runs out. A C program writes past the end of its stack and the OS kills it.',
      duration: 13500,
      checkpoint: {
        prompt: 'countdown keeps calling itself and no call ever returns. What happens when the frames reach the stack limit?',
        options: ['The oldest frames are dropped to make room', 'The program fails: a stack overflow', 'The stack moves into the heap and keeps going'],
        answer: 1,
        explanation: 'The stack never throws away live frames, because each one is still waiting for its call to return. With no room left, the program fails: Python raises RecursionError, C crashes.',
      },
    },
    { caption: 'The fix is a **base case**: a condition where the function returns without calling itself. Now the calls stop at `countdown(0)`, six frames deep.', duration: 10500 },
    { caption: '`countdown(0)` returns "liftoff", and each waiting call returns in turn. Every frame pops, the stack is empty again, and the program prints `liftoff`.', duration: 11000 },
    { caption: 'Two causes, two fixes. No base case, or one that is never reached: add or correct it. Correct recursion that is simply too deep, like one call per item of a huge list: rewrite it as a **loop**. Raising the limit only hides the problem.', duration: 13500 },
    { caption: 'The interview answer: a stack overflow is the call stack growing past its fixed limit, usually from recursion with no base case or recursion that is too deep. Fix the base case or rewrite it as a loop.', duration: 10500 },
  ],
  Scene,
});
