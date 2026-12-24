'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: product of the left side accent · product of the right side info · finished answers success · the mistake danger
 */

const CODE = 'def product_except_self(nums):\n    out, left = [], 1\n    for x in nums:\n        out.append(left)\n        left *= x\n    right = 1\n    for i in range(len(nums) - 1, -1, -1):\n        out[i] *= right\n        right *= nums[i]\n    return out';
const NUMS = [2, 3, 4, 5];
const X = 60;
const GAP = 48;
const colX = (i: number) => cellX(X, i, 72, GAP);
const NY = 545;
const OY = 685;
const VX = 800;

type Next = readonly (readonly [string | number, number])[];

/** A variable's box. The old value stays until each new one [value, delay] lands on top of it. */
function Slot({ id, x, y, w = 72, base, next = [], tone = 'accent', tag, show = true }: { id: string; x: number; y: number; w?: number; base: string | number; next?: Next; tone?: Tone; tag?: string; show?: boolean }) {
  return (
    <>
      <Box x={x} y={y} w={w} h={72} mono label={String(base)} tag={tag} tone="muted" show={show} />
      {next.map(([v, d], k) => (
        <Box key={`${id}-${k}`} x={x} y={y} w={w} h={72} mono label={String(v)} tone={tone} delay={d} show={show} />
      ))}
    </>
  );
}

/** out[i] at the start of each step, and what lands during it. */
const OUT: Record<number, { base: (string | number)[]; next: Record<number, Next> }> = {
  0: { base: ['', '', '', ''], next: {} },
  2: { base: ['', '', '', ''], next: { 0: [[1, 1.3]] } },
  3: { base: [1, '', '', ''], next: { 1: [[2, 1.2]], 2: [[6, 2.7]], 3: [[24, 4.2]] } },
  4: { base: [1, 2, 6, 24], next: { 3: [[24, 1.4]] } },
  5: { base: [1, 2, 6, 24], next: { 2: [[30, 1.4]] } },
  6: { base: [1, 2, 30, 24], next: { 1: [[40, 1.2]], 0: [[60, 3.2]] } },
  7: { base: [60, 40, 30, 24], next: {} },
};
const LEFT: Record<number, [number, Next]> = { 2: [1, [[2, 2]]], 3: [2, [[6, 1.7], [24, 3.2], [120, 4.7]]], 4: [120, []] };
const RIGHT: Record<number, [number, Next]> = { 4: [1, [[5, 2.1]]], 5: [5, [[20, 2.1]]], 6: [20, [[60, 1.9]]] };
/** Trips from a running product to out: [column, value, delay]. */
const TRIPS: Record<number, [number, number, number][]> = {
  2: [[0, 1, 0.4]],
  3: [[1, 2, 0.3], [2, 6, 1.8], [3, 24, 3.3]],
  4: [[3, 1, 0.5]],
  5: [[2, 5, 0.5]],
  6: [[1, 20, 0.3], [0, 60, 2.3]],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const leftPass = c.during(2, 3);
  const rightPass = c.during(4, 6);
  const idea = s === 1;
  const trap = s === 8;
  const out = c.pick(OUT);
  const left = c.pick(LEFT);
  const right = c.pick(RIGHT);
  const from: [number, number] = leftPass ? [VX, 195] : [VX, 335];
  const hl: Record<number, Tone> = idea ? { 0: 'accent', 1: 'accent', 3: 'info' } : c.pick<Record<number, Tone>>({ 0: { 1: 'accent', 2: 'accent', 3: 'accent' }, 1: {}, 2: { 0: 'accent' }, 3: { 1: 'accent', 2: 'accent', 3: 'accent' }, 4: { 3: 'info' }, 5: { 2: 'info' }, 6: { 0: 'info', 1: 'info' }, 7: {} });

  return (
    <>
      <SceneTitle sub="each position: multiply all the other numbers">Product except self</SceneTitle>
      <CodeBlock x={40} y={125} w={670} lineH={31} code={CODE} focus highlightTone={rightPass ? 'info' : 'accent'} highlight={c.pick<number[]>({ 0: [], 2: [2, 3, 4, 5], 3: [3, 4, 5], 4: [6, 7, 8, 9], 5: [7, 8, 9], 7: [10], 8: [] })} />

      <Slot id={`l${s}`} x={VX} y={195} w={130} base={left[0]} next={left[1]} tag="left" show={c.during(2, 6)} />
      <Slot id={`r${s}`} x={VX} y={335} w={130} base={right[0]} next={right[1]} tone="info" tag="right" show={rightPass} />

      <Cells values={trap ? [2, 0, 4] : NUMS} x={X} y={NY} gap={GAP} label="nums" indices={false} highlight={trap ? { 1: 'danger' } : hl} />

      <Label x={X} y={627} anchor="start" size="sm" mono tone="muted" show={s >= 2 && !trap}>out</Label>
      {NUMS.map((_, i) => (
        <Slot key={i} id={`o${s}${i}`} x={colX(i)} y={OY} base={out.base[i] ?? ''} next={s === 7 ? [[out.base[i] ?? '', 0]] : out.next[i] ?? []} tone={rightPass || s === 7 ? 'success' : 'accent'} show={s >= 2 && !trap && s < 9} />
      ))}
      {(TRIPS[s] ?? []).map(([i, v, d]) => (
        <Travel key={`${s}-${i}`} path={[from, [colX(i), OY]]} label={leftPass ? String(v) : `×${v}`} tone={leftPass ? 'accent' : 'info'} delay={d} duration={0.9} absorb />
      ))}

      <Label x={X} y={627} anchor="start" size="sm" mono tone="muted" show={s === 0}>wanted</Label>
      <Box x={colX(0)} y={OY} w={72} h={72} mono label="60" tone="success" show={s === 0 || s >= 9} />
      <Label x={X + 110} y={OY} anchor="start" size="md" mono tone="accent" show={s === 0} delay={0.5}>= 3 × 4 × 5</Label>

      <Label x={(colX(0) + colX(1)) / 2} y={625} size="sm" mono tone="accent" show={idea} delay={0.4}>2 × 3 = 6</Label>
      <Label x={colX(3)} y={625} size="sm" mono tone="info" show={idea} delay={0.9}>5</Label>
      <Label x={colX(2)} y={625} size="sm" tone="muted" show={idea}>skip</Label>
      <Label x={colX(2)} y={690} size="md" mono tone="success" weight={650} show={idea} delay={1.5}>6 × 5 = 30</Label>

      <Label key={`why${s}`} x={580} y={NY} anchor="start" size="sm" wrap={390} tone={s === 7 ? 'success' : rightPass ? 'info' : 'accent'} show={c.during(2, 7)}>
        {s === 7 ? 'left side × right side' : rightPass ? 'right to left: multiply in what is after' : 'left to right: write what is before'}
      </Label>

      <Label x={X} y={650} anchor="start" size="sm" mono tone="success" show={trap}>correct answer: [0, 8, 0]</Label>
      <Label x={X} y={700} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.6}>total // x: 0 // 0 is an error</Label>
      {s >= 9 && [40, 30, 24].map((v, i) => <Box key={v} x={colX(i + 1)} y={OY} w={72} h={72} mono label={String(v)} tone="success" />)}
      <Label x={580} y={OY} anchor="start" size="sm" tone="success" wrap={390} show={s >= 9}>two passes: O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'What is before it, times what is after it',
  steps: [
    { caption: 'Each position of the answer is the product of all the **other** numbers. For the first position that is 3 × 4 × 5 = 60. Division is not allowed.' },
    { caption: 'The idea: skip the 4, and the rest falls into two parts. Everything **before** it gives 2 × 3 = 6, everything **after** it gives 5. The answer there is 6 × 5 = 30.', duration: 10500 },
    { caption: 'First pass, left to right. `left` is the product of everything before the current position. Nothing is before 2, so write **1**. Then multiply 2 into `left`.' },
    { caption: 'The same for the rest: write `left`, then multiply the current number in. `out` now holds the product of everything **before** each position.', duration: 9500 },
    { caption: 'Second pass, right to left. `right` is the product of everything after. Nothing is after 5, so 24 × 1 stays **24**. Then `right` becomes 5.', duration: 9500 },
    {
      caption: 'At the 4, `out` holds 6 and `right` is 5: 6 × 5 = **30**. Then 4 is multiplied into `right`, which becomes 20.',
      checkpoint: {
        prompt: 'At the 4, out holds 6 and right is 5. What does out hold after line 8?',
        options: ['11', '30', '120'],
        answer: 1,
        explanation: 'Line 8 multiplies: 6 × 5 = 30. The 4 itself is never part of it.',
      },
    },
    { caption: 'Two more: 2 × 20 = **40**, then 1 × 60 = **60**.', duration: 7000 },
    { caption: 'The result is **[60, 40, 30, 24]**. No division, and no list was read more than twice.', duration: 6500 },
    { caption: 'Why not divide the total product by each number? One **zero** breaks it: the total is 0, and 0 divided by 0 is an error. The two-pass version needs no special case.', duration: 10500 },
    { caption: 'In the interview: product of the left side times product of the right side, in **two passes**. For n numbers that is O(n) time.', duration: 7500 },
  ],
  Scene,
});
