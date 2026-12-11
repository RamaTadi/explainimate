'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the main program muted · a waiting frame info · the running (top) frame accent
 *   a value being returned success · the base case warning · overflow danger
 */

const CODE_CALLS = `def square(x):
    return x * x

def sum_of_squares(a, b):
    return square(a) + square(b)

print(sum_of_squares(3, 4))  # 25`;

const CODE_BROKEN = `def countdown(n):
    print(n)
    countdown(n - 1)

countdown(3)`;

const CODE_FIXED = `def countdown(n):
    if n < 0:         # base case
        return
    print(n)
    countdown(n - 1)

countdown(3)  # 3 2 1 0`;

type F = { id: string; name: string; sub?: string };
const MAIN: F = { id: 'main', name: 'main program' };
const SUM = (sub: string): F => ({ id: 'sum', name: 'sum_of_squares', sub });
const FRAMES: Record<number, F[]> = {
  0: [MAIN],
  1: [MAIN, SUM('a=3  b=4')],
  2: [MAIN, SUM('a=3  b=4  (paused)'), { id: 'sq3', name: 'square', sub: 'x=3' }],
  3: [MAIN, SUM('square(a) = 9')],
  4: [MAIN, SUM('9 + ?  (paused)'), { id: 'sq4', name: 'square', sub: 'x=4' }],
  5: [MAIN, SUM('9 + 16 = 25')],
  6: [MAIN],
};
const LINES: Record<number, number[]> = { 0: [7], 1: [5], 2: [2], 3: [5], 4: [2], 5: [5], 6: [7], 7: [3], 8: [3], 9: [2, 3] };
const RET: Record<number, { from: number; v: string } | null> = { 0: null, 3: { from: 2, v: '9' }, 4: null, 5: { from: 2, v: '16' }, 6: { from: 1, v: '25' } };

const FX = 800;
const BASE = 650;
const ROW = 92;

// overflow part: small frames
const SROW = 38;
const DEPTH: Record<number, number> = { 7: 4, 8: 12, 9: 5 };
const LIMIT_Y = BASE - 11 * SROW - 30;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part2 = s >= 7;
  const frames = c.pick(FRAMES);
  const ret = c.pick(RET);
  const depth = c.pick<number>({ 0: 0, ...DEPTH });
  const code = s >= 9 ? CODE_FIXED : part2 ? CODE_BROKEN : CODE_CALLS;

  return (
    <>
      <SceneTitle sub="one frame per call that has not finished yet">The call stack and stack overflow</SceneTitle>

      <CodeBlock key={code} x={20} y={150} w={545} code={code} highlight={c.pick(LINES)} focus />
      <Label x={FX} y={BASE + 62} size="xs" tone="faint">bottom of the call stack</Label>

      {/* part 1: frames for nested calls */}
      {!part2 &&
        frames.map((f, lvl) => {
          const isTop = lvl === frames.length - 1;
          const tone: Tone = f.id === 'main' ? 'muted' : isTop ? 'accent' : 'info';
          return <Box key={f.id} x={FX} y={BASE - lvl * ROW} w={300} h={74} label={f.name} sub={f.sub} labelSize="sm" mono tone={tone} fill="soft" from="down" delay={0.2} />;
        })}
      {!part2 && ret && <Travel key={`r${s}`} path={[[615, BASE - ret.from * ROW], [615, BASE - (ret.from - 1) * ROW]]} label={ret.v} tone="success" w={50} h={40} duration={1.1} delay={0.2} absorb glow />}
      <Box x={290} y={500} w={240} h={60} label="prints 25" labelSize="sm" mono tone="success" fill="soft" show={s === 6} delay={1.2} />

      {/* part 2: frames pile up toward the limit */}
      {part2 &&
        Array.from({ length: depth }, (_, k) => {
          const n = 3 - k;
          const over = s === 8;
          const base = s >= 9 && n === -1;
          const tone: Tone = over ? 'danger' : base ? 'warning' : k === depth - 1 ? 'accent' : 'info';
          return <Box key={`cd${k}`} x={FX} y={BASE - k * SROW} w={260} h={32} label={`countdown(${n})`} labelSize="xs" mono tone={tone} fill="soft" from="down" delay={s === 9 ? 0 : 0.15 + k * 0.18} />;
        })}
      <Arrow from={[FX - 170, LIMIT_Y]} to={[FX + 170, LIMIT_Y]} head="none" dashed tone="danger" show={part2} />
      <Label x={FX} y={LIMIT_Y - 22} size="xs" tone="danger" show={part2}>stack size limit</Label>
      <Label x={290} y={470} size="sm" mono tone="danger" show={s === 8} delay={2.4}>{'RecursionError: maximum\nrecursion depth exceeded'}</Label>
      <Label x={FX - 145} y={BASE - 4 * SROW} anchor="end" size="xs" tone="warning" show={s >= 9}>returns</Label>
    </>
  );
}

export default defineChapter({
  title: 'Frames pile up',
  steps: [
    { caption: 'When a function is called, the computer creates a **stack frame**: a record of that one call, holding its local variables and where to continue afterwards. Frames live on the **call stack**. Right now only the main program is running.', duration: 11000 },
    { caption: '`sum_of_squares(3, 4)` is called: a new frame is pushed on top with a = 3 and b = 4.', duration: 6500 },
    { caption: 'It calls `square(3)`. Another frame goes on top with x = 3. `sum_of_squares` is paused; its frame remembers that it is waiting for this answer.', duration: 8500 },
    { caption: '`square` returns 9. Its frame is **popped** and the value goes to the frame below, which carries on from where it paused.', duration: 8000 },
    { caption: 'Now `square(4)` is called: a new frame with x = 4 is pushed, in the same spot the last one used.', duration: 6500 },
    { caption: '`square` returns 16 and its frame is popped. `sum_of_squares` computes 9 + 16 = 25.', duration: 6500 },
    { caption: '`sum_of_squares` returns 25, its frame is popped, and the program prints 25. The newest call always finishes first: last in, first out.', duration: 8000 },
    { caption: 'Now a recursive function with **no base case**. `countdown(3)` calls `countdown(2)`, which calls `countdown(1)`... every call pushes a frame and none ever returns.', duration: 9000 },
    {
      caption: 'The call stack has a fixed size limit. Frames keep piling up until it is full, and the program crashes: a **stack overflow**. Python stops it with `RecursionError` once calls are about 1,000 deep.',
      duration: 10000,
      checkpoint: { prompt: 'countdown keeps calling itself and never returns. What eventually happens?', options: ['It loops forever, like a while True loop', 'The call stack runs out of room and the program crashes', 'Python silently stops at 0'], answer: 1, explanation: 'Each unfinished call keeps a frame. With no base case they are never popped, so the stack hits its limit and Python raises RecursionError.' },
    },
    { caption: 'The fix is a reachable base case: when n < 0, return without calling again. Then frames are popped one by one. Interview answer: each call gets a frame on the call stack; frames pop in reverse order; unbounded or very deep recursion overflows the stack, so add a base case or rewrite with a loop.', duration: 13000 },
  ],
  Scene,
});
