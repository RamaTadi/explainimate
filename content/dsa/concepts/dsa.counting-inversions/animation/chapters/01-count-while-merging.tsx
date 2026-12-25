'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values               ink
 *   pointer i (left)     accent
 *   pointer j (right)    info
 *   inversions counted   warning (the "+k" in flight too)
 *   merged output        success
 */

const A = [4, 2, 7, 5, 1, 3];
const INSIDE_L = 1; // 4 > 2
const INSIDE_R = 2; // 5 > 1, 5 > 3
const L = [2, 4, 7];
const R = [1, 3, 5];
const CODE = `while i < len(left) and j < len(right):
    if left[i] <= right[j]:
        out.append(left[i]); i += 1
    else:
        out.append(right[j]); j += 1
        cross += len(left) - i`;

// Merge, computed: state after k items have been taken.
type M = { i: number; j: number; out: number[]; cross: number; fromRight: boolean; added: number };
const MERGE: M[] = [{ i: 0, j: 0, out: [], cross: 0, fromRight: false, added: 0 }];
{
  let i = 0;
  let j = 0;
  let cross = 0;
  const out: number[] = [];
  while (out.length < L.length + R.length) {
    let fromRight = false;
    let added = 0;
    if (j >= R.length || (i < L.length && L[i]! <= R[j]!)) out.push(L[i++]!);
    else {
      out.push(R[j++]!);
      fromRight = true;
      added = i < L.length ? L.length - i : 0;
      cross += added;
    }
    MERGE.push({ i, j, out: [...out], cross, fromRight, added });
  }
}

const LX = 60;
const RX = 590;
const HY = 470;
const OX = 266;
const OY = 680;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const merging = s >= 4;
  const k = merging ? Math.min(s - 3, 6) : 0;
  const m = MERGE[k]!;
  const prev = MERGE[Math.max(0, k - 1)]!;
  const stepActive = s >= 4 && s <= 9;
  const total = INSIDE_L + INSIDE_R + m.cross;

  const lHl: Record<number, Tone> = {};
  const rHl: Record<number, Tone> = {};
  if (stepActive && m.fromRight) for (let x = prev.i; x < L.length; x++) lHl[x] = 'warning';
  if (stepActive && !m.fromRight) lHl[prev.i] = 'success';
  if (stepActive && m.fromRight) rHl[prev.j] = 'success';
  const lDim = merging ? Array.from({ length: m.i }, (_, x) => x).filter((x) => !(stepActive && !m.fromRight && x === prev.i)) : [];
  const rDim = merging ? Array.from({ length: m.j }, (_, x) => x).filter((x) => !(stepActive && m.fromRight && x === prev.j)) : [];
  const outHl: Record<number, Tone> = {};
  m.out.forEach((_, x) => (outHl[x] = 'success'));
  const codeHl = !stepActive || k === 6 ? [] : m.fromRight ? [5, 6] : [2, 3];

  return (
    <>
      <SceneTitle sub="out-of-order pairs, counted while sorting">Counting inversions</SceneTitle>

      {/* the definition and the slow way */}
      <Place show={!merging}>
        <Cells values={A} x={OX} y={250} highlight={s === 0 ? { 0: 'warning', 1: 'warning' } : {}} label="a" />
        <Label x={500} y={350} size="sm" tone="warning" show={s === 0} delay={0.5}>4 comes before 2, but 4 &gt; 2: one inversion</Label>
        <Label x={500} y={350} size="sm" tone="danger" show={s === 1}>check every pair: 15 pairs, O(n²) · 9 inversions</Label>
        <Label x={500} y={350} size="sm" tone="muted" show={s >= 2}>split in half · recursion counts and sorts each half</Label>
        <Cells values={L} x={LX} y={HY} label="left half, sorted" show={s >= 2} delay={0.3} />
        <Cells values={R} x={RX} y={HY} label="right half, sorted" show={s >= 2} delay={0.5} />
        <Label x={LX + 117} y={560} size="sm" tone="muted" show={s >= 2} delay={0.8}>inside: 1 (4 &gt; 2)</Label>
        <Label x={RX + 117} y={560} size="sm" tone="muted" show={s >= 2} delay={1}>inside: 2 (5 &gt; 1, 5 &gt; 3)</Label>
        <Label x={500} y={650} size="sm" tone="warning" wrap={860} show={s === 3}>
          cross pair: one value in each half. Sorting a half does not change which values are on which side, so the cross count is unchanged.
        </Label>
      </Place>

      {/* the merge */}
      <Place show={merging}>
        <CodeBlock code={CODE} x={40} y={140} w={640} lineH={34} highlight={codeHl} focus={codeHl.length > 0} />
        <Box x={840} y={250} w={250} h={130} tag="inversions" label={String(total)} labelSize="xl" mono tone="warning" fill="soft" glow={s === 9} glowTone="warning" />
        <Label x={840} y={355} size="sm" mono tone="muted">{`1 + 2 + ${m.cross}`}</Label>
        <Cells values={L} x={LX} y={HY} highlight={lHl} dim={lDim} label="left" />
        <Cells values={R} x={RX} y={HY} highlight={rHl} dim={rDim} label="right" />
        <Pointer x={cellX(LX, Math.min(m.i, 2))} y={HY + 66} label="i" tone="accent" length={28} show={m.i < 3} />
        <Pointer x={cellX(RX, Math.min(m.j, 2))} y={HY + 66} label="j" tone="info" length={28} show={m.j < 3} />
        <Cells values={[...m.out, ...Array<null>(6 - m.out.length).fill(null)]} x={OX} y={OY} highlight={outHl} label="out" />
        {stepActive && m.fromRight && m.added > 0 && (
          <Travel key={`t${s}`} path={[[cellX(LX, (prev.i + 2) / 2), HY - 50], [cellX(LX, (prev.i + 2) / 2), 390], [840, 390], [840, 320]]} label={`+${m.added}`} tone="warning" delay={0.8} duration={1.3} absorb />
        )}
        <Label x={500} y={572} size="sm" tone="success" weight={620} show={s === 9} delay={0.6}>same 9 as checking every pair</Label>
        <Label x={500} y={572} size="sm" tone="success" weight={620} show={s >= 10}>one extra line per merge step: still O(n log n)</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Count while merging',
  steps: [
    { caption: 'An **inversion** is a pair of items that are out of order: an earlier item that is bigger than a later one. Here 4 comes before 2, so (4, 2) is one inversion.', duration: 9000 },
    { caption: 'The slow way checks every pair: 15 pairs for 6 items, O(n²). It finds **9** inversions. Merge sort can find the same number in O(n log n).', duration: 8500 },
    { caption: 'Merge sort splits the array in half. Each recursive call counts the inversions **inside** its half and returns the half sorted: 1 inside the left, 2 inside the right.', duration: 10000 },
    { caption: 'What is left are **cross pairs**, one value in each half. Sorting a half only reorders values within that side, so the number of cross pairs that are out of order stays the same.', duration: 11000 },
    { caption: 'Merge with `i` on the left and `j` on the right. 1 is smaller than 2, so 1 is taken first. The left half is sorted, so 1 is also smaller than 4 and 7: it jumps ahead of **3** items, `len(left) - i` = 3.', duration: 12500 },
    { caption: '2 is not bigger than 3, so take 2 from the left. Taking from the left adds nothing: no right item has jumped ahead of it.', duration: 8000 },
    {
      caption: '3 is smaller than 4, so 3 is taken from the right, ahead of 4 and 7: **+2**. One subtraction counts both pairs.',
      duration: 9500,
      checkpoint: {
        prompt: 'i points at 4 in [2, 4, 7]; j points at 3. 3 is taken first. How many inversions does that add?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: '3 is smaller than 4 and, because the left half is sorted, also smaller than 7. That is len(left) - i = 3 - 1 = 2 cross inversions.',
      },
    },
    { caption: '4 is not bigger than 5: take 4 from the left, nothing added.', duration: 6000 },
    { caption: '5 is smaller than 7: take 5 from the right, ahead of one remaining left item: **+1**.', duration: 7000 },
    { caption: 'The right half is used up, so 7 is copied over. Cross inversions: 3 + 2 + 1 = 6. Total: 1 + 2 + 6 = **9**, the same as checking all 15 pairs, and the array is sorted too.', duration: 10000 },
    { caption: 'The count is one extra line in each merge step, so the cost stays merge sort\'s **O(n log n)** time and O(n) extra space. Use `<=` so equal values, which are not an inversion, come from the left.', duration: 11000 },
    { caption: 'Interview answer: an inversion is a pair i < j with a[i] > a[j]. During merge sort\'s merge, whenever an element of the right half is taken first, it is smaller than all remaining left elements, so add len(left) - i. O(n log n).', duration: 12000 },
  ],
  Scene,
});
