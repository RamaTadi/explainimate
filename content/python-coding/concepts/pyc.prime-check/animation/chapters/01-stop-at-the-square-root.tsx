'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: full groups info · the remainder accent · "divides, so not prime" danger · prime success
 */

const CODE = 'def is_prime(n):\n    if n < 2:\n        return False\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            return False\n        d += 1\n    return True';
const ROW = 32;
const X0 = 72;
const Y0 = 545;
const DOT = 22;

/** d = 0 means "one long row, not grouped yet"; square = draw the full d x d square. */
const FRAMES: Record<number, { n: number; d: number; square?: boolean }> = {
  0: { n: 29, d: 0 },
  2: { n: 29, d: 2 },
  3: { n: 29, d: 3 },
  4: { n: 29, d: 4 },
  5: { n: 29, d: 5 },
  6: { n: 29, d: 6, square: true },
  8: { n: 15, d: 2 },
  9: { n: 15, d: 3 },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const { n, d, square } = c.pick(FRAMES);
  const groups = d ? Math.floor(n / d) : 0;
  const rest = d ? n % d : 0;
  const end = s >= 10;
  const testing = d > 0 && !square && !end;
  const place = (i: number): [number, number] => (d === 0 ? [X0 + i * 30, Y0] : [X0 + Math.floor(i / d) * ROW + (testing && i >= groups * d ? 26 : 0), Y0 + (i % d) * ROW]);
  const toneOf = (i: number): Tone => (s === 7 ? 'success' : s === 9 ? 'danger' : testing && i >= groups * d ? 'accent' : 'info');
  const watch: [string, string | number][] = [['n', n], ['d', d], ['d * d <= n', `${d * d} <= ${n}`], ...(testing ? ([['n % d', rest]] as [string, number][]) : [])];

  return (
    <>
      <SceneTitle sub="split n into equal groups and look at what is left over">Is this number prime?</SceneTitle>
      <CodeBlock
        x={40} y={125} w={480} lineH={33} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 5, 6], 3: [5, 6, 8], 6: [5], 7: [9], 8: [5, 6, 8], 9: [6, 7], 10: [] })}
        highlightTone={s === 9 ? 'danger' : s === 7 ? 'success' : 'accent'}
      />
      <Table columns={['name', 'value']} colW={[180, 200]} rowH={46} x={550} y={140} rows={watch} rowKeys={watch.map(([k]) => k)} highlightRows={s === 9 ? { 3: 'danger' } : square ? { 2: 'warning' } : testing ? { 3: 'accent' } : {}} show={d > 0 && !end} />

      <Label x={60} y={495} anchor="start" size="sm" tone="muted" show={!end}>
        {d === 0 ? `n = ${n}` : square ? 'a 6 by 6 square needs 36 dots' : `${n} dots in columns of ${d}`}
      </Label>
      {!end && Array.from({ length: n }, (_, i) => {
        const [x, y] = place(i);
        return <Box key={i} x={x} y={y} w={DOT} h={DOT} radius={6} fill="solid" tone={toneOf(i)} delay={i * 0.012} />;
      })}
      {square && !end && Array.from({ length: d * d - n }, (_, k) => {
        const [x, y] = place(n + k);
        return <Box key={`gap${k}`} x={x} y={y} w={DOT} h={DOT} radius={6} fill="none" tone="faint" strokeWidth="hair" delay={0.9} />;
      })}

      <Label x={620} y={570} anchor="start" size="sm" tone="info" weight={600} show={testing}>{`${groups} full groups of ${d}`}</Label>
      <Label x={620} y={615} anchor="start" size="sm" tone={rest ? 'accent' : 'danger'} weight={650} show={testing} delay={0.9}>{`${rest} left over`}</Label>
      <Label x={620} y={660} anchor="start" size="sm" tone={rest ? 'muted' : 'danger'} show={testing} delay={1.2}>{rest ? `${d} does not divide ${n}` : `${d} divides ${n}: not prime`}</Label>
      <Label x={360} y={580} anchor="start" size="sm" tone="warning" wrap={560} weight={600} show={s === 6} delay={0.9}>6 × 6 = 36 is more than 29: stop</Label>
      <Label x={360} y={580} anchor="start" size="md" mono tone="success" weight={650} show={s === 7}>is_prime(29) → True</Label>
      <Label x={360} y={640} anchor="start" size="sm" tone="muted" wrap={560} show={s === 7} delay={0.5}>a pair with both numbers 6 or more needs at least 36</Label>

      <Table columns={['n', 'result', 'why']} colW={[100, 150, 520]} rowH={50} x={60} y={500} rows={[[29, 'True', 'nothing from 2 to 5 divides it'], [15, 'False', '15 % 3 is 0'], [1, 'False', 'below 2']]} highlightRows={{ 0: 'success', 1: 'danger', 2: 'danger' }} show={end} />
    </>
  );
}

export default defineChapter({
  title: 'Look for a divisor, stop at the square root',
  steps: [
    { caption: 'A **prime** is a whole number, 2 or bigger, that only 1 and itself divide with nothing left over. Is 29 prime? Here it is as 29 dots.' },
    { caption: 'First the guard: anything below 2 (0, 1, negative numbers) is not prime. 29 passes.', duration: 6000 },
    { caption: 'Try the divisor `d = 2`. The dots form 14 full groups of 2, with **1 left over**. That leftover is the **remainder**, which Python writes as `29 % 2`. Not 0, so 2 does not divide 29.' },
    { caption: '`d = 3`: 9 groups and 2 left over. Move on.', duration: 5500 },
    { caption: '`d = 4`: 7 groups and 1 left over.', duration: 5000 },
    { caption: '`d = 5`: 5 groups and 4 left over. Still no clean split.', duration: 5500 },
    {
      caption: 'Now `d = 6`, and 6 × 6 = 36 is already more than 29. The loop **stops here**, long before it reaches 28.',
      checkpoint: {
        prompt: '2, 3, 4 and 5 all left a remainder. d becomes 6. What does the loop do?',
        options: ['Try 6, then 7, all the way to 28', 'Stop: 6 × 6 is more than 29', 'Return False'],
        answer: 1,
        explanation: 'The condition d * d <= n is 36 <= 29, which is false, so the loop ends.',
      },
    },
    { caption: 'Why is that safe? Divisors come in pairs, like 3 × 5 = 15. A pair where both numbers are 6 or more gives at least 36, too big for 29. The smaller one would have been found already. So 29 **is prime**.', duration: 13000 },
    { caption: 'Compare 15. With `d = 2` there is 1 left over, so the loop carries on.', duration: 5500 },
    { caption: '`d = 3` gives 5 full groups and **nothing left over**. 3 divides 15, so line 7 returns `False` at once.' },
    { caption: 'In the interview: rule out numbers below 2, then try divisors while `d * d <= n`. That is about √n steps, **O(√n)**, instead of n. Keep the `<=`, or 9 and 25 will look prime.' },
  ],
  Scene,
});
