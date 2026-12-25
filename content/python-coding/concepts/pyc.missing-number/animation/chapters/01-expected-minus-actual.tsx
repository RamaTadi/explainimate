'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: complete list 1 to n info · the real list ink, accent while it is added · the answer success · bug danger
 */

const CODE = 'def missing_number(nums):\n    n = len(nums) + 1\n    expected = n * (n + 1) // 2\n    return expected - sum(nums)';
const NUMS = [3, 7, 1, 2, 8, 4, 5];
const FULL = [1, 2, 3, 4, 5, 6, 7, 8];
const cx = (i: number) => 95 + i * 78;
const FY = 430;
const NY = 645;
const VX = 620;

/** One variable: the name stays, a changed value fades in after `delay` (when the moving item has arrived). */
function Var({ x, y, name, v, tone = 'ink', delay = 0, gap = 130 }: { x: number; y: number; name: string; v?: string | number; tone?: Tone; delay?: number; gap?: number }) {
  return (
    <>
      <Label x={x} y={y} anchor="start" size="sm" mono tone="muted">{name}</Label>
      {v !== undefined && <Label key={String(v)} x={x + gap} y={y} anchor="start" size="sm" mono weight={650} tone={tone} delay={delay}>{String(v)}</Label>}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fold = s === 2;
  const adding = s === 4;
  const compare = s === 5;
  const trap = s === 6;

  return (
    <>
      <SceneTitle sub="every number from 1 to n should be here, but one is not">Find the missing number</SceneTitle>
      <CodeBlock x={40} y={125} w={530} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 4: [4], 6: [2], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      {s >= 1 && !trap && <Var x={VX} y={150} name="n" v="7 + 1 = 8" tone="info" delay={s === 1 ? 0.4 : 0} gap={150} />}
      {s >= 3 && !trap && <Var x={VX} y={200} name="expected" v={36} tone="info" delay={s === 3 ? 0.8 : 0} gap={150} />}
      {s >= 4 && !trap && <Var x={VX} y={250} name="sum(nums)" v={30} tone="accent" delay={adding ? 3 : 0} gap={150} />}
      <Label x={VX} y={215} anchor="start" size="sm" tone="danger" wrap={340} show={trap}>n = len(nums) gives 7, an expected total of 28, and the answer 28 - 30 = -2</Label>

      <Label x={59} y={370} anchor="start" size="sm" mono tone="muted" show={s >= 1}>1 to n</Label>
      {FULL.map((v, i) => {
        const under = fold && v > 4;
        const tone: Tone = s >= 7 && v === 6 ? 'success' : 'info';
        return <Box key={v} x={under ? cx(8 - v) : cx(i)} y={under ? FY + 72 : FY} w={66} h={62} label={String(v)} mono tone={tone} fill={tone === 'success' ? 'soft' : 'surface'} show={s >= 1} opacity={(compare || s >= 7) && v !== 6 ? 0.35 : 1} delay={s === 1 ? 0.5 + i * 0.08 : fold ? 0.5 + (8 - v) * 0.3 : compare ? 1.2 : 0} />;
      })}
      <Box x={cx(5)} y={FY} w={66} h={62} label="6" mono tone="success" fill="surface" glow glowTone="success" show={compare || s >= 7} delay={compare ? 1.4 : 0} />
      {[0, 1, 2, 3].map((i) => <Label key={i} x={cx(i)} y={562} size="sm" mono weight={650} tone="info" show={fold} delay={1 + i * 0.3}>= 9</Label>)}
      <Label x={420} y={466} anchor="start" size="sm" tone="info" wrap={400} show={fold} delay={2.4}>4 pairs, each adding up to 9: 4 × 9 = 36</Label>
      <Label x={740} y={FY} anchor="start" size="md" mono tone="info" weight={650} show={s === 3 || s === 4 || compare} delay={s === 3 ? 0.4 : 0}>= 36</Label>

      <Label x={59} y={588} anchor="start" size="sm" mono tone="muted" show={!fold}>nums</Label>
      {NUMS.map((v, i) => (
        <Box key={`n${v}`} x={cx(i)} y={NY} w={66} h={62} label={String(v)} mono tone={adding ? 'accent' : 'ink'} fill={adding ? 'soft' : 'surface'} opacity={fold ? 0.25 : 1} />
      ))}
      <Label x={740} y={NY} anchor="start" size="md" mono tone="accent" weight={650} show={s === 4 || compare} delay={adding ? 2.9 : 0}>= 30</Label>
      {adding && NUMS.map((v, i) => <Travel key={`t${v}`} path={[[cx(i), NY], [775, NY]]} label={String(v)} tone="accent" delay={0.4 + i * 0.25} duration={0.9} absorb />)}
      {compare && NUMS.map((v, i) => <Travel key={`c${v}`} path={[[cx(i), NY], [cx(v - 1), FY]]} label={String(v)} tone="accent" delay={0.2 + i * 0.05} duration={0.9} absorb />)}

      <Label x={740} y={538} anchor="start" size="md" mono tone="success" weight={650} show={compare || s >= 7} delay={compare ? 1.8 : 0}>36 - 30 = 6</Label>
      <Label x={VX} y={300} anchor="start" size="sm" tone="success" show={s >= 7}>one pass, two numbers kept</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the missing number from 1 to n',
  steps: [
    { caption: 'These should be all the whole numbers from 1 to n, in any order, but one is missing. Which one? We could sort them and look for the gap, but there is a quicker way.' },
    { caption: 'There are 7 numbers and one is missing, so the complete list has 7 + 1 = **8** numbers: 1 to 8.', duration: 7000 },
    { caption: 'What should they add up to? Pair the smallest with the largest: 1 + 8, 2 + 7, 3 + 6, 4 + 5. Every pair makes 9, and there are 4 pairs, so the total is **36**.', duration: 9500 },
    { caption: 'The formula does the same for any n: n × (n + 1) / 2 = 8 × 9 / 2 = **36**. In Python, `//` divides and gives a whole number.' },
    { caption: 'Now add up the numbers we really have. One pass through the list gives **30**.', duration: 6500 },
    {
      caption: 'Every number we have cancels its twin in the complete list. Only **6** has no twin, and that is the difference: 36 − 30.',
      checkpoint: {
        prompt: 'The complete list adds up to 36 and the real one to 30. What does the difference tell you?',
        options: ['How many numbers are missing', 'The missing number itself', 'Nothing yet'],
        answer: 1,
        explanation: 'The two lists are the same except for one number, so the totals differ by exactly that number: 6.',
      },
    },
    { caption: 'The common slip: using `len(nums)` as n. The list is one **short**, so n is `len(nums) + 1`. With n = 7 the function would return -2, which was never in the list.' },
    { caption: 'In the interview: expected total minus actual total is the missing number. **O(n)** time, and the extra memory stays the same however long the list is.' },
  ],
  Scene,
});
