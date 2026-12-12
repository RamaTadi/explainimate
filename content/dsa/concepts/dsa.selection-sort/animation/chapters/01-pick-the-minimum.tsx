'use client';
import { Box, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   i, first unsorted slot      accent
 *   j, the scanning index       info
 *   smallest value found so far warning
 *   sorted part                 success
 */

const CODE = `def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]`;

interface Frame {
  arr: number[];
  i: number;
  j: number;
  m: number;
  sorted: number; // slots [0, sorted) are final
  swapFrom: number; // during a swap: the two slots that trade, else -1
  comps: number;
  swaps: number;
}

// Every step of selection sort on the input, computed here.
const START = [4, 2, 5, 1, 3];
const FR: Frame[] = [];
const SCAN_END: number[] = [];
const SWAP_END: number[] = [];
{
  const a = [...START];
  let comps = 0;
  let swaps = 0;
  FR.push({ arr: [...a], i: -1, j: -1, m: -1, sorted: 0, swapFrom: -1, comps, swaps });
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    FR.push({ arr: [...a], i, j: -1, m, sorted: i, swapFrom: -1, comps, swaps });
    for (let j = i + 1; j < a.length; j++) {
      comps++;
      if (a[j]! < a[m]!) m = j;
      FR.push({ arr: [...a], i, j, m, sorted: i, swapFrom: -1, comps, swaps });
    }
    SCAN_END.push(FR.length - 1);
    [a[i], a[m]] = [a[m]!, a[i]!];
    if (m !== i) swaps++;
    FR.push({ arr: [...a], i, j: -1, m: i, sorted: i, swapFrom: m, comps, swaps });
    FR.push({ arr: [...a], i, j: -1, m: -1, sorted: i + 1, swapFrom: -1, comps, swaps });
    SWAP_END.push(FR.length - 1);
  }
  FR.push({ ...FR[FR.length - 1]!, i: -1, sorted: a.length });
}
const LAST = FR.length - 1;

const X0 = 622; // centre of slot 0
const PITCH = 82;
const AY = 330;
const sx = (k: number) => X0 + k * PITCH;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Row({ v, showCount }: { v: number; showCount: boolean }) {
  const f = Math.max(0, Math.min(LAST, Math.floor(v)));
  const A = FR[f]!;
  const B = FR[Math.min(LAST, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  return (
    <>
      {A.arr.map((val) => {
        const ia = A.arr.indexOf(val);
        const ib = B.arr.indexOf(val);
        // Swapped values arc over and under the row so they never cross on top of the others.
        const arc = ia === ib ? 0 : Math.sin(Math.PI * t) * (ib < ia ? -70 : 70);
        const k = cur.arr.indexOf(val);
        let tone: Tone = 'ink';
        if (k < cur.sorted) tone = 'success';
        else if (cur.swapFrom >= 0 && (k === cur.i || k === cur.swapFrom)) tone = 'warning';
        else if (k === cur.m) tone = 'warning';
        return <Box key={val} x={lerp(sx(ia), sx(ib), t)} y={AY + arc} w={72} h={72} label={String(val)} mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} />;
      })}
      {START.map((_, k) => (
        <Label key={`ix-${k}`} x={sx(k)} y={AY + 58} size="xs" mono tone="faint">{String(k)}</Label>
      ))}
      <Pointer x={sx(Math.max(0, cur.i))} y={AY + 80} dir="up" label="i" tone="accent" show={cur.i >= 0} />
      <Pointer x={sx(Math.max(0, cur.j))} y={AY - 44} dir="down" label="j" tone="info" show={cur.j >= 0} />
      <Label x={sx(2)} y={525} size="sm" mono tone="warning" show={cur.m >= 0 && cur.swapFrom < 0}>
        {`smallest so far: ${cur.arr[Math.max(0, cur.m)]} at index ${cur.m}`}
      </Label>
      <Label x={sx(2)} y={525} size="sm" mono tone="warning" show={cur.swapFrom >= 0}>
        {cur.swapFrom === cur.i ? 'already in place' : `swap a[${cur.i}] and a[${cur.swapFrom}]`}
      </Label>
      <Label x={sx(2)} y={575} size="sm" mono tone="muted" show={showCount}>{`comparisons ${cur.comps} · swaps ${cur.swaps}`}</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const range = c.pick<number[]>({ 0: [0], 1: [0, SCAN_END[0]!], 2: [SCAN_END[0]!, SWAP_END[0]!], 3: [SWAP_END[0]!, SWAP_END[1]!], 4: [SWAP_END[1]!, SWAP_END[2]!], 5: [SWAP_END[2]!, LAST], 6: [LAST] });
  const values = range.length === 1 ? range : Array.from({ length: range[1]! - range[0]! + 1 }, (_, k) => range[0]! + k);
  const hl = c.pick<number[]>({ 0: [1], 1: [5, 6, 7], 2: [8], 3: [4, 5, 6, 7, 8], 5: [3], 6: [5, 8], 7: [] });

  return (
    <>
      <SceneTitle sub="find the smallest, swap it to the front">Selection sort</SceneTitle>
      <CodeBlock code={CODE} x={20} y={150} w={540} lineH={40} highlight={hl} focus={s >= 1 && s <= 6} />
      <Label x={sx(2)} y={190} size="xs" tone="faint">a = [4, 2, 5, 1, 3]</Label>
      <Sweep values={values} duration={Math.max(1.4, (values.length - 1) * 0.6)} delay={0.4} ease="inOut">
        {(v) => <Row v={v} showCount={s < 7} />}
      </Sweep>
      <Place show={s === 6}>
        <Label x={270} y={560} size="sm" mono tone="accent">4 + 3 + 2 + 1 = 10 comparisons</Label>
        <Label x={270} y={610} size="sm" tone="ink" weight={620}>n(n - 1)/2 every time: O(n²)</Label>
        <Label x={270} y={660} size="sm" tone="success">at most n - 1 swaps · O(1) space</Label>
      </Place>
      <Table
        show={s >= 7}
        x={110}
        y={540}
        colW={[230, 270, 280]}
        rowH={44}
        columns={['', 'bubble sort', 'selection sort']}
        rows={[
          ['comparisons', 'about n²/2', 'n²/2, always'],
          ['swaps', 'up to about n²/2', 'at most n - 1'],
          ['sorted input', 'O(n), early exit', 'still O(n²)'],
        ]}
        highlightCols={s === 7 ? { 2: 'accent' } : {}}
      />
    </>
  );
}

export default defineChapter({
  title: 'Pick the minimum, swap it to the front',
  steps: [
    { caption: '**Selection sort** grows a sorted part at the front of the array. Each pass **selects the smallest** value left in the unsorted part and swaps it into the next slot. Start with `[4, 2, 5, 1, 3]`.', duration: 9500 },
    { caption: 'Pass 1: `i` is slot 0 and `m` starts there. `j` scans every later slot; whenever `a[j]` is smaller than `a[m]`, `m` moves to `j`. The scan ends with the smallest value, 1, at index 3.', duration: 11000 },
    { caption: 'One swap puts the 1 into slot 0. That slot is now **sorted** and is never touched again.', duration: 7500 },
    { caption: 'Pass 2 scans 2, 5, 4, 3. The 2 is already the smallest, so it "swaps" with itself and stays. The sorted part is `[1, 2]`.', duration: 9500 },
    {
      caption: 'Pass 3 scans 5, 4, 3 and finds the 3 at index 4. It swaps with the 5 in slot 2. The array is now `[1, 2, 3, 4, 5]`.',
      duration: 9500,
      checkpoint: {
        prompt: 'Pass 3 scans the unsorted part [5, 4, 3]. Which two values trade places?',
        options: ['5 and 4', '5 and 3', '4 and 3'],
        answer: 1,
        explanation: 'The scan picks the smallest unsorted value, 3, and swaps it into the first unsorted slot, which holds 5.',
      },
    },
    { caption: 'Pass 4 compares 4 with 5: the 4 is already smallest. The last value has nothing left to compete with, so after n - 1 passes the whole array is sorted.', duration: 9000 },
    { caption: 'Cost: every scan looks at the whole unsorted part, 4 + 3 + 2 + 1 = **10 comparisons**. That is n(n - 1)/2 **every time**, even for sorted input: O(n²). But there is at most **one swap per pass**, and only `i`, `j`, `m` are extra: O(1) space.', duration: 12500 },
    { caption: 'Against bubble sort: both make about n²/2 comparisons. Bubble sort swaps neighbours far more often, but its early exit makes sorted input O(n). Selection sort swaps little and can never stop early. Its long swaps can also reorder equal values, so it is not stable.', duration: 12500 },
    { caption: 'Interview answer: selection sort finds the minimum of the unsorted part and swaps it to the front each pass. Always n(n-1)/2 comparisons, so O(n²) even when sorted, but at most n-1 swaps and O(1) extra space.', duration: 10500 },
  ],
  Scene,
});
