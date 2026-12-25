'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: the number being halved accent · the remainder (next bit) info · the finished answer success · the mistake danger
 */

const CODE = 'def to_binary(n):\n    if n == 0:\n        return "0"\n    bits = ""\n    while n > 0:\n        bits = str(n % 2) + bits\n        n = n // 2\n    return bits';
const ROWS: [number, number, number][] = [
  [13, 6, 1],
  [6, 3, 0],
  [3, 1, 1],
  [1, 0, 1],
];
const TX = 610;
const TY = 130;
const RH = 52;
const X = 60;
const BY = 590;
const bitX = (k: number) => cellX(X, k, 90, 12);
const BITS = ['1', '1', '0', '1'];
const PLACE = [8, 4, 2, 1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 4);
  const r = s - 1;
  const rows = ROWS.slice(0, c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }));
  const trap = s === 6;
  const landed = Math.min(s, 4);
  const check = s === 5;

  return (
    <>
      <SceneTitle sub="13 in binary is 1101">Decimal to binary</SceneTitle>
      <CodeBlock x={40} y={125} w={535} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6, 7], 5: [8], 6: [6], 7: [2, 3] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table columns={['n', 'n // 2', 'n % 2']} colW={[90, 120, 120]} rowH={RH} x={TX} y={TY} rows={rows.map((q) => [q[0], '', ''])} highlightRows={running ? { [r]: 'accent' } : {}} show={s >= 1 && s < 7} />
      {rows.map(([n, half, rem], k) => (
        <g key={n}>
          <Label x={TX + 104} y={TY + RH * (k + 1.5)} anchor="start" size="sm" mono show={s < 7} delay={k === r ? 0.5 : 0}>{String(half)}</Label>
          <Label x={TX + 224} y={TY + RH * (k + 1.5)} anchor="start" size="sm" mono weight={700} tone="info" show={s < 7} delay={k === r ? 0.9 : 0}>{String(rem)}</Label>
        </g>
      ))}
      <Label x={TX} y={430} anchor="start" size="sm" tone="muted" wrap={360} show={s === 1} delay={1}>13 = 6 × 2 with 1 left over</Label>
      <Label x={TX} y={430} anchor="start" size="sm" tone="muted" wrap={360} show={s === 4} delay={2.6}>n is now 0: the loop stops</Label>

      <Label x={bitX(0) - 45} y={BY - 72} anchor="start" size="sm" mono tone={trap ? 'success' : 'muted'} show={s >= 1}>{trap ? 'new bit in front' : 'bits'}</Label>
      {BITS.map((b, k) => {
        const fresh = running && k === 4 - s;
        return <Box key={`${s === 0 ? 'goal' : 'bit'}${k}`} x={bitX(k)} y={BY} w={90} h={76} mono label={b} tone={fresh ? 'info' : s >= 5 ? 'success' : 'ink'} show={s === 0 || k >= 4 - landed} delay={fresh ? 2.3 : 0} />;
      })}
      {running && <Travel key={`t${s}`} path={[[TX + 232, TY + RH * (r + 1.5)], [bitX(4 - s), BY]]} label={BITS[4 - s]} tone="info" delay={1.3} duration={1.1} absorb />}

      {PLACE.map((p, k) => (
        <Label key={p} x={bitX(k)} y={BY + 66} size="sm" mono tone="muted" show={s === 0 || check} delay={check ? 0.3 + k * 0.15 : 0}>{String(p)}</Label>
      ))}
      <Label x={bitX(0) - 45} y={BY + 118} anchor="start" size="sm" mono tone="success" show={s === 0 || check} delay={check ? 1.2 : 0.4}>8 + 4 + 0 + 1 = 13</Label>

      {trap && [...BITS].reverse().map((b, k) => <Box key={`w${k}`} x={bitX(k) + 500} y={BY} w={90} h={76} mono label={b} tone="danger" delay={0.8} />)}
      <Label x={bitX(0) + 455} y={BY - 72} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.8}>new bit at the end</Label>
      <Label x={bitX(0) - 45} y={BY + 72} anchor="start" size="sm" mono tone="success" show={trap}>1101 is 13</Label>
      <Label x={bitX(0) + 455} y={BY + 72} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.8}>1011 is 11</Label>

      <Label x={TX} y={190} anchor="start" size="sm" mono tone="success" show={s >= 7}>bin(13) = '0b1101'</Label>
      <Label x={TX} y={290} anchor="start" size="sm" tone="muted" wrap={360} show={s >= 7} delay={0.4}>n = 0 never enters the loop, so lines 2 and 3 return &quot;0&quot;</Label>
    </>
  );
}

export default defineChapter({
  title: 'Halve the number and collect the remainders',
  steps: [
    { caption: '**Binary** writes a number with only 0 and 1. Each digit, called a **bit**, stands for 8, 4, 2 or 1 here. 13 is 8 + 4 + 1, so its bits are 1101.' },
    { caption: 'Divide 13 by 2. `//` gives the whole part, 6, and `%` gives the **remainder**, 1. The remainder is the last bit of the answer.', duration: 9500 },
    { caption: 'Continue with 6. Half is 3 and nothing is left over, so the next bit is 0. It goes **in front**.', duration: 7000 },
    {
      caption: '3 is odd, so the remainder is **1**. Half of 3, without the fraction, is 1.',
      duration: 6500,
      checkpoint: {
        prompt: 'bits is "01" and n is 3. What is bits after this turn?',
        options: ['"011"', '"101"', '"001"'],
        answer: 1,
        explanation: '3 % 2 is 1, and line 6 puts the new bit in front: "1" + "01" gives "101".',
      },
    },
    { caption: 'The last turn: 1 % 2 is 1, and 1 // 2 is 0. Now n is 0, so the loop stops.', duration: 7500 },
    { caption: 'The answer is **"1101"**. Check it: one 8, one 4, no 2 and one 1 add up to 13.', duration: 7000 },
    { caption: 'A trap: the bits come out **last one first**. If you write `bits + str(n % 2)`, the text is backwards. 1011 is 11, not 13.', duration: 8500 },
    { caption: 'In the interview: divide by 2 until 0 and put each remainder **in front**. Treat 0 separately. Python\'s own `bin(13)[2:]` gives the same text.', duration: 9000 },
  ],
  Scene,
});
