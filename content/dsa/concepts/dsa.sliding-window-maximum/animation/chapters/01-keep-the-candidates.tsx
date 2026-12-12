'use client';
import { Box, Cells, Highlight, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the new value being read accent · the window info
 *   indices in the deque (candidates) success · popped indices danger
 *   window maxima written to the output warning
 */

const NUMS = [1, 3, -1, -3, 5, 3, 6, 7];
const K = 3;

/** Run the deque scan over indices 0..upto-1; also report what the last index popped. */
function run(upto: number) {
  const dq: number[] = [];
  const out: number[] = [];
  let expired: number[] = [];
  let poppedBack: number[] = [];
  for (let i = 0; i < upto; i++) {
    expired = [];
    poppedBack = [];
    if (dq.length && dq[0]! <= i - K) expired.push(dq.shift()!);
    while (dq.length && NUMS[dq[dq.length - 1]!]! < NUMS[i]!) poppedBack.push(dq.pop()!);
    dq.push(i);
    if (i >= K - 1) out.push(NUMS[dq[0]!]!);
  }
  return { dq, out, expired, poppedBack };
}

// step -> how many indices have been read (steps 1..8 read index step-1)
const UPTO: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8 };

const CELL = 76;
const GAP = 10;
const AX = 161;
const AY = 300;
const cx = (i: number) => cellX(AX, i, CELL, GAP);
const DQX = (p: number) => 290 + p * 160;
const DQY = 660;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const upto = c.pick(UPTO);
  const cur = s >= 1 && s <= 8 ? upto - 1 : -1;
  const { dq, out, expired, poppedBack } = run(upto);
  const lo = Math.max(0, cur - K + 1);
  const hl: Record<number, Tone> = {};
  dq.forEach((i) => (hl[i] = 'success'));
  [...expired, ...poppedBack].forEach((i) => (hl[i] = 'danger'));
  if (cur >= 0) hl[cur] = 'accent';
  const outVals = NUMS.map((_, i) => (i >= K - 1 && i - (K - 1) < out.length ? out[i - (K - 1)]! : null));
  const outHl: Record<number, Tone> = {};
  if (cur >= K - 1) outHl[cur] = 'warning';
  const popped = [...expired.map((i) => `front: i=${i} left the window`), ...(poppedBack.length ? [`back: popped ${poppedBack.map((i) => NUMS[i]).join(', ')}`] : [])];

  return (
    <>
      <SceneTitle sub={`the largest value in every window of k = ${K}`}>Sliding window maximum</SceneTitle>

      <Highlight x={(cx(lo) + cx(Math.max(cur, 0))) / 2} y={AY} w={(Math.max(cur, 0) - lo + 1) * (CELL + GAP) + 14} h={CELL + 22} tone="info" show={cur >= 0} label="window" />
      <Cells values={NUMS} x={AX} y={AY} cell={CELL} gap={GAP} highlight={hl} />
      <Label x={AX - 14} y={AY} size="sm" mono tone="muted" anchor="end">nums</Label>
      <Cells values={outVals} x={AX} y={460} cell={CELL} gap={GAP} highlight={outHl} indices={false} label="max of the window ending here" show={s >= 3} />

      {/* the deque */}
      <Box x={500} y={DQY} w={620} h={96} tone="faint" fill="none" dashed radius={16} tag="deque of indices (values decrease front to back)" />
      <Label x={178} y={DQY} size="sm" tone="faint" anchor="end">front</Label>
      <Label x={822} y={DQY} size="sm" tone="faint" anchor="start">back</Label>
      {dq.map((i, p) => (
        <Box key={`q${i}`} x={DQX(p)} y={DQY} w={140} h={64} label={`i=${i} · ${NUMS[i]}`} labelSize="sm" mono tone={i === cur ? 'accent' : 'success'} fill="soft" from="left" glow={p === 0 && s === 5} />
      ))}
      <Label key={`pop${s}`} x={500} y={545} size="sm" tone="danger" weight={620} delay={0.3} show={popped.length > 0 && s >= 1 && s <= 8}>{popped.join(' · ')}</Label>
      <Label x={500} y={545} size="sm" tone="success" weight={620} show={s === 9}>each index pushed once, popped at most once: O(n)</Label>
      <Label x={500} y={545} size="sm" tone="muted" show={s === 0}>rescanning every window: O(n·k)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep only the candidates',
  steps: [
    { caption: 'For `[1, 3, -1, -3, 5, 3, 6, 7]` and k = 3, report the **largest value in every window** of 3. Rescanning each window costs O(n·k). A **deque**, a queue you can add to and remove from at both ends, does it in O(n).', duration: 11000 },
    { caption: 'The deque holds **indices** of values that could still be a window maximum. Read 1 at index 0: push it on the back.', duration: 8000 },
    { caption: 'Read 3. It is bigger than 1 at the back, and it stays in the window longer, so 1 can **never** be a maximum again. Pop 1 from the back, then push index 1.', duration: 10000 },
    { caption: 'Read -1: smaller than 3, so it might be a maximum later, after 3 leaves. Push it. The first window is full: its maximum is at the **front**, 3.', duration: 9500 },
    { caption: 'Read -3: smaller than -1, push it. The values in the deque decrease from front to back: 3, -1, -3. The front, 3, is again the maximum.', duration: 9000 },
    {
      caption: 'Read 5 at index 4. The window is now indices 2 to 4, so index 1 at the **front** has expired: drop it. Then 5 beats -3 and -1 at the back: pop both. Only index 4 is left. Maximum: 5.',
      duration: 12000,
      checkpoint: { prompt: 'The deque holds indices 1, 2, 3 (values 3, -1, -3). 5 arrives at index 4, so the window is indices 2 to 4. What is left in the deque?', options: ['1 and 4', 'Only 4', '2, 3 and 4'], answer: 1, explanation: 'Index 1 has slid out of the window, so it leaves from the front. -3 and -1 are smaller than 5, so they leave from the back. Only index 4 remains.' },
    },
    { caption: 'Read 3: smaller than 5, push it. Deque values 5, 3. Maximum: 5.', duration: 7000 },
    { caption: 'Read 6: it pops 3 and then 5 from the back. Maximum: 6.', duration: 7000 },
    { caption: 'Read 7: it pops 6. Maximum: 7. The output is `[3, 3, 5, 5, 6, 7]`.', duration: 7500 },
    { caption: 'Why O(n)? Every index is pushed once and popped at most once, from the front or the back. Why **indices**? A value cannot tell you it has left the window; an index can, by comparing it with `i - k`.', duration: 11000 },
    { caption: 'Interview answer: keep a deque of indices with decreasing values. Drop the front when it leaves the window, pop smaller values off the back, push the new index, and read the maximum at the front. O(n) time, O(k) space.', duration: 11000 },
  ],
  Scene,
});
