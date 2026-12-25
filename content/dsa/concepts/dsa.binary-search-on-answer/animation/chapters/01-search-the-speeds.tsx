'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the range [lo, hi] of possible answers  info (lo / hi pointers)
 *   the speed being tested (mid)            accent
 *   works ✓                                 success
 *   too slow ✗                              danger
 *   the piles (real data)                   warning
 */

const PILES = [3, 6, 7, 11];
const H = 8;
const MAXK = Math.max(...PILES); // 11
const SPEEDS = Array.from({ length: MAXK }, (_, i) => i + 1);
const hoursFor = (k: number) => PILES.map((p) => Math.ceil(p / k));
const total = (k: number) => hoursFor(k).reduce((a, b) => a + b, 0);
const ok = (k: number) => total(k) <= H;

// The binary search, run for real: lo/hi after each test.
type Test = { lo: number; hi: number; mid: number; works: boolean };
const TESTS: Test[] = [];
(() => {
  let lo = 1;
  let hi = MAXK;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const works = ok(mid);
    if (works) hi = mid;
    else lo = mid + 1;
    TESTS.push({ lo, hi, mid, works });
  }
})(); // mids 6, 3, 5, 4 → answer 4
const ANSWER = TESTS[TESTS.length - 1]!.lo;

const CODE = `def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(piles, mid, h):
            hi = mid
        else:
            lo = mid + 1
    return lo`;

const AX = 140;
const AY = 230;
const CELL = 60;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);
const PILE_X = [200, 400, 600, 800];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const t = s >= 2 && s <= 5 ? TESTS[s - 2] : undefined;
  const done = TESTS.slice(0, s >= 2 ? Math.min(s - 1, TESTS.length) : 0);
  const range = t ? { lo: t.lo, hi: t.hi } : s <= 1 ? { lo: 1, hi: MAXK } : undefined;

  const hl: Record<number, Tone> = {};
  const marks: (string | number)[] = SPEEDS.map((k) => k);
  // everything already known from earlier tests
  done.forEach((d) => {
    SPEEDS.forEach((k) => {
      if (d.works && k >= d.mid) hl[k - 1] = 'success';
      if (!d.works && k <= d.mid) hl[k - 1] = 'danger';
    });
  });
  if (t && s <= 5) hl[t.mid - 1] = t.works ? 'success' : 'danger';
  if (s >= 6) SPEEDS.forEach((k) => (hl[k - 1] = ok(k) ? 'success' : 'danger'));
  if (s >= 5) hl[ANSWER - 1] = 'accent';
  const dim = range ? SPEEDS.map((_, i) => i).filter((i) => i + 1 < range.lo || i + 1 > range.hi) : [];
  const shownK = t?.mid;

  return (
    <>
      <SceneTitle sub="no array to search: search the range of possible answers">Binary search on the answer</SceneTitle>

      <Label x={940} y={160} anchor="end" size="sm" tone="muted">speed k: bananas per hour</Label>
      <Cells values={marks} x={AX} y={AY} cell={CELL} gap={GAP} indices={false} highlight={hl} dim={s >= 6 ? [] : dim} />
      <Label x={cx(MAXK - 1) + 50} y={AY} anchor="start" size="xs" tone="faint" show={s <= 1}>max pile</Label>
      <Label x={500} y={AY + 60} size="sm" tone="muted" show={s === 1} delay={0.6}>✗ too slow … ✓ works: once it works, every faster speed works</Label>

      {t && <Pointer x={cx(t.mid - 1)} y={AY - 38} dir="down" label="mid" tone="accent" length={26} />}
      {t && t.lo !== t.hi && <Pointer key="lo" x={cx(t.lo - 1)} y={AY + 38} dir="up" label="lo" tone="info" length={26} />}
      {t && t.lo !== t.hi && <Pointer key="hi" x={cx(t.hi - 1)} y={AY + 38} dir="up" label="hi" tone="info" length={26} />}
      {t && t.lo === t.hi && <Pointer key="lohi" x={cx(t.lo - 1)} y={AY + 38} dir="up" label="lo = hi" tone="info" length={26} />}

      {/* the real data: how long each pile takes at speed mid */}
      {s <= 5 &&
        PILES.map((p, i) => (
          <Box key={`p${i}`} x={PILE_X[i]!} y={440} w={160} h={80} label={`${p} bananas`} labelSize="sm" tone="warning" fill="soft" show={s !== 1}>
            <Label x={0} y={72} size="md" mono tone={t ? (t.works ? 'success' : 'danger') : 'muted'} show={!!shownK} delay={0.4 + i * 0.25}>
              {shownK ? `${hoursFor(shownK)[i]} h` : ''}
            </Label>
          </Box>
        ))}
      <Label x={500} y={360} size="sm" tone="warning" show={s === 0}>{`Koko must finish all piles in ${H} hours`}</Label>
      {t && (
        <Label key={`tot${s}`} x={500} y={620} size="md" mono tone={t.works ? 'success' : 'danger'} delay={1.6}>
          {`k = ${t.mid}: ${hoursFor(t.mid).join(' + ')} = ${total(t.mid)} h ${t.works ? `≤ ${H} ✓` : `> ${H} ✗`}`}
        </Label>
      )}
      {t && (
        <Label key={`dec${s}`} x={500} y={680} size="sm" tone="info" delay={2.4}>
          {t.works ? `works: the answer is ${t.mid} or smaller, so hi = ${t.mid}` : `too slow: the answer is bigger, so lo = ${t.mid + 1}`}
        </Label>
      )}
      <Label x={500} y={725} size="sm" tone="accent" show={s === 5} delay={3.2}>{`lo = hi = ${ANSWER}: the slowest speed that works, after ${TESTS.length} tests`}</Label>

      {/* the pattern */}
      <CodeBlock x={30} y={330} w={560} lineH={36} code={CODE} highlight={[2, 5, 6, 8]} show={s >= 6} />
      <Box x={790} y={390} w={360} h={90} label="1. safe bounds" sub="1 … max pile holds the answer" labelSize="sm" tone="info" fill="soft" show={s >= 6} delay={0.3} />
      <Box x={790} y={500} w={360} h={90} label="2. a fast yes/no check" sub="feasible(k): O(n)" labelSize="sm" tone="warning" fill="soft" show={s >= 6} delay={0.6} />
      <Box x={790} y={610} w={360} h={90} label="3. monotone: ✗ … ✗ ✓ … ✓" sub="find the first ✓" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.9} />
    </>
  );
}

export default defineChapter({
  title: 'Search the speeds',
  steps: [
    { caption: 'Koko has four piles of bananas and **8 hours**. Each hour she eats up to k bananas from one pile. What is the **slowest speed k** that still finishes in time? The answer is somewhere from 1 to 11: at speed 11, the biggest pile, every pile takes one hour.', duration: 13000 },
    { caption: 'There is no array to search, but there is an order. Eating faster never takes longer, so once a speed works, every faster speed works too. The answers form a row of ✗ then ✓: the check is **monotone**. We want the first ✓.', duration: 12000 },
    { caption: 'Binary search over the speeds: lo = 1, hi = 11, test the middle, 6. Each pile takes its size ÷ 6 hours, rounded up: 1 + 1 + 2 + 2 = 6 hours. That fits in 8, so 6 works, and so does everything faster. The answer is 6 or smaller: hi = 6.', duration: 14000 },
    { caption: 'Test the middle of 1..6: speed 3. The piles take 1 + 2 + 3 + 4 = 10 hours, more than 8. Too slow, and so is every slower speed: lo = 4.', duration: 10500 },
    {
      caption: 'Speed 5: 1 + 2 + 2 + 3 = **8 hours**, exactly the limit. It works, so hi = 5.',
      duration: 8500,
      checkpoint: { prompt: 'At speed 5 the piles take 1, 2, 2 and 3 hours. Does speed 5 work, and which pointer moves?', options: ['It works: hi = 5', 'Too slow: lo = 6', 'It works: lo = 5'], answer: 0, explanation: '1 + 2 + 2 + 3 = 8 hours, within the limit. 5 works, so the answer is 5 or smaller and hi moves to 5.' },
    },
    { caption: 'Speed 4: 1 + 2 + 2 + 3 = 8 hours, it works: hi = 4. Now lo = hi = **4**, the slowest speed that works, found with 4 tests instead of trying all 11.', duration: 10000 },
    { caption: 'The pattern: bounds that surely hold the answer, a fast yes/no check, and a monotone ✗…✓ row. Then it is the first-✓ boundary search: if mid works, hi = mid, else lo = mid + 1. Cost: log(range) checks of O(n) each, **O(n log range)**. Ship capacity in D days and integer square root work the same way.', duration: 15000 },
    { caption: 'Interview answer: when the answer lies in a range and "does k work?" is monotone, I binary search the range, testing the middle with an O(n) feasibility check and keeping the half that can still hold the answer. For Koko that is O(n log max pile).', duration: 12000 },
  ],
  Scene,
});
