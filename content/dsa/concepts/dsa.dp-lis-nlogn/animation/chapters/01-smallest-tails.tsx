'use client';
import { Box, Cells, Label, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the value being placed accent · binary search probe / found slot warning
 *   append (length grows) success · replace (a lower ending) info
 */

const A = [2, 6, 8, 3, 4, 5, 1];

/** First index k with tails[k] >= x (Python's bisect_left). */
function bisectLeft(t: readonly number[], x: number) {
  let lo = 0;
  let hi = t.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (t[mid]! < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// tails before and after each value
const SNAP: { before: number[]; after: number[]; k: number; append: boolean }[] = [];
{
  const t: number[] = [];
  for (const x of A) {
    const before = [...t];
    const k = bisectLeft(t, x);
    const append = k === t.length;
    if (append) t.push(x);
    else t[k] = x;
    SNAP.push({ before, after: [...t], k, append });
  }
}

const CELL = 80;
const GAP = 25;
const X0 = 145;
const cx = (i: number) => X0 + i * (CELL + GAP) + CELL / 2; // 185 + 105 i
const NY = 250;
const TY = 440;

// step -> indices of nums handled in this step (placed one after another)
const HANDLE: Record<number, number[]> = { 1: [0], 2: [1, 2], 3: [3], 4: [4], 5: [5], 6: [6] };
const LAST: Record<number, number> = { 0: -1, 1: 0, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
const GAP_S = 1.6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const handled = HANDLE[s] ?? [];
  const last = c.pick(LAST);
  const first = handled[0];
  const before = first !== undefined ? SNAP[first]!.before : last >= 0 ? SNAP[last]!.after : [];
  const after = last >= 0 ? SNAP[last]!.after : [];

  const numHl: Record<number, Tone> = {};
  handled.forEach((i) => (numHl[i] = 'accent'));
  const numDim = A.map((_, i) => i).filter((i) => i < (first ?? last + 1));
  if (s === 7) {
    [0, 3, 4, 5].forEach((i) => (numHl[i] = 'success'));
    numHl[6] = 'danger';
  }

  const tailHl: Record<number, Tone> = {};
  if (s === 7) tailHl[0] = 'danger';

  return (
    <>
      <SceneTitle sub="for each length, keep the smallest ending value">LIS with binary search</SceneTitle>

      <Cells values={A} x={X0} y={NY} cell={CELL} gap={GAP} highlight={numHl} dim={s >= 7 ? [] : numDim} label="nums" />

      <Cells values={before} x={X0} y={TY} cell={CELL} gap={GAP} highlight={tailHl} label="tails[k] = smallest end of a length k+1 run" show={s >= 1 && handled.length > 0} />
      <Cells values={after} x={X0} y={TY} cell={CELL} gap={GAP} highlight={tailHl} label="tails[k] = smallest end of a length k+1 run" show={s >= 7} />

      {/* each handled value travels down into its slot */}
      {handled.map((i, n) => {
        const snap = SNAP[i]!;
        const d = n * GAP_S;
        return (
          <g key={`h${s}-${i}`}>
            <Pointer x={cx(snap.k)} y={TY + 72} dir="up" label={snap.append ? 'append' : `first ≥ ${A[i]}`} tone="warning" delay={d + 0.2} />
            <Travel key={`t${s}-${i}`} path={[[cx(i), NY + 45], [cx(i), 345], [cx(snap.k), 345], [cx(snap.k), TY - 45]]} label={String(A[i])} tone="accent" delay={d + 0.4} duration={1} absorb />
            <Box x={cx(snap.k)} y={TY} w={CELL} h={CELL} radius={8} fill="surface" tone="faint" delay={d + 1.4} />
            <Box x={cx(snap.k)} y={TY} w={CELL} h={CELL} radius={8} label={String(A[i])} mono tone={snap.append ? 'success' : 'info'} fill="soft" delay={d + 1.4} glow={s === 3 || s === 6} glowTone={snap.append ? 'success' : 'info'} />
          </g>
        );
      })}

      <Label x={500} y={630} size="sm" tone="muted" show={s === 0} wrap={880}>O(n²) compares every pair. Instead: for each length, remember the lowest ending value.</Label>
      <Label x={500} y={630} size="sm" tone="success" show={s === 1} delay={1.4}>2: tails is empty, so append → [2]</Label>
      <Label x={500} y={630} size="sm" tone="success" show={s === 2} delay={GAP_S + 1.4}>6 and 8 beat every tail: append → [2, 6, 8]</Label>
      <Label x={500} y={630} size="sm" tone="info" show={s === 3} delay={1.4}>3: first tail ≥ 3 is 6 → replace: [2, 3, 8]</Label>
      <Label x={500} y={630} size="sm" tone="info" show={s === 4} delay={1.4}>4: first tail ≥ 4 is 8 → replace: [2, 3, 4]</Label>
      <Label x={500} y={630} size="sm" tone="success" show={s === 5} delay={1.4}>5: bigger than every tail → append: [2, 3, 4, 5], length 4</Label>
      <Label x={500} y={630} size="sm" tone="info" show={s === 6} delay={1.4}>1: first tail ≥ 1 is 2 → replace: [1, 3, 4, 5], still length 4</Label>
      <Label x={500} y={630} size="sm" tone="danger" show={s === 7} wrap={880}>1 comes after 5 in nums: tails is not a real subsequence. Only its length counts (2, 3, 4, 5).</Label>
      <Label x={500} y={630} size="sm" tone="muted" show={s === 8}>tails stays sorted → binary search each value: O(log n) × n = O(n log n)</Label>
      <Label x={500} y={630} size="sm" tone="success" weight={620} show={s === 9}>first tail ≥ x: replace it, or append · answer = len(tails)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Smallest tails',
  steps: [
    { caption: 'The O(n²) LIS method checks every earlier item for every item. Faster idea: for each possible **length**, remember only the **smallest value** an increasing subsequence of that length can end with.', duration: 11000 },
    { caption: 'That is the `tails` array: `tails[k]` = the smallest ending value of any increasing subsequence of length k + 1. Read 2: nothing yet, so append. One subsequence of length 1, ending in 2.', duration: 11500 },
    { caption: 'Read 6, then 8. Each is bigger than every tail, so each **extends the longest** subsequence: append. `tails = [2, 6, 8]`, length 3.', duration: 10500 },
    { caption: 'Read 3. Binary search for the first tail **≥ 3**: it is 6. Replace it. Now a length-2 subsequence ends in 3 (2, 3) instead of 6, and a lower ending leaves more room for what comes next.', duration: 12500 },
    { caption: 'Read 4: the first tail ≥ 4 is 8, so replace it: `[2, 3, 4]`. The replacements just paid off: a length-3 subsequence now ends at 4.', duration: 10000 },
    { caption: 'Read 5. It is bigger than every tail, so append: `[2, 3, 4, 5]`. Length **4**. With the old 6 and 8 still there, 5 could not have extended anything this long.', duration: 11000 },
    {
      caption: 'Read 1. The first tail ≥ 1 is 2, so 1 **replaces** it: `[1, 3, 4, 5]`. The length stays 4.',
      duration: 10000,
      checkpoint: { prompt: 'tails = [2, 3, 4, 5]. The next value is 1. What happens?', options: ['Append: [2, 3, 4, 5, 1]', 'Replace 2: [1, 3, 4, 5]', 'Nothing, 1 is too small'], answer: 1, explanation: 'Binary search finds the first tail ≥ 1, which is 2 at index 0, and replaces it. A subsequence of length 1 can now end at 1.' },
    },
    { caption: 'Careful: `[1, 3, 4, 5]` is **not** a real subsequence, because 1 comes after 5 in the input. Each slot is its own record. Only the **length** is the answer: 4, for example 2, 3, 4, 5.', duration: 12000 },
    { caption: 'Why it is fast: `tails` always stays **sorted**, because a longer increasing run must end higher. So each value costs one binary search, O(log n), and the whole pass is **O(n log n)**.', duration: 11000 },
    { caption: 'Interview answer: keep `tails[k]`, the smallest ending value for length k + 1. It stays sorted, so binary search for the first tail ≥ x: replace it or append. `len(tails)` is the LIS length, O(n log n).', duration: 11000 },
  ],
  Scene,
});
