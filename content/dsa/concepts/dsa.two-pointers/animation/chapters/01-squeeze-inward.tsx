'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values                 ink
 *   pointer l              accent
 *   pointer r              info
 *   ruled-out items        dimmed (muted)
 *   the answer / matches   success
 *   sum too big / too small  warning
 */

const A = [1, 3, 4, 6, 8, 11];
const T = 10;
const CODE = `def pair_sum(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return l, r
        if s < target:
            l += 1
        else:
            r -= 1`;

// The scan, computed: l, r and the sum at each comparison.
const TRACE: { l: number; r: number; s: number }[] = [];
{
  let l = 0;
  let r = A.length - 1;
  while (l < r) {
    const s = A[l]! + A[r]!;
    TRACE.push({ l, r, s });
    if (s === T) break;
    if (s < T) l++;
    else r--;
  }
}
// steps 1..5 show comparison 0..4; the decision for comparison k is shown on step k+1 as well.
const PAL = 'racecar'.split('');

const AX = 266;
const AY = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pal = s === 7;
  const k = s >= 8 ? TRACE.length - 1 : Math.max(0, Math.min(s - 1, TRACE.length - 1));
  const cur = TRACE[k]!;
  const prev = TRACE[Math.max(0, k - 1)]!;
  const found = cur.s === T;
  const active = s >= 1 && s !== 7;
  // Items ruled out before comparison k.
  const out: number[] = [];
  for (let x = 0; x < A.length; x++) if (active && (x < cur.l || x > cur.r)) out.push(x);
  const hl: Record<number, Tone> = {};
  if (active) {
    hl[cur.l] = found ? 'success' : 'accent';
    hl[cur.r] = found ? 'success' : 'info';
  }
  const verdict = found ? `= ${T}: found` : cur.s > T ? `> ${T}: too big, move r left` : `< ${T}: too small, move l right`;
  const line = found ? [5, 6] : cur.s < T ? [7, 8] : [9, 10];

  return (
    <>
      <SceneTitle sub="start at both ends, move inward">Two pointers</SceneTitle>

      <Place show={!pal}>
        <CodeBlock code={CODE} x={40} y={135} w={470} lineH={31} highlight={active && s <= 6 ? line : s === 0 ? [2] : []} focus={(active && s <= 6) || s === 0} />
        <Label x={760} y={160} size="sm" tone="muted">{`sorted a · target = ${T}`}</Label>
        <Box x={760} y={275} w={330} h={90} tag="a[l] + a[r]" mono labelSize="lg" tone={found ? 'success' : active ? 'warning' : 'muted'} fill="soft" label={active ? `${A[cur.l]} + ${A[cur.r]} = ${cur.s}` : '?'} glow={found} glowTone="success" />
        <Label x={760} y={362} size="sm" tone={found ? 'success' : 'warning'} weight={620} show={active} key={`v${k}`} delay={0.4}>{verdict}</Label>
        <Label x={760} y={410} size="sm" tone="muted" wrap={380} show={s >= 2 && s <= 5} key={`w${k}`} delay={0.9}>
          {prev.s > T ? `dropped ${A[prev.r]}: too big even with the smallest partner` : `dropped ${A[prev.l]}: too small even with the biggest partner`}
        </Label>
        <Label x={760} y={420} size="sm" tone="danger" weight={620} wrap={380} show={s === 0}>check every pair: 15 sums, O(n²)</Label>
        <Cells values={A} x={AX} y={AY} highlight={hl} dim={out} indices />
        <Pointer x={cellX(AX, active ? cur.l : 0)} y={AY + 66} label="l" tone="accent" length={30} show={s >= 1} />
        <Pointer x={cellX(AX, active ? cur.r : 5)} y={AY - 40} dir="down" label="r" tone="info" length={30} show={s >= 1} />
        <Label x={760} y={440} size="sm" tone="success" weight={620} wrap={380} show={s === 8} delay={0.4}>each step drops one item: at most n − 1 steps, O(n) time, O(1) space</Label>
      </Place>

      {/* palindrome: the same squeeze on characters */}
      <Place show={pal}>
        <Label x={60} y={200} anchor="start" size="sm" tone="muted">same squeeze: is &quot;racecar&quot; a palindrome?</Label>
        <Sweep values={pal ? [0, 3] : [0]} duration={4.5} delay={0.6} ease="inOut">
          {(v) => {
            const l = Math.min(3, Math.round(v));
            const r = PAL.length - 1 - l;
            const phl: Record<number, Tone> = {};
            for (let x = 0; x < l; x++) (phl[x] = 'success'), (phl[PAL.length - 1 - x] = 'success');
            phl[l] = 'accent';
            phl[r] = l === r ? 'accent' : 'info';
            return (
              <>
                <Cells values={PAL} x={227} y={430} highlight={phl} />
                <Pointer x={cellX(227, l)} y={496} label="l" tone="accent" length={30} />
                <Pointer x={cellX(227, r)} y={360} dir="down" label="r" tone="info" length={30} />
              </>
            );
          }}
        </Sweep>
        <Label x={500} y={620} size="sm" tone="success" weight={620} delay={5.2}>every pair matched until l and r met: a palindrome</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Squeeze inward',
  steps: [
    { caption: 'Find two numbers that add up to 10 in a **sorted** array: values only go up from left to right. Trying every pair costs 15 sums here, O(n²). Two pointers do it in one inward sweep.', duration: 10000 },
    { caption: 'Put `l` on the first item and `r` on the last. 1 + 11 = 12, which is **too big**.', duration: 7000 },
    { caption: '1 is the smallest value there is, so 11 plus anything is at least 12. 11 can\'t be in any pair: drop it and move `r` left. Now 1 + 8 = 9, **too small**.', duration: 11000 },
    { caption: '8 is now the biggest value left, so 1 plus anything left is at most 9. 1 can\'t be in any pair: drop it and move `l` right. Now 3 + 8 = 11.', duration: 10500 },
    {
      caption: '11 is too big, so 8 is dropped and `r` moves left. Now 3 + 6 = 9, too small.',
      duration: 8000,
      checkpoint: {
        prompt: 'l is on 3 and r is on 8, target 10. Which pointer moves next?',
        options: ['r moves left: 3 + 8 = 11 is too big', 'l moves right: the sum is too small', 'Both move'],
        answer: 0,
        explanation: '3 + 8 = 11 is bigger than 10, and 3 is the smallest value still in play, so 8 cannot be part of any answer. Drop it: move r left.',
      },
    },
    { caption: '9 is too small, so 3 is dropped and `l` moves right. Now 4 + 6 = **10**.', duration: 7000 },
    { caption: 'Found: indexes 2 and 3, the values **4 + 6**. Five sums instead of fifteen.', duration: 7000 },
    { caption: 'The same squeeze checks a **palindrome**, a string that reads the same both ways: compare the outer characters, and if they match move both pointers inward.', duration: 9000 },
    { caption: 'Every step rules out one item for good, so there are at most n − 1 steps: **O(n)** time and **O(1)** extra space. It relies on the sorted order; unsorted input needs sorting first or a hash set.', duration: 10500 },
    { caption: 'Interview answer: l at the start, r at the end of the sorted array. Sum too big: move r left; too small: move l right. Each move rules out an item that can\'t be in any pair, so it is O(n) time, O(1) space.', duration: 11000 },
  ],
  Scene,
});
