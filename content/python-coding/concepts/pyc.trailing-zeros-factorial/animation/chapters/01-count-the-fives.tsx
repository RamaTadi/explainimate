'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: factors of 2 info · factors of 5 accent · the second 5 inside 25 warning · zeros of the answer success · the mistake danger
 */

const CODE = 'def trailing_zeros(n):\n    zeros = 0\n    while n > 0:\n        n //= 5\n        zeros += n\n    return zeros';
const NUMS = Array.from({ length: 25 }, (_, i) => i + 1);
const cx = (v: number) => 620 + ((v - 1) % 5) * 72;
const cy = (v: number) => 200 + Math.floor((v - 1) / 5) * 66;
const FIVES = [5, 10, 15, 20, 25];
const zx = (k: number) => 235 + k * 74;
const ZY = 615;
const VY = 485;
/** Values of n and zeros: [value, step, delay]. */
const N: [number, number, number][] = [[25, 0, 0], [5, 3, 0.3], [1, 5, 0.3], [0, 6, 0.3]];
const Z: [number, number, number][] = [[0, 0, 0], [5, 3, 2.6], [6, 5, 1.7]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = s === 1 || s === 2;
  const vars = s >= 3 && s !== 8;
  const trap = s === 8;
  const got = c.pick({ 0: 0, 3: 5, 5: 6, 8: 5, 9: 6 });
  const tone = (v: number): Tone => {
    if (s === 2 && v % 2 === 0) return 'info';
    if (v === 25 && (s === 4 || s === 5)) return 'warning';
    if (v === 25 && trap) return 'danger';
    if (s >= 2 && v % 5 === 0) return 'accent';
    return 'muted';
  };

  return (
    <>
      <SceneTitle sub="25! = 1 × 2 × 3 × … × 25: how many zeros does it end with?">Zeros at the end of a factorial</SceneTitle>
      <CodeBlock x={40} y={125} w={450} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 3: [3, 4, 5], 6: [3, 4, 5], 7: [6], 8: [3], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      {NUMS.map((v) => {
        const t = tone(v);
        return <Box key={v} x={cx(v)} y={cy(v)} w={62} h={56} mono labelSize="sm" label={String(v)} tone={t} fill={t === 'muted' ? 'surface' : 'soft'} glow={v === 25 && s === 4} glowTone="warning" />;
      })}

      <Box x={100} y={VY} w={70} h={62} mono label="2" tone="info" fill="soft" show={pair} />
      <Label x={165} y={VY} show={pair}>×</Label>
      <Box x={230} y={VY} w={70} h={62} mono label="5" tone="accent" fill="soft" show={pair} />
      <Label x={295} y={VY} show={pair}>=</Label>
      <Box x={375} y={VY} w={100} h={62} mono label="10" tone="success" fill="soft" show={pair} />
      <Label x={45} y={560} anchor="start" size="sm" tone="success" show={s === 1} delay={0.6}>each pair of a 2 and a 5 makes one zero</Label>
      <Label x={45} y={560} anchor="start" size="sm" tone="accent" show={s === 2} delay={0.6}>12 even numbers, only 5 multiples of 5</Label>

      <Label x={45} y={VY} anchor="start" size="sm" mono tone="muted" show={vars}>n</Label>
      {N.map(([v, at, d]) => <Box key={`n${v}`} x={115} y={VY} w={80} h={56} mono label={String(v)} show={vars && s >= at} delay={s === at ? d : 0} />)}
      <Label x={200} y={VY} anchor="start" size="sm" mono tone="muted" show={vars}>zeros</Label>
      {Z.map(([v, at, d]) => <Box key={`z${v}`} x={325} y={VY} w={80} h={56} mono label={String(v)} tone="success" show={vars && s >= at} delay={s === at ? d : 0} />)}
      <Label x={605} y={545} anchor="start" size="sm" tone="warning" weight={600} show={s === 4} delay={0.5}>25 = 5 × 5: two fives</Label>

      <Label x={45} y={ZY} anchor="start" size="sm" tone="muted" show={s >= 3}>zeros so far</Label>
      {[0, 1, 2, 3, 4, 5].map((k) => <Box key={`s${k}`} x={zx(k)} y={ZY} w={60} h={56} dashed tone="faint" fill="none" show={s >= 3} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <Box key={`o${k}`} x={zx(k)} y={ZY} w={60} h={56} mono label="0" tone="success" fill="soft" show={k < got} delay={s === 3 ? 1.2 + k * 0.25 : s === 5 && k === 5 ? 1.4 : 0} />)}
      {s === 3 && FIVES.map((v, k) => <Travel key={v} path={[[cx(v), cy(v)], [zx(k), ZY]]} label="5" tone="accent" delay={0.4 + k * 0.25} duration={0.9} absorb />)}
      {s === 5 && <Travel path={[[cx(25), cy(25)], [zx(5), ZY]]} label="5" tone="warning" delay={0.6} duration={0.9} absorb />}

      <Label x={45} y={700} anchor="start" size="md" mono show={s === 7 || s >= 9}>25! = 15511210043330985984</Label>
      <Label x={513} y={700} anchor="start" size="md" mono weight={700} tone="success" show={s === 7 || s >= 9} delay={s === 7 ? 0.5 : 0}>000000</Label>
      <Label x={45} y={VY} anchor="start" size="sm" mono tone="danger" weight={600} show={trap}>25 // 5 = 5</Label>
      <Label x={45} y={700} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={0.6}>one zero short: the second 5 inside 25 is missed</Label>
    </>
  );
}

export default defineChapter({
  title: 'Count the zeros at the end of n factorial',
  steps: [
    { caption: 'The **factorial** 25! multiplies all numbers from 1 to 25. The result is huge. How many zeros does it end with, without working it out?', duration: 7500 },
    { caption: 'A zero at the end means the number can be divided by 10, and 10 = **2 × 5**. So every pair of a 2 and a 5 among the factors makes one zero.', duration: 9000 },
    { caption: 'Every second number is even, so there are plenty of 2s. The 5s are rare and run out first. **Counting the 5s** is enough.', duration: 8500 },
    { caption: 'Every fifth number contains a 5. `25 // 5` divides and drops the remainder: **5** such numbers, so 5 zeros so far.', duration: 9000 },
    { caption: 'But look at 25. It is **5 × 5**, so it holds a second 5 that we haven\'t counted yet.', duration: 7000 },
    {
      caption: 'The loop divides again: `5 // 5 = 1`. That counts the multiples of 25, and adds the missing 5. Now there are **6**.',
      duration: 8500,
      checkpoint: {
        prompt: 'n is now 5 and zeros is 5. What does the next round of the loop do?',
        options: ['n becomes 1, zeros becomes 6', 'n becomes 0, zeros stays 5', 'n becomes 1, zeros becomes 10'],
        answer: 0,
        explanation: '5 // 5 = 1, and zeros += 1 gives 6.',
      },
    },
    { caption: 'Once more: `1 // 5` is 0. There is no multiple of 125 up to 25, nothing is added, and the loop ends.', duration: 7500 },
    { caption: 'The answer is **6**. The real number confirms it.', duration: 6000 },
    { caption: 'The trap: stopping after `n // 5`. That is correct for every n below 25, so small tests pass, but for 25 it gives 5.', duration: 8500 },
    { caption: 'In the interview: zeros come from 2 × 5, the 5s are the rare part, so add `n // 5`, `n // 25` and so on. n shrinks fivefold each round: **O(log n)**.' },
  ],
  Scene,
});
