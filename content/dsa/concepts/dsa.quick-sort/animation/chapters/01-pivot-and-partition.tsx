'use client';
import { Box, Brace, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pivot                         accent
 *   smaller than pivot (left)     info
 *   not smaller (right side)      warning
 *   final, sorted position        success
 *   not scanned yet               ink
 */

const PART = `def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i`;
const QS = `def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    p = partition(a, lo, hi)
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)`;

const START = [7, 2, 9, 4, 1, 8, 5];
const PIVOT = START[START.length - 1]!;
interface Frame { arr: number[]; i: number; j: number; swap: [number, number] | null; done: boolean; note: string }

// The partition pass, computed here.
const FR: Frame[] = [{ arr: [...START], i: 0, j: -1, swap: null, done: false, note: '' }];
let P = 0;
let SCAN_END = 0;
{
  const a = [...START];
  const hi = a.length - 1;
  let i = 0;
  for (let j = 0; j < hi; j++) {
    const v = a[j]!;
    FR.push({ arr: [...a], i, j, swap: null, done: false, note: v < PIVOT ? `${v} < ${PIVOT}: move it to slot ${i}` : `${v} ≥ ${PIVOT}: leave it` });
    if (v < PIVOT) {
      [a[i], a[j]] = [a[j]!, a[i]!];
      FR.push({ arr: [...a], i, j, swap: [i, j], done: false, note: `${v} < ${PIVOT}: move it to slot ${i}` });
      i++;
      FR.push({ arr: [...a], i, j, swap: null, done: false, note: `i moves to ${i}` });
    }
  }
  FR.push({ arr: [...a], i, j: hi - 1, swap: null, done: false, note: 'scan done' });
  SCAN_END = FR.length - 1;
  [a[i], a[hi]] = [a[hi]!, a[i]!];
  FR.push({ arr: [...a], i, j: -1, swap: [i, hi], done: true, note: `pivot swaps into slot ${i}` });
  P = i;
}
const LAST = FR.length - 1;
const SORTED = [...START].sort((x, y) => x - y);

const X0 = 248;
const PITCH = 84;
const AY = 230;
const sx = (k: number) => X0 + k * PITCH;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Row({ v, sorted }: { v: number; sorted: boolean }) {
  const f = Math.max(0, Math.min(LAST, Math.floor(v)));
  const A = FR[f]!;
  const B = FR[Math.min(LAST, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  return (
    <>
      {START.map((val) => {
        const ia = sorted ? SORTED.indexOf(val) : A.arr.indexOf(val);
        const ib = sorted ? SORTED.indexOf(val) : B.arr.indexOf(val);
        const arc = ia === ib ? 0 : Math.sin(Math.PI * t) * (ib < ia ? -60 : 60);
        const k = sorted ? ia : cur.arr.indexOf(val);
        let tone: Tone = 'ink';
        if (sorted) tone = 'success';
        else if (val === PIVOT) tone = cur.done ? 'success' : 'accent';
        else if (cur.done) tone = val < PIVOT ? 'info' : 'warning';
        else if (k < cur.i) tone = 'info';
        else if (k <= cur.j) tone = 'warning';
        return <Box key={val} x={lerp(sx(ia), sx(ib), t)} y={AY + arc} w={72} h={72} label={String(val)} mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} glow={val === PIVOT && !sorted} glowTone={cur.done ? 'success' : 'accent'} />;
      })}
      {START.map((_, k) => (
        <Label key={`ix-${k}`} x={sx(k)} y={AY + 58} size="xs" mono tone="faint">{String(k)}</Label>
      ))}
      <Pointer x={sx(Math.min(cur.i, 6))} y={AY + 72} dir="up" label="i" tone="info" show={!sorted && !cur.done} />
      <Pointer x={sx(Math.max(0, cur.j))} y={AY - 44} dir="down" label="j" tone="muted" show={!sorted && cur.j >= 0} />
      <Label x={790} y={600} size="sm" mono tone={cur.done ? 'success' : 'accent'} weight={620} show={!sorted && cur.note !== ''} wrap={380}>{cur.note}</Label>
    </>
  );
}

/* Recursion shapes for n = 8 (illustrative): balanced splits vs. always-largest pivot. */
const GOOD = [[8], [4, 4], [2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1]];
const BAD = [8, 7, 6, 5, 4, 3, 2, 1];

function Shapes() {
  const c = useLessonClock();
  const s = c.step;
  const U = 48; // width per item
  return (
    <>
      <Label x={250} y={170} size="sm" tone="success" weight={620}>pivot splits in half</Label>
      {GOOD.map((row, L) => {
        let x = 250 - (8 * U) / 2;
        return row.map((size, k) => {
          const w = size * U - 6;
          const cx = x + w / 2 + 3;
          x += size * U;
          return <Box key={`g-${L}-${k}`} x={cx} y={225 + L * 62} w={w} h={46} label={String(size)} labelSize="sm" mono tone="success" fill="soft" delay={L * 0.35} />;
        });
      })}
      <Label x={250} y={490} size="sm" tone="ink">log₂ n levels, n work each</Label>
      <Label x={250} y={535} size="md" mono tone="success" weight={650}>O(n log n)</Label>
      <Place show={s >= 5}>
        <Label x={745} y={170} size="sm" tone="danger" weight={620}>pivot is always the largest</Label>
        {BAD.map((size, L) => (
          <Box key={`b-${L}`} x={550 + (size * U - 6) / 2 + 3} y={215 + L * 40} w={size * U - 6} h={32} label={String(size)} labelSize="xs" mono tone="danger" fill="soft" delay={L * 0.25} />
        ))}
        <Label x={745} y={560} size="sm" tone="ink">n levels: n + (n-1) + … + 1</Label>
        <Label x={745} y={605} size="md" mono tone="danger" weight={650}>O(n²)</Label>
      </Place>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const values = s === 1 ? Array.from({ length: SCAN_END + 1 }, (_, k) => k) : s === 2 ? [SCAN_END, LAST] : s === 0 ? [0] : [LAST];
  const hl = c.pick<number[]>({ 0: [2], 1: [4, 5, 6, 7], 2: [8, 9], 3: [4, 5, 6] });
  return (
    <>
      <SceneTitle sub="pivot goes to its final place; recurse on both sides">Quick sort</SceneTitle>
      <Place show={s <= 3}>
        <Sweep values={values} duration={s === 1 ? 9 : 1.6} delay={0.4} ease="inOut">
          {(v) => <Row v={v} sorted={s === 3} />}
        </Sweep>
        <Label x={sx(6)} y={AY + 100} size="sm" mono tone="accent" show={s === 0}>pivot = 5</Label>
        <CodeBlock code={PART} x={30} y={400} w={530} size="xs" lineH={32} highlight={hl} focus={s >= 1} show={s <= 2} />
        <Place show={s === 3}>
          <Brace x1={sx(0) - 36} x2={sx(P - 1) + 36} y={AY + 80} label="quick_sort(left)" tone="info" />
          <Brace x1={sx(P + 1) - 36} x2={sx(6) + 36} y={AY + 80} label="quick_sort(right)" tone="warning" />
          <CodeBlock code={QS} x={200} y={440} w={600} size="sm" lineH={38} highlight={[5, 6]} />
        </Place>
      </Place>
      <Place show={s >= 4 && s <= 6}>
        <Shapes />
      </Place>
      <Place show={s === 6}>
        <Label x={500} y={665} size="sm" tone="accent" weight={620}>fix: choose a random pivot (or median of three)</Label>
        <Label x={500} y={705} size="sm" tone="muted">then lopsided splits every time are extremely unlikely</Label>
      </Place>
      <Place show={s === 7}>
        <Label x={500} y={300} size="md" tone="ink" weight={620} wrap={860}>partition around a pivot · recurse on both sides</Label>
        <Label x={500} y={380} size="sm" tone="success" wrap={860}>average O(n log n), in place, about O(log n) stack</Label>
        <Label x={500} y={440} size="sm" tone="danger" wrap={860}>worst O(n²) when the pivot is always the min or max</Label>
        <Label x={500} y={500} size="sm" tone="accent" wrap={860}>random pivot makes that very unlikely · not stable</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pick a pivot, partition, recurse',
  steps: [
    { caption: '**Quick sort** picks one value, the **pivot**, and moves smaller values to its left and bigger values to its right. Here the pivot is the last value: 5.', duration: 8500 },
    { caption: 'This rearranging is called **partitioning**. `j` scans every other value. A value smaller than 5 is swapped into slot `i`, and `i` moves right. So 2, 4 and 1 collect at the front, while 7, 9 and 8 are left behind.', duration: 14000 },
    {
      caption: 'Last move: the pivot swaps into slot `i`, slot 3. Everything left of it is smaller and everything right is bigger, so 5 is in its **final place** and never moves again.',
      duration: 10500,
      checkpoint: {
        prompt: 'The scan has put 2, 4, 1 into slots 0–2 and i = 3. Where does the pivot 5 go?',
        options: ['Slot 0, the front', 'Slot 3, the slot i points to', 'It stays in slot 6'],
        answer: 1,
        explanation: 'Slots before i hold exactly the values smaller than the pivot, so slot i is where the pivot belongs. Swapping it there leaves smaller values left and bigger values right.',
      },
    },
    { caption: 'Now **recurse**: quick sort the left side `[2, 4, 1]` and the right side `[9, 8, 7]` the same way, each around its own pivot. A side with 0 or 1 items is already sorted. Result: `[1, 2, 4, 5, 7, 8, 9]`.', duration: 11500 },
    { caption: 'Cost. One partition touches every value in its range once. When the pivot splits the range roughly in half, there are about log₂ n levels with n work on each: **O(n log n)** on average. Box sizes are for n = 8.', duration: 11500 },
    { caption: 'The **worst case**: the pivot is always the largest (or smallest) value. With "last value as pivot", already-sorted input does exactly that. Each partition removes only the pivot, so there are n levels: **O(n²)**.', duration: 11500 },
    { caption: 'The fix is a better pivot choice: a **random pivot**, or the median of the first, middle and last values. Lopsided splits every time become extremely unlikely, so the expected time is O(n log n) on any input.', duration: 11000 },
    { caption: 'Interview answer: quick sort partitions around a pivot so smaller values go left and bigger go right, then recurses on both sides. Average O(n log n) and in place. A pivot that is always the min or max gives O(n²); a random pivot avoids that.', duration: 11500 },
  ],
  Scene,
});
