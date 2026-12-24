'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the window accent · the number entering info · the number leaving warning · the best sum success · the mistake danger
 */

const CODE = 'def max_sum_k(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i]\n        window -= nums[i - k]\n        best = max(best, window)\n    return best';
const NUMS = [3, -1, 4, -2, 6, 1];
const X = 60;
const NY = 520;
const HY = 690;
const WX = 700;
const BX = 880;
const VY = 210;
const SUMS = [6, 1, 8, 5];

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

const WINDOW: Record<number, [string | number, Next]> = { 0: ['', []], 1: ['', [[6, 1.6]]], 2: [6, [[4, 1.8], [1, 3.4]]], 3: [1, [[7, 1.8], [8, 3.4]]], 4: [8, [[9, 1.8], [5, 3.4]]], 5: [5, []] };
const BEST: Record<number, [string | number, Next]> = { 0: ['', []], 1: ['', [[6, 2.1]]], 2: [6, []], 3: [6, [[8, 4]]], 4: [8, []] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const slide = c.during(2, 4);
  const trap = s === 6;
  const j = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 2 });
  const enter = j + 2;
  const leave = j - 1;
  const win = c.pick(WINDOW);
  const best = c.pick(BEST);
  const hl: Record<number, Tone> = slide ? { [enter]: 'info', [leave]: 'warning' } : s === 5 || s === 7 ? { 2: 'success', 3: 'success', 4: 'success' } : {};
  const done = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 });
  const signed = (v: number) => (v < 0 ? `(${v})` : String(v));

  return (
    <>
      <SceneTitle sub="k = 3: which three neighbours have the largest sum?">Largest sum of k neighbours</SceneTitle>
      <CodeBlock x={40} y={125} w={550} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4, 5, 6, 7], 5: [8], 6: [3], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Slot id={`w${s}`} x={WX} y={VY} w={130} base={win[0]} next={win[1]} tag="window" show={c.during(1, 5)} />
      <Slot id={`b${s}`} x={BX} y={VY} w={130} base={best[0]} next={best[1]} tone="success" tag="best" show={c.during(1, 5)} />
      <Label key={`in${s}`} x={635} y={300} anchor="start" size="sm" mono tone="info" show={slide} delay={0.7}>{`${signed(NUMS[enter] ?? 0)} enters: add it`}</Label>
      <Label key={`out${s}`} x={635} y={345} anchor="start" size="sm" mono tone="warning" show={slide} delay={2.3}>{`${signed(NUMS[leave] ?? 0)} leaves: subtract`}</Label>

      {!trap && <Cells values={NUMS} x={X} y={NY} label="nums" indices={false} highlight={hl} />}
      <Box x={cellX(X, j + 1)} y={NY} w={242} h={90} radius={14} fill="none" tone={s === 5 || s === 7 ? 'success' : 'accent'} strokeWidth="bold" show={s >= 1 && !trap} />

      <Label x={X} y={622} anchor="start" size="sm" tone="muted" show={s >= 1 && !trap}>sum of each window</Label>
      {SUMS.map((v, k) => (
        <Box key={v} x={cellX(X, k + 1)} y={HY} w={68} h={56} mono label={String(v)} tone={v === 8 && s >= 5 ? 'success' : 'muted'} glow={v === 8 && s >= 5} glowTone="success" show={k < done && !trap} delay={k === s - 1 ? (s === 1 ? 2.1 : 4) : 0} />
      ))}

      {s === 1 && [0, 1, 2].map((k) => <Travel key={k} path={[[cellX(X, k), NY], [WX, VY]]} label={String(NUMS[k])} tone="accent" delay={0.4 + k * 0.12} duration={1} absorb />)}
      {slide && <Travel key={`e${s}`} path={[[cellX(X, enter), NY], [WX, VY]]} label={`+ ${signed(NUMS[enter] ?? 0)}`} tone="info" delay={0.9} duration={0.9} absorb />}
      {slide && <Travel key={`l${s}`} path={[[cellX(X, leave), NY], [WX, VY]]} label={`- ${signed(NUMS[leave] ?? 0)}`} tone="warning" delay={2.5} duration={0.9} absorb />}

      <Cells values={[-3, -1, -4]} x={X} y={NY} label="nums, k = 2" indices={false} show={trap} />
      <Label x={360} y={NY - 22} anchor="start" size="sm" mono show={trap}>-3 + (-1) = -4</Label>
      <Label x={360} y={NY + 22} anchor="start" size="sm" mono show={trap}>-1 + (-4) = -5</Label>
      <Label x={X} y={640} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.6}>best = 0       returns 0: no window has that sum</Label>
      <Label x={X} y={690} anchor="start" size="sm" mono tone="success" show={trap} delay={1.2}>best = window  returns -4: correct</Label>

      <Label x={635} y={200} anchor="start" size="sm" tone="success" wrap={330} show={s >= 7}>slide: one add, one subtract per move, O(n)</Label>
      <Label x={635} y={310} anchor="start" size="sm" tone="danger" wrap={330} show={s >= 7} delay={0.4}>sum every window again: O(n × k)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Slide a window instead of adding again',
  steps: [
    { caption: 'Find the largest sum of **3 neighbours** in this list. The items must stand side by side, and some numbers are negative.' },
    { caption: 'Add up the first three: 3 + (-1) + 4 = **6**. It is the only sum so far, so it is also the best one.' },
    { caption: 'Move the window one place. -2 enters, so add it: 6 + (-2) = 4. The 3 leaves, so subtract it: 4 - 3 = **1**. The best stays 6.', duration: 10000 },
    {
      caption: '6 enters: 1 + 6 = 7. Then -1 leaves, and subtracting -1 **adds** 1. The window is **8**, a new best.',
      duration: 9500,
      checkpoint: {
        prompt: 'The window sum is 1. Now 6 enters and -1 leaves. What is the new sum?',
        options: ['6', '7', '8'],
        answer: 2,
        explanation: '1 + 6 - (-1) = 8. Taking away a negative number makes the sum larger.',
      },
    },
    { caption: '1 enters and 4 leaves: 8 + 1 - 4 = **5**. That is lower than 8, so `best` doesn\'t change.', duration: 8000 },
    { caption: 'The window has reached the end. The answer is **8**, from 4, -2 and 6.', duration: 5500 },
    { caption: 'A trap: don\'t start with `best = 0`. If every number is negative, no window beats 0, and 0 is not a real sum here. Start from the **first window**.', duration: 10000 },
    { caption: 'In the interview: keep one running sum, **add what enters, subtract what leaves**. Each move costs the same however large k is, so n numbers take O(n) time.' },
  ],
  Scene,
});
