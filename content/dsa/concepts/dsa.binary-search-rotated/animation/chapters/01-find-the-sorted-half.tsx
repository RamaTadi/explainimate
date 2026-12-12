'use client';
import { Arrow, Brace, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the range [lo, hi]        info (lo / hi pointers)
 *   the middle being compared accent
 *   the sorted half           success (brace)
 *   the rotation cut          warning
 *   dropped half              dimmed
 */

const SORTED = [0, 1, 2, 4, 5, 6, 7];
const A = [4, 5, 6, 7, 0, 1, 2];
const T = 0;
const CUT = A.findIndex((v, i) => i > 0 && v < A[i - 1]!); // 4: where the rotation wraps

const AX = 255;
const AY = 250;
const CELL = 64;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

const RULES = `if a[lo] <= a[mid]:           # left half sorted
    if a[lo] <= t < a[mid]: hi = mid - 1
    else:                   lo = mid + 1
else:                         # right half sorted
    if a[mid] < t <= a[hi]: lo = mid + 1
    else:                   hi = mid - 1`;

type St = { lo: number; hi: number; mid: number; sorted: [number, number]; q1: string; q2?: string; q2Tone?: Tone };
const ST: Record<number, St> = {
  1: { lo: 0, hi: 6, mid: 3, sorted: [0, 3], q1: 'a[lo] = 4 <= a[mid] = 7: the left half is sorted' },
  2: { lo: 4, hi: 6, mid: 3, sorted: [0, 3], q1: 'a[lo] = 4 <= a[mid] = 7: the left half is sorted', q2: 'is 0 between 4 and 7? no: go right, lo = 4', q2Tone: 'accent' },
  3: { lo: 4, hi: 4, mid: 5, sorted: [4, 5], q1: 'a[lo] = 0 <= a[mid] = 1: the left half is sorted', q2: 'is 0 between 0 and 1? yes: go left, hi = 4', q2Tone: 'accent' },
  4: { lo: 4, hi: 4, mid: 4, sorted: [4, 4], q1: 'mid = 4, a[4] = 0: found after 3 checks', q2Tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = ST[s];

  const hl: Record<number, Tone> = {};
  const dim: number[] = [];
  if (st) {
    A.forEach((_, i) => {
      if (i < st.lo || i > st.hi) dim.push(i);
    });
    hl[st.mid] = s === 4 ? 'success' : 'accent';
  }

  return (
    <>
      <SceneTitle sub="one half around the middle is always sorted: use it">Search a rotated sorted array</SceneTitle>

      {/* step 0: where the array came from */}
      <Cells values={SORTED} x={AX} y={170} cell={46} gap={6} indices={false} show={s === 0} highlight={{ 3: 'warning', 4: 'warning', 5: 'warning', 6: 'warning' }} />
      <Label x={AX - 20} y={170} anchor="end" size="sm" tone="muted" show={s === 0}>sorted</Label>

      <Cells values={A} keys={A.map((v) => `v${v}`)} x={AX} y={AY} cell={CELL} gap={GAP} highlight={s === 0 ? { 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' } : hl} dim={dim} show={s <= 4} delay={s === 0 ? 0.8 : 0} />
      <Label x={AX - 20} y={AY} anchor="end" size="sm" tone="muted" show={s <= 4}>rotated</Label>
      <Label x={850} y={AY} anchor="start" size="sm" mono tone="muted" show={s <= 4}>{`t = ${T}`}</Label>
      <Arrow from={[(cx(CUT - 1) + cx(CUT)) / 2, AY - 50]} to={[(cx(CUT - 1) + cx(CUT)) / 2, AY + 50]} head="none" dashed tone="warning" show={s === 0} delay={1.4} />
      <Label x={(cx(CUT - 1) + cx(CUT)) / 2} y={AY + 80} size="sm" tone="warning" show={s === 0} delay={1.6}>the cut: 7 then 0</Label>
      <Label x={500} y={480} size="sm" tone="muted" show={s === 0} delay={2.2} wrap={760}>two sorted runs, but not sorted overall: "smaller than the middle, go left" would miss 0</Label>

      {st && <Pointer x={cx(st.mid)} y={AY - 40} dir="down" label="mid" tone="accent" length={30} />}
      {st && st.lo !== st.hi && <Pointer key="lo" x={cx(st.lo)} y={AY + 62} dir="up" label="lo" tone="info" length={30} />}
      {st && st.lo !== st.hi && <Pointer key="hi" x={cx(st.hi)} y={AY + 62} dir="up" label="hi" tone="info" length={30} />}
      {st && st.lo === st.hi && <Pointer key="lohi" x={cx(st.lo)} y={AY + 62} dir="up" label="lo = hi" tone="info" length={30} />}

      {st && s <= 3 && <Brace key={`b${st.sorted.join()}`} x1={cx(st.sorted[0]) - CELL / 2} x2={cx(st.sorted[1]) + CELL / 2} y={AY + 140} label="sorted half" tone="success" delay={0.4} />}

      {st && (
        <>
          <Label key={`q1${s}`} x={500} y={500} size="sm" tone="success" delay={0.3}>{st.q1}</Label>
          {st.q2 && <Label key={`q2${s}`} x={500} y={560} size="sm" tone={st.q2Tone} delay={1}>{st.q2}</Label>}
        </>
      )}
      <Label x={500} y={640} size="sm" mono tone="muted" show={s >= 2 && s <= 4}>{`checks: ${c.pick<number>({ 2: 1, 3: 2, 4: 3 })}`}</Label>

      {/* the rule */}
      <CodeBlock x={110} y={180} w={780} code={RULES} highlight={[1, 4]} show={s >= 5} />
      <Label x={500} y={520} size="sm" tone="success" show={s >= 5} delay={0.4}>1. which half is sorted? compare a[lo] with a[mid]</Label>
      <Label x={500} y={580} size="sm" tone="accent" show={s >= 5} delay={0.8}>2. t inside that sorted half? go there; else the other half</Label>
      <Label x={500} y={660} size="sm" tone="muted" show={s >= 6}>each step still drops half: O(log n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the sorted half',
  steps: [
    { caption: 'Take a sorted array, cut it once and swap the pieces: [4, 5, 6, 7, 0, 1, 2]. This **rotated sorted array** is two sorted runs. Plain binary search breaks here: small values such as 0 sit on the right, so "smaller than the middle, go left" can throw the target away.', duration: 14000 },
    { caption: 'The key fact: split the range at the middle, and **one half is always fully sorted**, because the single cut can only be on one side. Check it by comparing the ends: a[lo] = 4 <= a[mid] = 7, so the left half 4..7 is sorted.', duration: 12500 },
    {
      caption: 'A sorted half tells you its smallest and largest values. Is 0 between 4 and 7? **No**, so 0 cannot be in the left half. Drop it: lo = mid + 1 = 4.',
      duration: 10000,
      checkpoint: { prompt: 'The left half 4, 5, 6, 7 is sorted, and the target is 0. Which way should the search go?', options: ['Left, because 0 is smaller than 7', 'Right, because 0 is not between 4 and 7', 'Either side'], answer: 1, explanation: 'The sorted left half only holds values from 4 to 7. 0 is outside that range, so it must be in the other half.' },
    },
    { caption: 'mid = (4 + 6) // 2 = 5 holds 1. a[lo] = 0 <= 1, so the left half 0..1 is sorted, and 0 **is** inside it. Go left: hi = mid - 1 = 4.', duration: 10000 },
    { caption: 'mid = 4 holds 0: **found** after 3 checks. Each check still threw away half of what was left.', duration: 7500 },
    { caption: 'The whole trick is two questions per step. First: which half is sorted? a[lo] <= a[mid] means the left one. Second: is the target inside that sorted half? If yes, search it; if no, search the other half.', duration: 11500 },
    { caption: 'Interview answer: in a rotated sorted array one half around mid is always sorted, and a[lo] <= a[mid] tells me which. If the target lies within that half’s range I keep it, otherwise the other half. O(log n) time, O(1) space, assuming distinct values.', duration: 12500, notes: 'With duplicates, a[lo] == a[mid] can hide which side is sorted; shrinking lo by one handles it but the worst case becomes O(n).' },
  ],
  Scene,
});
