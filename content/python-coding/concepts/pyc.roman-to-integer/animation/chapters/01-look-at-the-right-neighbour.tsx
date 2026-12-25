'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the number being handled accent · its right neighbour info · added success · subtracted warning · wrong answer danger
 */

const CODE = 'def roman_to_int(s):\n    nums = [VALUES[ch] for ch in s]\n    total = 0\n    for n, right in zip(nums, nums[1:] + [0]):\n        if n < right:\n            total -= n\n        else:\n            total += n\n    return total';
const LETTERS = ['C', 'X', 'C', 'I', 'V'];
const NUMS = [100, 10, 100, 1, 5];
const SIGN = ['+100', '−10', '+100', '−1', '+5'];
const TOTAL = [0, 100, 90, 190, 189, 194];
const VALUES: [string, number][] = [['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]];
const X = 60;
const CELL = 84;
const GAP = 14;
const LY = 510;
const NY = 603;
const SY = 688;
const TX = 830;
const TY = 603;
const cx = (i: number) => cellX(X, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 2;
  const running = c.during(2, 6);
  const n = NUMS[i] ?? 0;
  const right = NUMS[i + 1] ?? 0;
  const minus = running && n < right;
  const trap = s === 8;
  const done = running ? i + 1 : s >= 7 ? 5 : 0;
  const total = TOTAL[done]!;
  const signTone = (k: number): Tone => (SIGN[k]!.startsWith('+') ? 'success' : 'warning');
  const hl: Record<number, Tone> = running ? { [i]: 'accent', ...(i < 4 ? { [i + 1]: 'info' } : {}) } : {};

  return (
    <>
      <SceneTitle sub="usually add, sometimes subtract">Roman numeral to integer</SceneTitle>
      <CodeBlock x={40} y={125} w={745} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 7, 8], 3: [4, 5, 6], 4: [4, 7, 8], 5: [4, 5, 6], 6: [4, 7, 8], 7: [9], 8: [], 9: [] })} />

      <Label x={825} y={140} anchor="start" size="sm" mono tone="muted">VALUES</Label>
      {VALUES.map(([ch, v], k) => (
        <g key={ch}>
          <Label x={835} y={178 + k * 38} anchor="start" size="sm" mono weight={650} tone={s <= 1 && LETTERS.includes(ch) ? 'accent' : 'muted'}>{ch}</Label>
          <Label x={955} y={178 + k * 38} anchor="end" size="sm" mono tone={s <= 1 && LETTERS.includes(ch) ? 'accent' : 'muted'}>{String(v)}</Label>
        </g>
      ))}

      <Cells values={LETTERS} x={X} y={LY} cell={62} gap={GAP + CELL - 62} indices={false} show={s === 0} />
      {s >= 1 && LETTERS.map((ch, k) => <Label key={k} x={cx(k)} y={LY + 14} size="md" mono weight={650} tone={running && k === i ? 'accent' : 'muted'}>{ch}</Label>)}
      <Cells values={NUMS} x={X} y={NY} cell={CELL} gap={GAP} indices={false} highlight={hl} dim={running ? NUMS.map((_, k) => k).filter((k) => k < i) : []} show={s >= 1} delay={s === 1 ? 0.8 : 0} stagger={s === 1 ? 0.25 : 0} />
      {s === 1 && LETTERS.map((ch, k) => <Travel key={k} path={[[895, 178 + 38 * VALUES.findIndex((e) => e[0] === ch)], [cx(k), NY]]} label={String(NUMS[k])} tone="accent" delay={0.2 + k * 0.25} duration={0.9} absorb />)}

      <Label key={`q${s}`} x={i < 4 ? (cx(i) + cx(i + 1)) / 2 : cx(4) + 66} y={LY + 14} size="md" mono weight={650} tone={minus ? 'warning' : 'success'} show={running} delay={0.5}>{i < 4 ? (minus ? '<' : '>') : '> 0'}</Label>
      {SIGN.map((g, k) => (
        <Label key={`${g}${k}`} x={cx(k)} y={SY} size="sm" mono weight={650} tone={trap ? 'danger' : signTone(k)} show={trap || k < done} delay={running && k === i ? 0.9 : trap ? 0.3 : 0}>{trap ? `+${NUMS[k]}` : g}</Label>
      ))}

      <Label x={TX} y={TY - 72} size="sm" mono tone="muted" show={s >= 2}>{trap ? 'all added' : 'total'}</Label>
      <Box key={`o${s}`} x={TX} y={TY} w={170} h={84} label={String(running ? TOTAL[i] : '')} labelSize="lg" mono tone="muted" show={running} from="none" />
      <Box key={`bg${s}`} x={TX} y={TY} w={170} h={84} show={s >= 2} delay={running ? 2.1 : 0} tone="muted" />
      <Box key={`n${s}`} x={TX} y={TY} w={170} h={84} label={trap ? '216' : String(total)} labelSize="lg" mono fill="soft" tone={trap ? 'danger' : s >= 7 ? 'success' : minus ? 'warning' : 'success'} show={s >= 2} delay={running ? 2.1 : trap ? 0.8 : 0} />
      {running && <Travel key={`t${s}`} path={[[cx(i), SY], [TX - 120, SY], [TX - 40, TY]]} label={SIGN[i]} tone={minus ? 'warning' : 'success'} delay={1.2} duration={0.9} absorb />}
      <Label x={TX} y={SY + 10} size="sm" tone="success" show={s === 7 || s >= 9} delay={0.4}>one pass: O(n)</Label>
      <Label x={TX} y={SY + 10} size="sm" tone="danger" show={trap} delay={1}>should be 194</Label>
    </>
  );
}

export default defineChapter({
  title: 'Convert a Roman numeral to an integer',
  steps: [
    { caption: 'Turn the Roman numeral CXCIV into a number. Each letter has a value. Normally you add them, but a smaller letter **before** a larger one is subtracted.', duration: 9000 },
    { caption: 'First translate every letter to its value with a dictionary.', duration: 5500 },
    { caption: 'Now compare each number with its **right neighbour**. 100 is not smaller than 10, so add it: 100.', duration: 7500 },
    {
      caption: '10 **is** smaller than the 100 on its right, so subtract it: 100 − 10 = 90.',
      duration: 7000,
      checkpoint: {
        prompt: 'The total is 100. The next number is 10, and the number on its right is 100. What happens?',
        options: ['Add 10, total 110', 'Subtract 10, total 90', 'Skip it'],
        answer: 1,
        explanation: 'A smaller value before a larger one is subtracted: XC means 100 − 10.',
      },
    },
    { caption: '100 is larger than 1. Add it: 190.', duration: 5500 },
    { caption: '1 is smaller than 5. Subtract it: 189.', duration: 5500 },
    { caption: 'The last number has no neighbour. The code pairs it with an extra **0**, so it is always added: 189 + 5 = 194.', duration: 8000 },
    { caption: 'CXCIV is **194**. You can also read it in groups: C is 100, XC is 90, IV is 4.', duration: 7000 },
    { caption: 'A trap: adding every letter gives **216**. That is right for simple numerals like XVI, so always test one with a subtraction, such as IV or XC.', duration: 9000 },
    { caption: 'In the interview: map letters to values, compare each with the next, subtract if the next is **larger**, otherwise add. One pass, so O(n).' },
  ],
  Scene,
});
