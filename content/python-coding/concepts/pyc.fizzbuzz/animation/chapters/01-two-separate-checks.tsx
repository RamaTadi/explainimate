'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: number being tested accent · Fizz info · Buzz warning · FizzBuzz success · wrong output danger
 */

const CODE = 'def fizzbuzz(n):\n    for i in range(1, n + 1):\n        word = ""\n        if i % 3 == 0:\n            word += "Fizz"\n        if i % 5 == 0:\n            word += "Buzz"\n        print(word or i)';
const CHAIN = 'for i in range(1, n + 1):\n    if i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    elif i % 15 == 0:\n        print("FizzBuzz")\n    else:\n        print(i)';
const N = Array.from({ length: 15 }, (_, k) => k + 1);
const out = (i: number) => (i % 3 === 0 ? 'Fizz' : '') + (i % 5 === 0 ? 'Buzz' : '') || String(i);
const toneOf = (i: number): Tone => (i % 15 === 0 ? 'success' : i % 5 === 0 ? 'warning' : i % 3 === 0 ? 'info' : 'muted');
const W = 108;
const px = (i: number) => 104 + ((i - 1) % 8) * 115;
const py = (i: number) => (i <= 8 ? 560 : 650);
const GX = 760;
const G3 = 180;
const G5 = 275;
const WY = 390;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** The number under test, and how many numbers are printed after the step. */
  const i = c.pick({ 0: 0, 1: 1, 2: 3, 3: 5, 4: 0, 5: 15, 6: 0 });
  const done = c.pick({ 0: 0, 1: 1, 2: 3, 3: 5, 4: 14, 5: 15 });
  const before = c.pick({ 0: 0, 1: 0, 2: 1, 3: 3, 4: 5, 5: 14, 6: 15 });
  const by3 = i > 0 && i % 3 === 0;
  const by5 = i > 0 && i % 5 === 0;
  const trap = s === 6;
  const arrive = (k: number) => (k <= before ? 0 : i === k ? 3.5 : s === 4 ? 0.4 + (k - before) * 0.35 : 0.2);

  return (
    <>
      <SceneTitle sub="3 → Fizz, 5 → Buzz, both → FizzBuzz">FizzBuzz</SceneTitle>
      <CodeBlock x={40} y={125} w={500} lineH={38} code={CODE} show={!trap} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 8], 2: [4, 5, 8], 3: [6, 7, 8], 4: [], 5: [4, 5, 6, 7, 8], 6: [] })} />
      <CodeBlock x={40} y={125} w={500} lineH={35} code={CHAIN} show={trap} focus highlight={[2, 3]} highlightTone="danger" />

      <Box x={GX} y={G3} w={300} h={62} label={i ? `${i} % 3 == 0 ?` : 'i % 3 == 0 ?'} labelSize="sm" mono tone="muted" show={s >= 1 && !trap} />
      <Box key={`h3${s}`} x={GX} y={G3} w={300} h={62} tone="info" fill="soft" show={by3} delay={0.9} />
      <Box x={GX} y={G5} w={300} h={62} label={i ? `${i} % 5 == 0 ?` : 'i % 5 == 0 ?'} labelSize="sm" mono tone="muted" show={s >= 1 && !trap} />
      <Box key={`h5${s}`} x={GX} y={G5} w={300} h={62} tone="warning" fill="soft" show={by5} delay={1.6} />
      <Label key={`a${s}`} x={GX + 165} y={G3} anchor="start" size="sm" tone={by3 ? 'info' : 'muted'} weight={650} show={i > 0} delay={1}>{by3 ? 'yes' : 'no'}</Label>
      <Label key={`b${s}`} x={GX + 165} y={G5} anchor="start" size="sm" tone={by5 ? 'warning' : 'muted'} weight={650} show={i > 0} delay={1.8}>{by5 ? 'yes' : 'no'}</Label>
      <Label x={GX - 150} y={WY - 54} anchor="start" size="sm" mono tone="muted" show={i > 0}>word</Label>
      <Box x={GX} y={WY} w={300} h={68} dashed tone="faint" fill="none" show={i > 0} />
      <Label key={`e${s}`} x={GX} y={WY} size="sm" tone="faint" show={i > 0 && !by3 && !by5} delay={2}>empty</Label>
      <Box key={`f${s}`} x={GX - 72} y={WY} w={132} h={50} label="Fizz" mono tone="info" fill="soft" show={by3} delay={1.6} />
      <Box key={`g${s}`} x={GX + 72} y={WY} w={132} h={50} label="Buzz" mono tone="warning" fill="soft" show={by5} delay={2.4} />

      <Label x={50} y={500} anchor="start" size="sm" tone="muted">{s === 0 ? 'the numbers 1 to 15' : trap ? 'printed by this chain' : 'printed so far'}</Label>
      {N.map((k) => {
        const printed = k <= done;
        const wrong = trap && k === 15;
        const tone: Tone = wrong ? 'danger' : toneOf(k);
        return (
          <g key={k}>
            <Box x={px(k)} y={py(k)} w={W} h={62} label={String(k)} labelSize="sm" mono tone={i === k ? 'accent' : 'faint'} />
            <Box key={wrong ? 'w' : 'p'} x={px(k)} y={py(k)} w={W} h={62} show={printed} delay={wrong ? 0.8 : arrive(k)} tone={tone} />
            <Box key={wrong ? 'w2' : 'p2'} x={px(k)} y={py(k)} w={W} h={62} label={wrong ? 'Fizz' : out(k).length > 5 ? undefined : out(k)} labelSize="sm" mono show={printed} delay={wrong ? 0.8 : arrive(k)} tone={tone} fill="soft">
              {k === 15 && !wrong && (
                <>
                  <Label y={-13} size="xs" mono weight={650}>Fizz</Label>
                  <Label y={13} size="xs" mono weight={650}>Buzz</Label>
                </>
              )}
            </Box>
          </g>
        );
      })}

      {i > 0 && <Travel key={`t${s}`} path={[[px(i), py(i)], [GX - 185, py(i) - 100], [GX - 185, G3], [GX - 185, G5], [GX - 185, WY - 45]]} label={String(i)} tone="accent" delay={0.2} duration={1.8} absorb />}
      {i > 0 && <Travel key={`u${s}`} path={[[GX, WY], [px(i), py(i)]]} label={out(i)} tone={i === 1 ? 'accent' : toneOf(i)} delay={2.8} duration={0.8} absorb />}

      <Label x={570} y={190} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.4}>15 % 3 == 0 → True</Label>
      <Label x={570} y={250} anchor="start" size="sm" tone="danger" wrap={390} show={trap} delay={0.8}>prints Fizz and skips the rest of the chain</Label>
      <Label x={570} y={350} anchor="start" size="sm" tone="muted" wrap={390} show={trap} delay={1.4}>line 7 can never run: every multiple of 15 is a multiple of 3</Label>
      <Label x={GX - 150} y={WY - 20} anchor="start" size="sm" tone="success" wrap={350} show={s >= 7} delay={0.4}>two separate checks: 15 collects both words</Label>
    </>
  );
}

export default defineChapter({
  title: 'FizzBuzz',
  steps: [
    { caption: 'Print the numbers 1 to 15. But print **Fizz** for multiples of 3, **Buzz** for multiples of 5, and **FizzBuzz** for multiples of both.', duration: 7500 },
    { caption: 'Every number starts with an empty `word` and passes two checks. `%` gives the remainder, so `1 % 3 == 0` asks "does 1 divide evenly by 3?". Both say no. The word is empty, so `word or i` prints the number.', duration: 11500 },
    { caption: '2 is printed the same way. Then 3 passes the **first** check, so "Fizz" is added to its word.', duration: 7500 },
    { caption: '4 is a plain number. 5 fails the first check but passes the **second**: "Buzz".', duration: 7000 },
    { caption: '6 to 14 follow the same rules.', duration: 6000 },
    {
      caption: '15 passes **both** checks. It collects Fizz, then Buzz, and the word is "FizzBuzz". No extra rule was needed.',
      duration: 8500,
      checkpoint: {
        prompt: 'The code has no line that mentions 15 or "FizzBuzz". What does it print for 15?',
        options: ['Fizz', 'FizzBuzz', 'Fizz and Buzz on two lines'],
        answer: 1,
        explanation: 'The two ifs are independent. 15 passes both, so word becomes "Fizz" and then "FizzBuzz". It is printed once, at the end.',
      },
    },
    { caption: 'A trap: an `if`/`elif` chain runs only the **first** branch that matches. If the check for 3 comes first, 15 prints Fizz. In a chain, test 15 first.', duration: 9500 },
    { caption: 'In the interview: check 3 and 5 **separately**, build the word, and print the number if the word is empty. One step per number, so O(n).' },
  ],
  Scene,
});
