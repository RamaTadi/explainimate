'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values               ink
 *   fixed value i        warning
 *   pointer l            accent
 *   pointer r            info
 *   triplets found       success
 *   skipped duplicate    muted
 */

const RAW = [-1, 0, 1, 2, -1, -4];
const RAW_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];
const ORDER = RAW.map((v, x) => ({ v, k: RAW_KEYS[x]! })).sort((p, q) => p.v - q.v);
const NUMS = ORDER.map((o) => o.v); // [-4, -1, -1, 0, 1, 2]
const KEYS = ORDER.map((o) => o.k);
const OUTLINE = `nums.sort()
for i in range(len(nums) - 2):
    if i > 0 and nums[i] == nums[i - 1]:
        continue
    scan nums[i+1:] for total -nums[i]`;

// The whole run, computed: every comparison with the triplets found so far.
type C = { i: number; l: number; r: number; s: number; found: number[][] };
const COMPS: C[] = [];
const SKIPPED: number[] = [];
{
  const found: number[][] = [];
  for (let i = 0; i < NUMS.length - 2; i++) {
    if (i > 0 && NUMS[i] === NUMS[i - 1]) {
      SKIPPED.push(i);
      continue;
    }
    let l = i + 1;
    let r = NUMS.length - 1;
    while (l < r) {
      const s = NUMS[i]! + NUMS[l]! + NUMS[r]!;
      if (s === 0) found.push([NUMS[i]!, NUMS[l]!, NUMS[r]!]);
      COMPS.push({ i, l, r, s, found: found.map((t) => [...t]) });
      if (s === 0) {
        l++;
        r--;
        while (l < r && NUMS[l] === NUMS[l - 1]) l++;
      } else if (s < 0) l++;
      else r--;
    }
  }
}
const byI = (i: number) => COMPS.map((c, x) => ({ c, x })).filter((e) => e.c.i === i).map((e) => e.x);
const I0 = byI(0); // four comparisons, all too small
const I1 = byI(1); // two matches
const I3 = byI(3); // one, too big
const LAST = COMPS[COMPS.length - 1]!;

const AX = 266;
const AY = 530;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // Which comparison(s) this step shows.
  const range: number[] = s === 1 ? [I0[0]!, I0[I0.length - 1]!] : s === 2 ? [I1[0]!] : s === 3 ? [I1[1]!] : s === 4 ? [I1[1]!] : s === 5 ? [I3[0]!] : [COMPS.length - 1];
  const skipStep = s === 4;
  const fixedI = skipStep ? SKIPPED[0]! : COMPS[range[range.length - 1]!]!.i;

  return (
    <>
      <SceneTitle sub="sort, fix one value, two-pointer the rest">3Sum: fix one, scan the rest</SceneTitle>
      <CodeBlock code={OUTLINE} title="outline (full code in the text)" x={40} y={135} w={640} lineH={34} highlight={c.pick<number[]>({ 0: [1], 1: [2, 5], 4: [3, 4], 5: [2, 5], 6: [] })} focus={s <= 5} />

      <Sweep values={range.length > 1 ? range : [range[0]!]} duration={5} delay={0.6} ease="inOut">
        {(v) => {
          const cur = COMPS[Math.round(v)]!;
          const active = s >= 1 && s <= 5 && !skipStep;
          const hl: Record<number, Tone> = {};
          if (s === 0) return <Cells values={NUMS} keys={KEYS} x={AX} y={AY} />;
          if (s >= 6)
            return (
              <>
                <Cells values={NUMS} keys={KEYS} x={AX} y={AY} />
                <Label x={60} y={705} anchor="start" size="sm" mono tone="success" weight={620}>{`found: ${LAST.found.map((t) => `[${t.join(', ')}]`).join('  ')}`}</Label>
              </>
            );
          for (const sk of SKIPPED) if (s >= 4) hl[sk] = 'muted';
          hl[fixedI] = skipStep ? 'muted' : 'warning';
          if (active) {
            hl[cur.l] = cur.s === 0 ? 'success' : 'accent';
            hl[cur.r] = cur.s === 0 ? 'success' : 'info';
            if (cur.s === 0) hl[cur.i] = 'success';
          }
          const dim = s >= 1 && !skipStep ? Array.from({ length: fixedI }, (_, x) => x) : [];
          const need = -NUMS[fixedI]!;
          const found = cur.found;
          return (
            <>
              <Cells values={NUMS} keys={KEYS} x={AX} y={AY} highlight={hl} dim={dim} />
              <Pointer x={cellX(AX, fixedI)} y={AY - 40} dir="down" label="i (fixed)" tone={skipStep ? 'muted' : 'warning'} length={26} show={s >= 1 && s <= 5} />
              <Pointer x={cellX(AX, cur.l)} y={AY + 66} label="l" tone="accent" length={26} show={active} />
              <Pointer x={cellX(AX, cur.r)} y={AY + 66} label="r" tone="info" length={26} show={active} />
              <Box x={850} y={250} w={240} h={70} tag="pair must sum to" mono labelSize="lg" label={String(need)} tone="warning" fill="soft" show={s >= 1 && s <= 5 && !skipStep} />
              <Label x={850} y={335} size="sm" mono tone={cur.s === 0 ? 'success' : 'muted'} show={active}>{`${NUMS[cur.l]} + ${NUMS[cur.r]} = ${NUMS[cur.l]! + NUMS[cur.r]!}`}</Label>
              <Label x={850} y={370} size="sm" tone={cur.s === 0 ? 'success' : 'muted'} show={active}>{cur.s === 0 ? 'match!' : cur.s < 0 ? 'too small: l →' : 'too big: ← r'}</Label>
              <Label x={60} y={705} anchor="start" size="sm" mono tone="success" weight={620} show={found.length > 0}>{`found: ${found.map((t) => `[${t.join(', ')}]`).join('  ')}`}</Label>
            </>
          );
        }}
      </Sweep>
      <Label x={60} y={AY} anchor="start" size="sm" tone="muted" show={s === 0} delay={0.3}>sorted:</Label>
      <Label x={850} y={290} size="sm" tone="muted" wrap={260} show={skipStep} delay={0.4}>same value as before: it would find the same triplets</Label>
      <Label x={500} y={430} size="sm" tone="danger" show={s === 0} delay={0.5}>every triplet: O(n³) · sort first: O(n log n)</Label>
      <Label x={500} y={430} size="sm" tone="success" weight={620} show={s >= 6}>n fixed values × O(n) scan = O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Fix one, scan the rest',
  steps: [
    { caption: 'Find every **triplet** (group of three) that sums to 0, with no triplet listed twice. Trying every triplet is O(n³). First **sort**, so equal values sit together and the two-pointer search works.', duration: 10500 },
    { caption: '**Fix** the first value, -4. The other two must sum to 4, a pair search on the items to its right. `l` and `r` squeeze inward, but every sum is too small. No triplet starts with -4.', duration: 11500 },
    { caption: 'Fix -1: the pair must sum to 1. -1 + 2 = 1: a **match**. Record `[-1, -1, 2]`, then move both pointers inward.', duration: 9000 },
    { caption: 'Now 0 + 1 = 1: another match, `[-1, 0, 1]`. The pointers then meet, so this fixed value is done.', duration: 8500 },
    {
      caption: 'The next fixed value is -1 **again**. It would find exactly the same triplets, so skip it. Sorting is what puts the repeat right next to the first -1.',
      duration: 10000,
      checkpoint: {
        prompt: 'i moves to index 2, which is -1 again, the same as the previous fixed value. What should happen?',
        options: ['Skip it', 'Scan again and keep the results', 'Stop the whole search'],
        answer: 0,
        explanation: 'The same fixed value would produce the same triplets, which would be duplicates. Skip i whenever nums[i] equals nums[i - 1].',
      },
    },
    { caption: 'Fix 0: the pair must sum to 0. 1 + 2 = 3 is too big, `r` moves left and meets `l`. Nothing new. Only two values remain, so the loop ends.', duration: 9000 },
    { caption: 'Answer: `[-1, -1, 2]` and `[-1, 0, 1]`. Each fixed value runs one O(n) scan, so the total is **O(n²)**, plus the O(n log n) sort. Extra space is O(1) besides the output.', duration: 10000 },
    { caption: 'Interview answer: sort, then fix each nums[i] and two-pointer the rest for the sum -nums[i]. Skip a fixed value equal to the previous one, and skip repeats after a match, so there are no duplicates. O(n²) time.', duration: 11000 },
  ],
  Scene,
});
