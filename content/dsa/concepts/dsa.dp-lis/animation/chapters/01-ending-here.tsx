'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the index being filled accent · earlier smaller items it can extend warning
 *   earlier items that are too big faint · the subsequence found success
 */

const A = [10, 9, 2, 5, 3, 7, 101, 18];
const DP: number[] = A.map(() => 1);
const PARENT: number[] = A.map(() => -1);
for (let i = 0; i < A.length; i++)
  for (let j = 0; j < i; j++)
    if (A[j]! < A[i]! && DP[j]! + 1 > DP[i]!) {
      DP[i] = DP[j]! + 1;
      PARENT[i] = j;
    }
const CHAIN: number[] = [];
for (let k = A.length - 1; k >= 0; k = PARENT[k]!) {
  CHAIN.unshift(k);
  if (PARENT[k] === -1) break;
}

const CELL = 80;
const GAP = 25;
const X0 = 92;
const cx = (i: number) => X0 + i * (CELL + GAP) + CELL / 2; // 132 + 105 i
const NY = 330;
const DY = 500;

// step -> index being filled (-1 none); dp cells shown up to and including it
const AT: Record<number, number> = { 0: -1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 7, 6: 7, 7: 7, 8: 7 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const at = c.pick(AT);
  const filling = s >= 2 && s <= 5;
  const i = at;
  const smaller = filling ? A.map((_, j) => j).filter((j) => j < i && A[j]! < A[i]!) : [];

  const numHl: Record<number, Tone> = {};
  const numDim: number[] = [];
  if (s === 0) [2, 3, 5, 6].forEach((k) => (numHl[k] = 'success'));
  if (filling) {
    numHl[i] = 'accent';
    smaller.forEach((j) => (numHl[j] = 'warning'));
    for (let j = 0; j < i; j++) if (!smaller.includes(j) && !(s === 5 && j === 6)) numDim.push(j);
    if (s === 5) numHl[6] = 'accent';
  }
  if (s === 6) CHAIN.forEach((k) => (numHl[k] = 'success'));

  const dpVals = DP.map((v, k) => (s >= 1 && (filling ? k < at : k <= at) ? v : null));
  const dpHl: Record<number, Tone> = {};
  if (filling) {
    dpHl[i] = 'accent';
    smaller.forEach((j) => (dpHl[j] = 'warning'));
  }
  if (s === 5) dpHl[6] = 'accent';
  if (s >= 6 && s <= 7) {
    dpHl[6] = 'success';
    dpHl[7] = 'success';
  }

  return (
    <>
      <SceneTitle sub="best length of an increasing run of picks ending at each item">Longest increasing subsequence</SceneTitle>

      <Cells values={A} x={X0} y={NY} cell={CELL} gap={GAP} highlight={numHl} dim={numDim} label="nums" />
      {/* which earlier items can be extended */}
      {(s === 5 ? [] : smaller).map((j, k) => (
        <Arrow key={`a${s}-${j}`} from={[cx(j), NY - 46]} to={[cx(i), NY - 46]} bend={-0.25} tone="warning" show={filling} draw delay={k * 0.25} />
      ))}
      <Arrow from={[cx(5), NY - 46]} to={[cx(6), NY - 46]} bend={-0.35} tone="warning" show={s === 5} draw />
      <Arrow from={[cx(5), NY - 46]} to={[cx(7), NY - 46]} bend={-0.3} tone="warning" show={s === 5} draw delay={0.4} />
      {s === 6 && CHAIN.slice(1).map((k, n) => <Arrow key={`ch${k}`} from={[cx(CHAIN[n]!), NY - 46]} to={[cx(k), NY - 46]} bend={-0.3} tone="success" draw delay={n * 0.4} />)}

      <Cells values={dpVals} x={X0} y={DY} cell={CELL} gap={GAP} highlight={dpHl} label="dp[i] = LIS length ending at i" show={s >= 1} />
      <Box x={cx(at)} y={DY} w={CELL} h={CELL} radius={8} label={String(DP[at] ?? '')} mono tone="accent" fill="soft" show={filling} delay={0.9} glow={s === 4} />

      <Label x={500} y={630} size="sm" tone="success" show={s === 0}>2, 5, 7, 101: increasing, in order, gaps allowed · length 4</Label>
      <Label x={500} y={630} size="sm" tone="muted" show={s === 1}>10, 9, 2: nothing smaller before them, so each is 1 on its own</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 2}>5: can follow 2 → 1 + 1 = 2</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 3}>3: can follow 2 → 1 + 1 = 2</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 4} delay={0.9}>7: follow 2, 5 or 3 → 1 + max(1, 2, 2) = 3</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 5}>101 → 1 + 3 = 4 · 18 → 1 + 3 = 4</Label>
      <Label x={500} y={630} size="sm" tone="success" weight={620} show={s === 6}>answer = max(dp) = 4 · follow the links back: 2 → 5 → 7 → 18</Label>
      <Label x={500} y={630} size="sm" tone="muted" show={s === 7}>for each i, scan every earlier j: O(n²) time · O(n) space</Label>
      <Label x={500} y={630} size="sm" tone="success" weight={620} show={s === 8}>dp[i] = 1 + max(dp[j]) for j &lt; i with nums[j] &lt; nums[i] · answer max(dp)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Ending here',
  steps: [
    { caption: 'A **subsequence** keeps items in their original order but may skip some. In `[10, 9, 2, 5, 3, 7, 101, 18]`, the picks 2, 5, 7, 101 are **increasing**: each is bigger than the last. What is the longest such subsequence?', duration: 12000 },
    { caption: 'State: `dp[i]` = the length of the longest increasing subsequence that **ends at index i**. Every item alone counts, so each starts at 1. 10, 9 and 2 have nothing smaller before them: 1 each.', duration: 12000 },
    { caption: 'Transition: a subsequence ending at `i` must extend one ending at an earlier, **smaller** item. For 5, only 2 qualifies (10 and 9 are too big): `dp = 1 + 1 = 2`.', duration: 11000 },
    { caption: 'For 3, again only 2 is smaller before it: `dp = 2`. Pinning down the **last** item is what makes the rule simple: it tells us exactly which items may come before.', duration: 10500 },
    { caption: 'For 7, the earlier smaller items are 2, 5 and 3, with lengths 1, 2 and 2. Extend the best: `dp = 1 + 2 = 3`.', duration: 10500 },
    {
      caption: 'Both 101 and 18 can follow 7, whose length is 3, so both reach **4**.',
      duration: 10000,
      checkpoint: { prompt: 'dp for the earlier items is [1, 1, 1, 2, 2, 3, 4]. What is dp for the last item, 18?', options: ['5 (extend 101)', '4 (extend 7)', '1'], answer: 1, explanation: '18 is smaller than 101, so it cannot extend it. The best earlier smaller item is 7 with length 3, so dp = 4.' },
    },
    { caption: 'The answer is the **largest** `dp[i]`, not the last cell: a best subsequence can end anywhere. Remembering which `j` gave each best lets us walk back: 18 ← 7 ← 5 ← 2.', duration: 11500 },
    { caption: 'Each `i` scans every earlier `j`, so this is **O(n²)** time and O(n) space. A faster O(n log n) method exists, using binary search.', duration: 9000 },
    { caption: 'Interview answer: `dp[i]` is the LIS length ending at index i, 1 plus the best `dp[j]` over earlier smaller items. The answer is `max(dp)`, in O(n²) time.', duration: 9500 },
  ],
  Scene,
});
