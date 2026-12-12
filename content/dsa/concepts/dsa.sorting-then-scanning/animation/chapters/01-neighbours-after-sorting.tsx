'use client';
import { Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values                ink
 *   scan pointer i        accent
 *   neighbour pair being compared  info
 *   duplicates found      success
 *   the slow way          danger
 */

const A = [5, 3, 8, 3, 1, 5];
const KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];
const ORDER = A.map((v, i) => ({ v, k: KEYS[i]! })).sort((p, q) => p.v - q.v); // stable
const SORTED = ORDER.map((o) => o.v); // [1, 3, 3, 5, 5, 8]
const SKEYS = ORDER.map((o) => o.k);
const N = A.length;
const CODE = `def find_duplicates(a):
    a = sorted(a)
    dups = []
    for i in range(1, len(a)):
        if a[i] == a[i - 1]:
            if not dups or dups[-1] != a[i]:
                dups.append(a[i])
    return dups`;

const dupsUpTo = (i: number) => {
  const d: number[] = [];
  for (let x = 1; x <= i; x++) if (SORTED[x] === SORTED[x - 1] && d[d.length - 1] !== SORTED[x]) d.push(SORTED[x]!);
  return d;
};

const AX = 60;
const AY = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 1;
  const arrays = s === 4;
  const lines = c.pick<number[]>({ 0: [], 1: [2], 2: [4, 5, 6, 7], 3: [] });

  return (
    <>
      <SceneTitle sub="sorting makes equal values neighbours">Sort first, then scan</SceneTitle>

      <Place show={!arrays}>
        <CodeBlock code={CODE} x={40} y={135} w={760} lineH={32} highlight={lines} focus={lines.length > 0} />
        <Sweep values={s < 2 ? [1] : s === 2 ? [1, N - 1] : [N - 1]} duration={7} delay={0.6} ease="inOut">
          {(v) => {
            const i = Math.max(1, Math.min(N - 1, Math.round(v)));
            const scanning = s === 2;
            const done = s >= 3;
            const dups = s >= 2 ? dupsUpTo(i) : [];
            const hl: Record<number, Tone> = {};
            if (s === 0) {
              hl[0] = 'danger';
              for (let x = 1; x < N; x++) hl[x] = 'muted';
            }
            if (scanning || done) {
              for (let x = 1; x <= i; x++) if (SORTED[x] === SORTED[x - 1]) (hl[x - 1] = 'success'), (hl[x] = 'success');
              if (scanning && SORTED[i] !== SORTED[i - 1]) (hl[i - 1] = 'info'), (hl[i] = 'info');
            }
            return (
              <>
                <Cells values={sorted ? SORTED : A} keys={sorted ? SKEYS : KEYS} x={AX} y={AY} highlight={hl} label={sorted ? 'sorted(a)' : 'a'} />
                <Pointer x={cellX(AX, i)} y={AY + 66} label="i" tone="accent" length={30} show={scanning} />
                <Cells values={dups.length ? dups : [null]} x={640} y={AY} highlight={Object.fromEntries(dups.map((_, x) => [x, 'success' as Tone]))} label="dups" show={s >= 2} />
              </>
            );
          }}
        </Sweep>
        <Label x={60} y={660} anchor="start" size="sm" tone="danger" wrap={880} show={s === 0} delay={0.5}>unsorted: compare every item with every other, 15 pairs for 6 items: O(n²)</Label>
        <Label x={60} y={660} anchor="start" size="sm" tone="info" wrap={880} show={s === 1} delay={1}>sort once, O(n log n): the two 3s and the two 5s now sit side by side</Label>
        <Label x={60} y={660} anchor="start" size="sm" tone="success" wrap={880} show={s === 2} delay={7.5}>5 neighbour comparisons found both duplicates</Label>
        <Label x={60} y={650} anchor="start" size="sm" tone="success" weight={620} show={s >= 3}>sort O(n log n) + scan O(n) = O(n log n)</Label>
        <Label x={60} y={700} anchor="start" size="sm" tone="muted" wrap={880} show={s >= 3} delay={0.6}>hash set: O(n) time, but O(n) extra memory · sorting reorders the data</Label>
      </Place>

      {/* second use: same elements? */}
      <Place show={arrays}>
        <Label x={60} y={180} anchor="start" size="sm" tone="muted">do two arrays hold the same elements?</Label>
        <Cells values={[1, 2, 3]} keys={['p', 'q', 'r']} x={300} y={330} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} label="sorted([3, 1, 2])" />
        <Cells values={[1, 2, 3]} keys={['x', 'y', 'z']} x={300} y={550} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} label="sorted([2, 3, 1])" />
        {[0, 1, 2].map((x) => (
          <Label key={x} x={cellX(300, x)} y={432} size="md" tone="success" weight={700} delay={0.6 + x * 0.4}>=</Label>
        ))}
        <Label x={60} y={680} anchor="start" size="sm" tone="success" weight={620} delay={2}>equal position by position: same elements</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Equal values become neighbours',
  steps: [
    { caption: 'Find the values that appear more than once. Without any order, 5 must be compared with every other item, then 3 with every other, and so on: 15 pairs, **O(n²)**.', duration: 9000 },
    { caption: '**Sort first.** It costs O(n log n), and afterwards equal values sit next to each other. A duplicate of a value can now only be its **neighbour**.', duration: 9000 },
    {
      caption: 'Now scan once: compare each `a[i]` with `a[i - 1]`. The two 3s match, the two 5s match, and `dups` collects `[3, 5]`.',
      duration: 11000,
      checkpoint: {
        prompt: 'The sorted list has 6 items. How many neighbour comparisons does one scan need to find every duplicate?',
        options: ['5', '15', '36'],
        answer: 0,
        explanation: 'Each item from index 1 on is compared with the one before it: n - 1 = 5 comparisons. Sorting is what makes neighbours enough.',
      },
    },
    { caption: 'Total cost: **O(n log n)** for the sort plus O(n) for the scan. A hash set is O(n) on average but stores every value; sorting needs no set, but it changes the order, so sort a copy if the order matters.', duration: 11000 },
    { caption: 'The same trick answers "do two arrays hold the same elements?": sort both and compare them position by position. Equal everywhere means the same elements.', duration: 8500 },
    { caption: 'Interview answer: sorting puts equal or related values next to each other, so one neighbour scan replaces comparing every pair, O(n log n) instead of O(n²). A hash set is O(n) but uses O(n) memory.', duration: 10000 },
  ],
  Scene,
});
