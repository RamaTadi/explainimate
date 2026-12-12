'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pair being compared        accent
 *   pair being swapped         warning
 *   value in its final place   success
 *   unsorted value             ink (plain bar)
 */

const CODE = `def bubble_sort(a):
    n = len(a)
    for end in range(n - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i+1] = a[i+1], a[i]
                swapped = True
        if not swapped:
            break`;

interface Frame {
  arr: number[];
  cmp: number; // index i of the compared pair, -1 for none
  swap: boolean;
  locked: number; // how many slots at the right end are final
  comps: number;
  swaps: number;
}

// Every comparison and swap of bubble sort, computed here (not hand-written).
function trace(start: number[]) {
  const a = [...start];
  const frames: Frame[] = [{ arr: [...a], cmp: -1, swap: false, locked: 0, comps: 0, swaps: 0 }];
  const passEnds: number[] = [];
  let comps = 0;
  let swaps = 0;
  let locked = 0;
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      comps++;
      frames.push({ arr: [...a], cmp: i, swap: false, locked, comps, swaps });
      if (a[i]! > a[i + 1]!) {
        [a[i], a[i + 1]] = [a[i + 1]!, a[i]!];
        swapped = true;
        swaps++;
        frames.push({ arr: [...a], cmp: i, swap: true, locked, comps, swaps });
      }
    }
    locked = swapped ? locked + 1 : a.length;
    frames.push({ arr: [...a], cmp: -1, swap: false, locked, comps, swaps });
    passEnds.push(frames.length - 1);
    if (!swapped) break;
  }
  if (locked < a.length) frames.push({ ...frames[frames.length - 1]!, locked: a.length });
  return { frames, passEnds };
}

const MAIN = trace([5, 2, 4, 1, 3]); // 10 comparisons, 7 swaps
const SORTED = trace([1, 2, 3, 4, 5]); // 4 comparisons, 0 swaps
const LAST = MAIN.frames.length - 1;

const BX = 650; // centre of slot 0
const PITCH = 76;
const BASE = 560; // bar baseline
const UNIT = 56; // bar height per unit of value
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Bars({ frames, v }: { frames: Frame[]; v: number }) {
  const f = Math.max(0, Math.min(frames.length - 1, Math.floor(v)));
  const A = frames[f]!;
  const B = frames[Math.min(frames.length - 1, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  const n = A.arr.length;
  return (
    <>
      {A.arr.map((val) => {
        const x = lerp(BX + A.arr.indexOf(val) * PITCH, BX + B.arr.indexOf(val) * PITCH, t);
        const idx = cur.arr.indexOf(val);
        let tone: Tone = 'ink';
        if (idx >= n - cur.locked) tone = 'success';
        else if (cur.cmp >= 0 && (idx === cur.cmp || idx === cur.cmp + 1)) tone = cur.swap ? 'warning' : 'accent';
        const h = val * UNIT;
        return (
          <Box key={val} x={x} y={BASE - h / 2} w={60} h={h} label={String(val)} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} />
        );
      })}
      {cur.cmp >= 0 && (
        <Label x={BX + (cur.cmp + 0.5) * PITCH} y={200} size="sm" mono tone={cur.swap ? 'warning' : 'accent'} weight={620}>
          {cur.swap ? 'swap' : `${cur.arr[cur.cmp]} > ${cur.arr[cur.cmp + 1]}?`}
        </Label>
      )}
      <Label x={BX + 2 * PITCH} y={615} size="sm" mono tone="muted">{`comparisons ${cur.comps} · swaps ${cur.swaps}`}</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const best = s === 6;
  const p = MAIN.passEnds;
  // Which frames each step sweeps through.
  const range: number[] = c.pick({
    0: [0],
    1: [0, 2],
    2: [2, p[0]!],
    3: [p[0]!, p[1]!],
    4: [p[1]!, LAST],
    5: [LAST],
  });
  const values = best ? [0, SORTED.frames.length - 1] : range.length === 1 ? range : Array.from({ length: range[1]! - range[0]! + 1 }, (_, k) => range[0]! + k);
  const hl = c.pick<number[]>({ 0: [1], 1: [6, 7], 4: [9, 10], 5: [3, 5], 6: [4, 9, 10], 7: [] });

  return (
    <>
      <SceneTitle sub="compare neighbours, swap if out of order">Bubble sort</SceneTitle>
      <CodeBlock code={CODE} x={20} y={150} w={580} size="xs" lineH={36} highlight={hl} focus={s >= 1} />
      <Label x={BX + 2 * PITCH} y={150} size="xs" tone="faint" show={!best}>array a = [5, 2, 4, 1, 3]</Label>
      <Label x={BX + 2 * PITCH} y={150} size="xs" tone="faint" show={best}>already sorted: [1, 2, 3, 4, 5]</Label>
      <Sweep values={values} duration={Math.max(1.6, (values.length - 1) * 0.75)} delay={0.4} ease="inOut">
        {(v) => <Bars frames={best ? SORTED.frames : MAIN.frames} v={v} />}
      </Sweep>
      <Place show={s === 5}>
        <Label x={290} y={600} size="sm" mono tone="accent">4 + 3 + 2 + 1 = 10</Label>
        <Label x={280} y={650} size="sm" tone="ink" weight={620}>n(n - 1)/2 comparisons: O(n²)</Label>
        <Label x={280} y={700} size="sm" tone="success">only i and a temporary: O(1) space</Label>
      </Place>
      <Place show={best}>
        <Label x={280} y={620} size="sm" tone="success" weight={620}>no swaps in pass 1: sorted, stop</Label>
        <Label x={280} y={670} size="sm" mono tone="muted">best case: n - 1 comparisons, O(n)</Label>
      </Place>
      <Label x={500} y={700} size="sm" tone="success" weight={620} show={s === 7} wrap={900}>
        neighbours swap · largest bubbles to the end · O(n²) worst · O(n) if already sorted · O(1) space
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Neighbours swap, the largest bubbles up',
  steps: [
    { caption: '**Bubble sort** sorts by comparing **neighbours**: `a[i]` and `a[i + 1]`. If the left one is bigger, they swap. One walk over the array is called a **pass**. Here is `[5, 2, 4, 1, 3]` as bars.', duration: 9500 },
    { caption: 'Pass 1 starts at the left. Is 5 > 2? Yes, so the two bars **swap**. The 5 is now in slot 1.', duration: 7500 },
    { caption: 'The 5 keeps meeting smaller neighbours and wins every comparison, so it is carried all the way to the end. The largest value has **bubbled up** to its final slot and turns green.', duration: 10500 },
    {
      caption: 'Pass 2 does the same for the largest value left: the 4 moves right and locks in next to the 5. This pass stops one slot earlier, since the last slot is already final.',
      duration: 10500,
      checkpoint: {
        prompt: 'Pass 2 starts from [2, 4, 1, 3, 5]. Which value locks into its final place at the end of pass 2?',
        options: ['2', '4', '1'],
        answer: 1,
        explanation: 'Each pass carries the largest value not yet placed to the end of the unsorted part. Among 2, 4, 1, 3 that is 4.',
      },
    },
    { caption: 'Pass 3 swaps 2 and 1. Pass 4 compares 1 and 2 and swaps nothing, so `swapped` stays `False` and the loop **breaks**. The array is sorted.', duration: 9500 },
    { caption: 'Count the work: the passes made 4 + 3 + 2 + 1 = **10 comparisons**. For n items that is n(n - 1)/2, so the worst case is **O(n²)** time. It swaps inside the array itself, so extra space is **O(1)**.', duration: 11000 },
    { caption: 'Best case: the input is already sorted. Pass 1 compares all 4 pairs, swaps nothing, and the flag stops the loop. One pass of n - 1 comparisons: **O(n)**.', duration: 9500 },
    { caption: 'Interview answer: bubble sort swaps out-of-order neighbours, so each pass carries the largest remaining value to the end. Worst case O(n²) comparisons, O(1) extra space, and a pass with no swaps means sorted, giving O(n) on sorted input.', duration: 11000 },
  ],
  Scene,
});
