'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: left half info · right half ink · a pair in the wrong order danger · a good cut and the median success
 */

const SEARCH = 'def median(a, b):\n    half = (len(a) + len(b)) // 2\n    lo, hi = 0, len(a)\n    while True:\n        i = (lo + hi) // 2\n        j = half - i\n        a1, a2 = edges(a, i)\n        b1, b2 = edges(b, j)\n        if a1 > b2:\n            hi = i - 1\n        elif b1 > a2:\n            lo = i + 1\n        else:\n            break';
const RESULT = '    if (len(a) + len(b)) % 2 == 1:\n        return min(a2, b2)\n    return (max(a1, b1) + min(a2, b2)) / 2';
const A = [6, 12, 15, 18];
const B = [1, 4, 8, 11, 20];
const ALL = [1, 4, 6, 8, 11, 12, 15, 18, 20];
const CUT = 400;
const AY = 618;
const BY = 697;
const STEP = 62;
/** Cells keep their size; the whole list slides so that its cut sits on the cut line. */
const cx = (k: number, cut: number, gap: number) => CUT + (k - cut) * STEP + STEP / 2 + (k >= cut ? gap : -gap);
const PX = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Values the left half takes from a. */
  const i = c.pick({ 0: 2, 4: 0, 5: 1 });
  const j = 4 - i;
  const gap = s >= 1 ? 22 : 0;
  const searching = c.during(2, 5);
  const good = s >= 5;
  /** The pair being checked: [index in a, index in b, tone]. */
  const pair: [number, number, Tone] | null = s === 3 ? [1, 2, 'danger'] : s === 4 ? [0, 3, 'danger'] : null;
  const wait = s === 4 || s === 5 ? 1.3 : 0.4;

  const row = (nums: number[], cut: number, y: number, who: 'a' | 'b') => nums.map((v, k) => (
    <g key={`${who}${v}`}>
      <Box x={cx(k, cut, gap)} y={y} w={56} h={54} label={String(v)} labelSize="sm" mono tone={s >= 1 && k < cut ? 'info' : 'muted'} fill={s >= 1 && k < cut ? 'soft' : 'surface'} />
      {pair && pair[who === 'a' ? 0 : 1] === k && <Box key={`p${s}`} x={cx(k, cut, gap)} y={y} w={56} h={54} label={String(v)} labelSize="sm" mono tone={pair[2]} fill="soft" delay={wait} />}
      {s >= 6 && v === 11 && <Box x={cx(k, cut, gap)} y={y} w={56} h={54} label="11" labelSize="sm" mono tone="success" fill="soft" glow glowTone="success" delay={0.6} />}
    </g>
  ));

  return (
    <>
      <SceneTitle sub="the middle of all values, without merging the lists">Median of two sorted lists</SceneTitle>
      <CodeBlock x={30} y={125} w={538} lineH={28} code={SEARCH} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 5, 6], 3: [7, 8, 9, 10], 4: [5, 6, 11, 12], 5: [5, 6, 13, 14] })} highlightTone={s === 5 ? 'success' : 'accent'} show={s < 6} />
      <CodeBlock x={30} y={125} w={680} lineH={36} code={RESULT} focus highlight={c.pick<number[]>({ 0: [], 6: [1, 2], 7: [3], 8: [] })} highlightTone="success" show={s >= 6} />

      <Label x={60} y={AY} size="md" mono tone="muted">a</Label>
      <Label x={60} y={BY} size="md" mono tone="muted">b</Label>
      <Arrow from={[CUT, 572]} to={[CUT, 735]} head="none" tone={good ? 'success' : 'accent'} width="bold" show={s >= 1} />
      <Label x={CUT - 24} y={568} anchor="end" size="xs" tone="info" show={s >= 1}>left half: 4 values</Label>
      <Label x={CUT + 24} y={568} anchor="start" size="xs" tone="muted" show={s >= 1}>right half: 5 values</Label>
      {row(A, i, AY, 'a')}
      {row(B, j, BY, 'b')}
      <Label x={CUT - 50} y={AY} size="sm" mono tone="faint" show={s === 4} delay={1}>-inf</Label>

      <Label x={PX} y={160} anchor="start" size="sm" tone="muted" wrap={385} show={s === 0}>merge everything, take the middle: O(n + m)</Label>
      <Label x={PX} y={240} anchor="start" size="sm" wrap={385} show={s === 0} delay={0.6}>can we find it without merging?</Label>
      <Label x={PX} y={165} anchor="start" size="sm" wrap={385} show={s === 1} delay={0.6}>goal: nothing on the left is bigger than anything on the right</Label>

      <Label key={`ij${i}`} x={PX} y={150} anchor="start" size="sm" mono weight={650} tone="info" show={searching} delay={0.3}>{`i = ${i} from a, j = ${j} from b`}</Label>
      <Label key={`c1${s}`} x={PX} y={225} anchor="start" size="sm" mono tone={s === 3 ? 'danger' : 'success'} show={c.during(3, 5)} delay={wait}>
        {c.pick({ 3: 'a1 = 12 > b2 = 8   ✗', 4: 'a1 = -inf <= b2 = 20  ✓', 5: 'a1 = 6 <= b2 = 11   ✓' })}
      </Label>
      <Label key={`c2${s}`} x={PX} y={270} anchor="start" size="sm" mono tone={s === 4 ? 'danger' : 'success'} show={c.during(4, 5)} delay={wait + 0.5}>
        {c.pick({ 4: 'b1 = 11 > a2 = 6   ✗', 5: 'b1 = 8 <= a2 = 12   ✓' })}
      </Label>
      <Label key={`v${s}`} x={PX} y={350} anchor="start" size="sm" weight={650} tone={s === 5 ? 'success' : s === 2 ? 'muted' : 'danger'} wrap={385} show={searching} delay={wait + 1}>
        {c.pick({ 2: 'start in the middle of a', 3: 'too many values taken from a: take fewer', 4: 'too few values taken from a: take more', 5: 'both checks pass: this is the right cut' })}
      </Label>

      <Cells values={ALL} x={60} y={385} cell={60} label="all values in order (only to check)" indices={false} show={s === 6} delay={1.4} highlight={{ 4: 'success' }} />
      <Label x={60} y={475} anchor="start" size="sm" mono weight={650} tone="success" show={s === 6} delay={0.8}>min(a2, b2) = min(12, 11) = 11</Label>
      <Label x={60} y={335} anchor="start" size="sm" wrap={860} show={s === 7} delay={0.4}>if there were 8 values, 4 on each side, the median would be the average of the biggest on the left and the smallest on the right</Label>
      <Label x={60} y={320} anchor="start" size="sm" weight={650} tone="success" show={s >= 8}>search the shorter list: O(log(min(n, m)))</Label>
      <Label x={60} y={375} anchor="start" size="sm" tone="muted" show={s >= 8} delay={0.4}>merge and take the middle: O(n + m)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the median of two sorted lists',
  steps: [
    { caption: 'Two sorted lists, 9 values in total. The **median** is the middle one, the fifth in order. Merging both lists would find it, but the interviewer wants something faster.', duration: 10000 },
    { caption: 'Instead, **cut** both lists. The left parts together must hold half of the values, here 4, and no value on the left may be bigger than one on the right.', duration: 10000 },
    { caption: 'Only one choice is needed: how many values `a` gives to the left. Try the middle, `i = 2`. Then `b` must give `j = 4 - 2 = 2`.', duration: 9000 },
    { caption: 'Look only at the values next to the cut. From `a`, 12 is on the left. From `b`, 8 is on the right. 12 is **bigger** than 8, so we took too many from `a`.', duration: 10500 },
    { caption: 'Take fewer: `i = 0`, so `j = 4`. `a` has nothing on the left, and minus infinity stands in for it. Now 11 on the left is bigger than 6 on the right: **too few** from `a`.', duration: 11500 },
    {
      caption: '`i = 1`, `j = 3`. Both checks pass: 6 ≤ 11 and 8 ≤ 12. Everything on the left is at most everything on the right.',
      duration: 9500,
      checkpoint: {
        prompt: 'i = 2 was too many and i = 0 was too few. Which cut comes next?',
        options: ['i = 1 and j = 3', 'i = 1 and j = 1', 'i = 3 and j = 1'],
        answer: 0,
        explanation: 'Only i = 1 is left, and the left half must hold 4 values, so j = 4 - 1 = 3.',
      },
    },
    { caption: 'With 9 values the right half has one more, so the median is the **smallest value on the right**: min(12, 11) = **11**.', duration: 9500 },
    { caption: 'With an even count the median lies between the halves: the average of the **biggest left** value and the **smallest right** value.', duration: 8500 },
    { caption: 'In the interview: binary search the cut in the **shorter** list. Every try halves the choices, so it takes O(log(min(n, m))) steps for lists of n and m values.', duration: 9500 },
  ],
  Scene,
});
