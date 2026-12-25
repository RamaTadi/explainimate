'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: values from a info · values from b warning · finished list success · forgotten rest danger
 */

const CODE = 'def merge(a, b):\n    out = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]';
const A = [2, 5, 9];
const B = [1, 5, 7, 12];
/** Merge order: [list, index in that list]. */
const TAKEN: ['a' | 'b', number][] = [['b', 0], ['a', 0], ['a', 1], ['b', 1], ['b', 2], ['a', 2], ['b', 3]];
const LX = 640;
const AY = 205;
const BY = 370;
const CELL = 66;
const OX = 60;
const OY = 645;
const val = ([l, k]: ['a' | 'b', number]) => (l === 'a' ? A[k]! : B[k]!);
const spot = ([l, k]: ['a' | 'b', number]): [number, number] => [cellX(LX, k, CELL), l === 'a' ? AY : BY];
const outX = (n: number) => cellX(OX, n, 78);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** How many values are in out at the end of each step, and how many before it. */
  const n = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 5, 6: 6, 7: 6, 8: 7 });
  const before = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3, 6: 5, 7: 6, 9: 7 });
  /** Fingers show the front values that are being compared (before the copy). */
  const upTo = s === 5 ? 4 : before;
  const i = TAKEN.slice(0, upTo).filter(([l]) => l === 'a').length;
  const j = upTo - i;
  const done = s >= 8;
  const comparing = c.during(1, 7);
  const used = (l: 'a' | 'b') => (done ? [0, 1, 2, 3] : TAKEN.slice(0, before).filter(([m]) => m === l).map(([, k]) => k));
  const hlA: Record<number, Tone> = comparing && i < 3 ? { [i]: 'info' } : {};
  const hlB: Record<number, Tone> = s === 7 ? { 3: 'danger' } : comparing ? { [j]: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="both lists are sorted already">Merge two sorted lists</SceneTitle>
      <CodeBlock x={30} y={125} w={575} lineH={32} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4, 8, 9, 10], 3: [4, 5, 6, 7], 5: [8, 9, 10], 6: [5, 6, 7], 7: [11], 9: [] })} highlightTone={s === 7 ? 'danger' : s === 8 ? 'success' : 'accent'} />

      <Cells values={A} x={LX} y={AY} cell={CELL} label="a" indices={false} highlight={hlA} dim={used('a')} />
      <Cells values={B} x={LX} y={BY} cell={CELL} label="b" indices={false} highlight={hlB} dim={used('b')} />
      <Pointer x={cellX(LX, i, CELL)} y={AY + 38} label="i" length={24} tone="info" show={comparing} />
      <Pointer x={cellX(LX, j, CELL)} y={BY + 38} label="j" length={24} tone="warning" show={comparing} />

      <Label x={OX} y={OY - 62} anchor="start" size="sm" mono tone="muted" show={s >= 1}>out</Label>
      <Box x={OX + 291} y={OY} w={600} h={90} dashed tone={s === 7 ? 'danger' : 'faint'} fill="none" show={s >= 1} />
      {TAKEN.slice(0, n).map((t, k) => {
        const now = k >= before;
        return <Box key={k} x={outX(k)} y={OY} w={74} h={70} label={String(val(t))} mono tone={done ? 'success' : t[0] === 'a' ? 'info' : 'warning'} fill="soft" delay={now ? 1.4 + (k - before) * 1.3 : 0} />;
      })}
      {TAKEN.slice(before, n).map((t, k) => (
        <Travel key={`${s}-${k}`} path={[spot(t), [outX(before + k), OY]]} label={String(val(t))} tone={t[0] === 'a' ? 'info' : 'warning'} delay={0.5 + k * 1.3} duration={0.9} absorb />
      ))}

      <Label key={`m${s}`} x={LX} y={510} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : s >= 8 ? 'success' : 'muted'} wrap={345} show={s >= 1} delay={0.2}>
        {c.pick({ 1: 'compare the two front values', 2: '1 < 2: take from b', 3: '2 < 5: take from a', 4: '5 = 5: <= takes from a', 5: '5 < 9, then 7 < 9: take from b', 6: '9 < 12: take from a', 7: 'a is used up, but 12 is still in b', 8: 'add the rest: a[3:] and b[3:]', 9: 'each value copied once: O(n + m)' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge two sorted lists into one',
  steps: [
    { caption: 'Two lists, each already sorted. Build one sorted list from them without sorting again.', duration: 6000 },
    { caption: 'Put one finger on the front of each list: `i` in `a` and `j` in `b`. Each points at the **smallest value left** in its list.', duration: 8000 },
    { caption: 'Compare the fronts: 2 and 1. The smaller one is the smallest value left anywhere, so copy 1 to `out` and move `j`.', duration: 8500 },
    { caption: 'Now 2 against 5. Take 2 from `a` and move `i`.', duration: 5500 },
    {
      caption: '5 against 5. With `<=`, the one from `a` goes first. The other 5 is not lost, it simply waits.',
      duration: 7000,
      checkpoint: {
        prompt: 'Both fronts are 5. What does the code do?',
        options: ['Takes the 5 from a', 'Takes the 5 from b', 'Takes both and keeps one'],
        answer: 0,
        explanation: 'a[i] <= b[j] is True for equal values, so line 6 runs. The 5 in b is copied in the next turn.',
      },
    },
    { caption: 'Now `b` has the smaller front twice in a row: first 5, then 7.', duration: 6500 },
    { caption: '9 is smaller than 12. Take 9, and `a` is used up.', duration: 5500 },
    { caption: 'The loop stops as soon as **one** list is empty. The trap is to return `out` now: 12 would be missing.', duration: 7500 },
    { caption: 'So add the rest of both lists. `a[i:]` is empty, and `b[j:]` holds 12. It is sorted already and at least as big as everything in `out`.', duration: 9000 },
    { caption: 'In the interview: two positions, copy the smaller front, then add the rest. Every value is copied once, so it takes **O(n + m)** time.', duration: 8500 },
  ],
  Scene,
});
