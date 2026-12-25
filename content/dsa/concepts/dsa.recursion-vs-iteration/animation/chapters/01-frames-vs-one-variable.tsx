'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   recursion lane info (waiting frames info, the running frame accent)
 *   loop lane success (its one frame and running total)
 *   the base case warning · overflow danger
 */

const REC = `def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)`;

const LOOP = `def total(n):
    s = 0
    for i in range(n + 1):
        s += i
    return s`;

const N = 4;
const tot = (n: number) => (n * (n + 1)) / 2;
const RUNNING = Array.from({ length: N + 1 }, (_, i) => tot(i)); // 0 1 3 6 10

const LX = 260; // centre of the recursion lane
const RX = 740; // centre of the loop lane
const BASE = 690;
const ROW = 54;
const LIMIT_Y = 470;

function frameText(n: number, popped: number, pushing: boolean): { sub: string; tone: Tone } {
  if (n === 0 && pushing) return { sub: 'base: return 0', tone: 'warning' };
  if (!pushing && n === popped) return { sub: n === 0 ? 'return 0' : `${n} + ${tot(n - 1)} = ${tot(n)}`, tone: n === 0 ? 'warning' : 'accent' };
  return { sub: `waits: ${n} + ?`, tone: 'info' };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const recLines = c.pick<number[]>({ 0: [], 1: [4], 2: [2, 3], 3: [] });
  const loopLines = c.pick<number[]>({ 0: [], 3: [3, 4], 4: [] });

  return (
    <>
      <SceneTitle sub="sum 1 + 2 + … + n, written both ways">Recursion vs iteration</SceneTitle>

      <Swimlane x={30} y={130} w={460} h={600} title="recursion" tone="info" active={s === 1 || s === 2} show={lanes} dim={s === 3} />
      <Swimlane x={510} y={130} w={460} h={600} title="iteration (a loop)" tone="success" active={s === 3} show={lanes} dim={s === 1 || s === 2} />
      <CodeBlock x={45} y={180} w={430} lineH={38} lineNumbers={false} code={REC} highlight={recLines} show={lanes} />
      <CodeBlock x={525} y={180} w={430} lineH={38} lineNumbers={false} code={LOOP} highlight={loopLines} show={lanes} />

      {/* recursion: frames pile up (step 1), then pop with their answers (step 2) */}
      <Sweep values={s === 1 ? [0, N + 1] : s === 2 ? [0, N + 1] : [s < 1 ? 0 : N + 1]} duration={4} delay={0.5} ease="linear" show={s >= 1 && s <= 3}>
        {(v) => {
          const k = Math.floor(v + 0.001);
          const pushing = s === 1;
          const frames = Array.from({ length: N + 1 }, (_, lvl) => N - lvl).filter((n, lvl) => (pushing ? lvl < k : n >= k));
          return (
            <>
              {frames.map((n) => {
                const lvl = N - n;
                const f = frameText(n, k, pushing);
                return (
                  <Box key={`f${n}`} x={LX} y={BASE - lvl * ROW} w={400} h={46} tone={f.tone} fill="soft">
                    <Label x={-185} y={0} anchor="start" size="sm" mono>{`total(${n})`}</Label>
                    <Label x={185} y={0} anchor="end" size="sm" mono tone={f.tone === 'info' ? 'muted' : f.tone === 'accent' ? 'success' : 'warning'}>{f.sub}</Label>
                  </Box>
                );
              })}
              <Label x={LX} y={560} size="md" mono tone="success" show={s >= 2 && k > N}>{`total(4) = ${tot(N)}`}</Label>
            </>
          );
        }}
      </Sweep>

      {/* loop: one frame, one running total */}
      <Sweep values={s === 3 ? [0, N] : [s > 3 ? N : 0]} duration={3.6} delay={0.5} ease="inOut" show={s >= 3 && s <= 3}>
        {(v) => {
          const i = Math.round(v);
          return (
            <Box x={RX} y={560} w={380} h={110} label="total(4): one frame" sub={`i = ${i}     s = ${RUNNING[i]}`} labelSize="sm" mono tone="success" fill="soft" glow={i === N} glowTone="success" />
          );
        }}
      </Sweep>
      <Label x={RX} y={660} size="sm" tone="success" show={s === 3} delay={4.4}>{`returns ${tot(N)}: same answer, one frame`}</Label>

      {/* deep input: n = 100,000 */}
      {s === 4 &&
        Array.from({ length: 9 }, (_, k) => (
          <Box key={`d${k}`} x={LX} y={BASE - k * 26} w={300} h={20} tone={k >= 7 ? 'danger' : 'info'} fill="soft" from="down" delay={0.3 + k * 0.2} />
        ))}
      <Arrow from={[LX - 190, LIMIT_Y]} to={[LX + 190, LIMIT_Y]} head="none" dashed tone="danger" show={s === 4} />
      <Label x={LX} y={LIMIT_Y - 22} size="xs" tone="danger" show={s === 4}>call stack size limit</Label>
      <Label x={LX} y={420} size="sm" mono tone="danger" show={s === 4} delay={2.2}>RecursionError</Label>
      <Box x={RX} y={560} w={380} h={110} label="total(100000)" sub="s = 5000050000" labelSize="sm" mono tone="success" fill="soft" show={s === 4} delay={1} glow glowTone="success" />
      <Label x={LX} y={716} size="xs" tone="faint" show={s === 4}>one frame per waiting call</Label>

      {/* comparison */}
      <Table
        x={70}
        y={190}
        colW={[260, 300, 300]}
        rowH={62}
        columns={['', 'recursion', 'loop']}
        rows={[
          ['time', 'O(n)', 'O(n)'],
          ['extra space', 'O(n) frames', 'O(1)'],
          ['very deep input', 'can overflow', 'fine'],
          ['trees, branching', 'short, natural', 'needs own stack'],
        ]}
        highlightRows={s === 5 ? { 1: 'info', 3: 'success' } : {}}
        show={s >= 5}
        stagger={0.25}
      />
      <Box x={500} y={600} w={860} h={90} label="to a loop: keep a running variable, or use your own stack" labelSize="sm" tone="accent" fill="soft" show={s >= 6} />
    </>
  );
}

export default defineChapter({
  title: 'Frames vs one variable',
  steps: [
    { caption: 'Two functions with the same job: add up 1 + 2 + … + n. On the left, **recursion**: the function calls itself on n - 1. On the right, **iteration**: a loop keeps a running total.', duration: 9000 },
    { caption: '`total(4)` cannot finish until `total(3)` returns, which waits for `total(2)`, and so on. Each waiting call keeps a **stack frame**: its own n and where to resume. Five frames pile up.', duration: 10000 },
    { caption: 'The base case returns 0, and the answers flow back up: 1, 3, 6, then 10. Each frame is popped as soon as it has its answer.', duration: 9000 },
    { caption: 'The loop needs no new frames. It runs inside one call and updates a single variable s: 0, 1, 3, 6, 10. Same answer, same number of additions.', duration: 9000 },
    {
      caption: 'With n = 100,000 the recursive version needs 100,001 frames at once. The call stack has a size limit, so it overflows: `RecursionError`. The loop still uses one frame and prints 5000050000.',
      duration: 11000,
      checkpoint: { prompt: 'Now call both with n = 100,000. What happens?', options: ['Both print 5000050000', 'The loop prints it; the recursive one crashes', 'Both crash'], answer: 1, explanation: 'Recursion keeps one frame per waiting call, so 100,001 frames overflow the call stack. The loop keeps only i and s.' },
    },
    { caption: 'Side by side: **same time, O(n)**, but recursion costs O(n) extra space for frames and can overflow. It earns its place on branching problems such as trees, where the code mirrors the problem and a loop would need its own stack.', duration: 12000 },
    { caption: 'Any recursion can become a loop: carry the result in a variable for a simple chain, or push sub-problems onto your own stack for branching ones. Interview answer: same time; recursion pays O(depth) stack space and risks overflow; I use it when depth is small and the problem branches.', duration: 13000 },
  ],
  Scene,
});
