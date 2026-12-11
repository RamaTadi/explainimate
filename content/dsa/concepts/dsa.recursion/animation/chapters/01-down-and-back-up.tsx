'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a waiting call info · the call running right now accent
 *   the base case warning · a value being returned success
 */

const CODE = `def factorial(n):
    if n <= 1:  # base case
        return 1
    return n * factorial(n - 1)

print(factorial(4))  # 24`;

type St = { frames: number[]; text: Record<number, string>; ret?: { from: number; v: number }; out?: boolean };
const STATE: Record<number, St> = {
  0: { frames: [], text: {} },
  1: { frames: [4], text: { 4: '4 × ?' } },
  2: { frames: [4, 3], text: { 4: '4 × ?', 3: '3 × ?' } },
  3: { frames: [4, 3, 2], text: { 4: '4 × ?', 3: '3 × ?', 2: '2 × ?' } },
  4: { frames: [4, 3, 2, 1], text: { 4: '4 × ?', 3: '3 × ?', 2: '2 × ?', 1: 'return 1' } },
  5: { frames: [4, 3, 2], text: { 4: '4 × ?', 3: '3 × ?', 2: '2 × 1 = 2' }, ret: { from: 3, v: 1 } },
  6: { frames: [4, 3], text: { 4: '4 × ?', 3: '3 × 2 = 6' }, ret: { from: 2, v: 2 } },
  7: { frames: [4], text: { 4: '4 × 6 = 24' }, ret: { from: 1, v: 6 }, out: true },
  8: { frames: [], text: {}, out: true },
};
const LINES: Record<number, number[]> = { 0: [1], 1: [4], 4: [2, 3], 5: [4], 7: [4, 6], 8: [2, 3], 9: [] };

const FX = 700;
const BASE = 640;
const ROW = 82;
const fy = (level: number) => BASE - level * ROW;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATE);
  const top = st.frames.length - 1;

  return (
    <>
      <SceneTitle sub="a function that calls itself on a smaller input">Recursion: base case and recursive case</SceneTitle>

      <CodeBlock x={20} y={150} w={520} code={CODE} highlight={c.pick(LINES)} focus={s >= 1 && s <= 8} />

      <Label x={FX} y={BASE - 4 * ROW - 20} size="xs" tone="faint" show={s >= 1 && s <= 7}>calls waiting (newest on top)</Label>
      {st.frames.map((n, lvl) => {
        const isTop = lvl === top;
        const base = n === 1;
        const tone: Tone = base ? 'warning' : isTop ? 'accent' : 'info';
        const t = st.text[n] ?? '';
        const done = t.includes('=');
        return (
          <Box key={`f${n}`} x={FX} y={fy(lvl)} w={220} h={64} label={`factorial(${n})`} labelSize="sm" mono tone={tone} fill="soft" from="down" delay={s <= 4 ? 0.2 : 0} glow={base} glowTone="warning">
            <Label x={128} y={0} anchor="start" size="sm" mono tone={done ? 'success' : 'muted'}>{t}</Label>
          </Box>
        );
      })}

      {/* a returned value travels down to the call that was waiting for it */}
      {st.ret && (
        <Travel key={`r${s}`} path={[[563, fy(st.ret.from)], [563, fy(st.ret.from - 1)]]} label={String(st.ret.v)} tone="success" w={44} h={44} duration={1.1} delay={0.2} absorb glow />
      )}

      <Box x={280} y={470} w={300} h={64} label="output: 24" labelSize="md" mono tone="success" fill="soft" show={!!st.out} delay={s === 7 ? 1.4 : 0} glow={s === 7} />

      {/* the two rules */}
      <Box x={765} y={300} w={420} h={64} label="1. a base case that stops" labelSize="sm" tone="warning" fill="soft" show={s >= 8} />
      <Box x={765} y={390} w={420} h={64} label="2. every call moves closer to it" labelSize="sm" tone="info" fill="soft" show={s >= 8} delay={0.4} />
      <Label x={765} y={490} size="sm" tone="danger" show={s >= 8} delay={0.8} wrap={420}>miss either and calls never end (stack overflow)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Down and back up',
  steps: [
    { caption: '**Recursion** means a function calls itself on a smaller version of the same problem. `factorial(4)` is 4 × 3 × 2 × 1, which is the same as 4 × `factorial(3)`.', duration: 9000 },
    { caption: '`factorial(4)` runs. 4 is not ≤ 1, so it hits the **recursive case**: it needs `factorial(3)` before it can multiply. It pauses and waits.', duration: 8500 },
    { caption: '`factorial(3)` is in the same situation: it calls `factorial(2)` and pauses too.', duration: 6000 },
    { caption: '`factorial(2)` calls `factorial(1)` and waits. Each paused call remembers its own n.', duration: 7000 },
    { caption: '`factorial(1)`: n ≤ 1, so this is the **base case**. It returns 1 straight away, with no further call. This is what stops the recursion.', duration: 9000 },
    {
      caption: 'Now the answers flow back. `factorial(2)` receives 1 and finishes: 2 × 1 = **2**.',
      duration: 7000,
      checkpoint: { prompt: 'factorial(2) was waiting on factorial(1), which returned 1. What does factorial(2) return?', options: ['1', '2', '24'], answer: 1, explanation: 'It computes n * factorial(n - 1) = 2 * 1 = 2, then returns it to the call waiting below it.' },
    },
    { caption: '`factorial(3)` receives 2: 3 × 2 = 6.', duration: 5000 },
    { caption: '`factorial(4)` receives 6: 4 × 6 = 24, the final answer. The calls went **down** to the base case, then results came back **up** in reverse order.', duration: 9000 },
    { caption: 'Every recursive function needs two things: a **base case** that returns without recursing, and a recursive case that moves **closer** to it (here n - 1). Miss either one and the calls never end.', duration: 10000 },
    { caption: 'Interview answer: recursion solves a problem by calling the same function on a smaller input. The base case stops it; each call waits for the smaller answer and combines it on the way back. Without a reachable base case the calls pile up until the program crashes.', duration: 11500 },
  ],
  Scene,
});
