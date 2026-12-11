'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the head (first item) of each call accent · the rest of the list info
 *   the base case warning · values returned on the way back success
 */

const LIST = [3, 1, 4];
const SUMS = [8, 5, 4, 0]; // total of LIST[k:]
const LY = (k: number) => 260 + k * 95;
const CELL = 60;
const PITCH = 66;
const LX0 = 50;

const POW = [10, 5, 2, 1, 0];
const POW_RET = ['32 × 32 = 1024', '4 × 4 × 2 = 32', '2 × 2 = 4', '1 × 1 × 2 = 2', 'base: 1'];
const PY = (k: number) => 250 + k * 82;
const PX = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const listRows = c.pick<number>({ 0: 1, 1: 2, 2: 3, 3: 4 });
  const listBack = s >= 4;
  const powRows = c.pick<number>({ 0: 0, 5: 5 });
  const powBack = c.pick<number>({ 0: 0, 6: 3, 7: 5 }); // how many rows (from the bottom) have returned

  return (
    <>
      <SceneTitle sub="each call works on a smaller piece and trusts recursion for the rest">Recursion on lists and numbers</SceneTitle>

      <Swimlane x={20} y={140} w={470} h={585} title="sum of a list" sub="head + total(rest)" active={s <= 4} dim={s >= 5 && s <= 7} />
      <Swimlane x={510} y={140} w={470} h={585} title="fast power x^n" sub="halve n each call" active={s >= 5 && s <= 7} dim={s <= 4} />

      {/* sum of a list: each row is one call on a shorter list */}
      {Array.from({ length: listRows }, (_, k) => {
        const vals = LIST.slice(k);
        const hl: Record<number, Tone> = vals.length ? { 0: 'accent' } : {};
        vals.forEach((_, i) => i > 0 && (hl[i] = 'info'));
        const x = LX0 + k * PITCH;
        const ret = k === 3 ? 'base: 0' : listBack ? `${LIST[k]} + ${SUMS[k + 1]} = ${SUMS[k]}` : `${LIST[k]} + ?`;
        return (
          <g key={`row${k}`}>
            {vals.length ? (
              <Cells values={vals} x={x} y={LY(k)} cell={CELL} gap={6} highlight={hl} indices={false} />
            ) : (
              <Box x={x + CELL / 2} y={LY(k)} w={CELL} h={CELL} label="[ ]" labelSize="sm" mono tone="warning" fill="soft" glow={s === 3} glowTone="warning" />
            )}
            <Label x={335} y={LY(k)} anchor="start" size="sm" mono tone={k === 3 ? 'warning' : listBack ? 'success' : 'muted'} delay={listBack ? (3 - k) * 0.45 : 0.3}>{ret}</Label>
          </g>
        );
      })}
      <Label x={255} y={LY(0) + 300 + 60} size="sm" tone="success" show={listBack} delay={1.5}>total([3, 1, 4]) = 8</Label>

      {/* fast power: each row halves n */}
      {POW.slice(0, powRows).map((n, k) => {
        const returned = k >= POW.length - powBack;
        const tone: Tone = n === 0 ? 'warning' : returned ? 'success' : 'info';
        return (
          <g key={`p${n}`}>
            <Box x={PX} y={PY(k)} w={190} h={54} label={`power(2, ${n})`} labelSize="sm" mono tone={tone} fill="soft" from="down" delay={k * 0.3} glow={s === 7 && k === 0} glowTone="success" />
            <Label x={PX + 110} y={PY(k)} anchor="start" size="sm" mono tone={n === 0 ? 'warning' : returned ? 'success' : 'faint'} delay={returned ? (POW.length - 1 - k) * 0.35 : k * 0.3}>
              {n === 0 || returned ? POW_RET[k] : 'waiting'}
            </Label>
          </g>
        );
      })}
      <Label x={745} y={680} size="sm" tone="accent" show={s >= 7} delay={0.6}>5 calls instead of 10: O(log n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Shrink the input',
  steps: [
    { caption: 'Recursion fits any structure that contains a **smaller copy of itself**. A list is its first item (the **head**) plus a shorter list (the **rest**). So the sum of `[3, 1, 4]` is 3 + the sum of `[1, 4]`.', duration: 10000 },
    { caption: '`total([3, 1, 4])` takes its head, 3, and calls `total([1, 4])` for the rest. It waits for that answer.', duration: 7500 },
    { caption: '`total([1, 4])` does the same: head 1, then calls `total([4])`.', duration: 6000 },
    { caption: '`total([4])` calls `total([])`. An empty list is the **base case**: its sum is 0, with no further call. Each call shrank the list by one, so this was guaranteed to arrive.', duration: 9500 },
    { caption: 'Answers flow back up: 4 + 0 = 4, then 1 + 4 = 5, then 3 + 5 = **8**. The same shape works for counting, finding the max, or reversing a string.', duration: 9000 },
    { caption: 'Now a number. Computing 2¹⁰ by multiplying ten times takes 10 steps. But 2¹⁰ = (2⁵)². So `power(2, 10)` asks for `power(2, 5)`, which asks for `power(2, 2)`: each call **halves** n, down to the base case n = 0.', duration: 11500 },
    { caption: 'Back up: `power(2, 0)` returns 1. n = 1 is odd, so it squares the half and multiplies by x once more: 1 × 1 × 2 = 2. n = 2 is even: 2 × 2 = 4.', duration: 9500 },
    {
      caption: '`power(2, 5)` gets half = 4 and, since 5 is odd, returns 4 × 4 × 2 = 32. Then `power(2, 10)` returns 32 × 32 = **1024**. Only 5 calls instead of 10, because halving reaches 0 in about log₂ n steps: O(log n).',
      duration: 12000,
      checkpoint: { prompt: 'power(2, 5) receives half = power(2, 2) = 4. What does it return?', options: ['16', '32', '8'], answer: 1, explanation: '5 is odd, so 5 = 2 + 2 + 1: square the half (16) and multiply by x once more: 16 × 2 = 32.' },
    },
    { caption: 'Interview answer: recursion on a structure shrinks the input each call, to the rest of a list or half the exponent, until a trivial base case. Sum is head + sum(rest), O(n); fast power squares the half, O(log n). In real code pass an index instead of slicing, because each slice copies the list.', duration: 12500 },
  ],
  Scene,
});
