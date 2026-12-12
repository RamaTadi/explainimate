'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input values        ink
 *   reading pointer     accent
 *   counts (and a value travelling to its slot)  info
 *   sorted output       success
 *   the bad case (huge range)  danger
 */

const A = [3, 1, 2, 3, 0, 1, 3];
const K = 4;
const N = A.length;
const CODE = `def counting_sort(a, k):
    counts = [0] * k
    for x in a:
        counts[x] += 1
    out = []
    for v in range(k):
        out.extend([v] * counts[v])
    return out`;

// Counts after the first n items have been tallied.
const tally = (n: number) => {
  const c = Array<number>(K).fill(0);
  for (const x of A.slice(0, n)) c[x]! += 1;
  return c;
};
const COUNTS = tally(N); // [1, 2, 1, 3]
const OUT: number[] = [];
COUNTS.forEach((cnt, v) => {
  for (let r = 0; r < cnt; r++) OUT.push(v);
});

const IX = 60; // input cells
const IY = 540;
const CX = 640; // count slots
const CY = 330;
const OY = 680; // output cells
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bad = s === 6;
  const lines = c.pick<number[]>({ 0: [1], 1: [2], 2: [3, 4], 3: [], 4: [6, 7], 5: [], 7: [] });

  return (
    <>
      <SceneTitle sub="no comparisons: the value is the index">Counting sort</SceneTitle>

      <Place show={!bad}>
        <CodeBlock code={CODE} x={40} y={140} w={590} lineH={34} highlight={lines} focus={lines.length > 0} />
        <Label x={CX} y={190} anchor="start" size="sm" tone="muted" show={s >= 1}>slot v counts the value v</Label>

        {/* pass 1: each value travels to its slot */}
        <Sweep values={s < 2 ? [0] : s === 2 ? [0, N] : [N]} duration={10} delay={0.6} ease="linear">
          {(v) => {
            const n = Math.min(Math.floor(v + 0.0001), N);
            const f = v - n;
            const counts = tally(n);
            const hl: Record<number, Tone> = {};
            for (let x = 0; x < n; x++) hl[x] = 'muted';
            if (s === 2 && n < N) hl[n] = 'accent';
            const slotHl: Record<number, Tone> = {};
            for (let x = 0; x < K; x++) if (s >= 1 && s !== 4) slotHl[x] = 'info';
            const moving = s === 2 && n < N && f > 0.05;
            const x0 = cellX(IX, n);
            const x1 = cellX(CX, A[Math.min(n, N - 1)]!);
            return (
              <>
                <Cells values={A} x={IX} y={IY} highlight={s >= 2 ? hl : {}} label="a  (values 0..3, so k = 4)" />
                <Cells values={counts} x={CX} y={CY} highlight={slotHl} label="counts" show={s >= 1} />
                <Pointer x={cellX(IX, Math.min(n, N - 1))} y={IY - 50} dir="down" label="x" tone="accent" show={s === 2 && n < N} />
                <Box x={lerp(x0, x1, f)} y={lerp(IY, CY, f)} w={56} h={56} label={String(A[Math.min(n, N - 1)])} mono tone="info" fill="soft" show={moving} />
              </>
            );
          }}
        </Sweep>

        {/* pass 2: values flow out of the slots in order */}
        <Sweep values={s < 4 ? [0] : s === 4 ? [0, N] : [N]} duration={9} delay={0.6} ease="linear">
          {(v) => {
            const n = Math.min(Math.floor(v + 0.0001), N);
            const f = v - n;
            const out = OUT.map((x, i) => (i < n ? x : null));
            const outHl: Record<number, Tone> = {};
            for (let i = 0; i < n; i++) outHl[i] = 'success';
            const moving = s === 4 && n < N && f > 0.05;
            const from = OUT[Math.min(n, N - 1)]!;
            const slotHl: Record<number, Tone> = s === 4 && n < N ? { [from]: 'accent' } : {};
            return (
              <>
                <Cells values={COUNTS} x={CX} y={CY} highlight={slotHl} indices={false} show={s === 4} />
                <Cells values={out} x={IX} y={OY} highlight={outHl} label="out" show={s >= 4} />
                <Box x={lerp(cellX(CX, from), cellX(IX, n), f)} y={lerp(CY, OY, f)} w={56} h={56} label={String(from)} mono tone="success" fill="soft" show={moving} />
              </>
            );
          }}
        </Sweep>

        <Label x={CX} y={440} anchor="start" size="sm" tone="info" show={s === 3} delay={0.3}>one 0 · two 1s · one 2 · three 3s</Label>
        <Label x={CX} y={480} anchor="start" size="sm" tone="muted" show={s === 3} delay={0.8}>comparisons so far: 0</Label>
        <Label x={CX} y={440} anchor="start" size="sm" tone="success" weight={620} show={s === 5}>tally n + walk k + write n</Label>
        <Label x={CX} y={480} anchor="start" size="sm" tone="success" weight={620} show={s === 5} delay={0.5}>= O(n + k) time</Label>
        <Label x={CX} y={440} anchor="start" size="sm" tone="success" weight={620} show={s === 7}>O(n + k) time · O(k) space</Label>
      </Place>

      {/* the case where it is a bad idea */}
      <Place show={bad}>
        <Label x={60} y={190} anchor="start" size="sm" tone="muted">sort just two numbers:</Label>
        <Box x={140} y={270} w={140} h={70} label="3" mono />
        <Box x={360} y={270} w={240} h={70} label="1000000" mono />
        <Box x={500} y={450} w={880} h={70} dashed tone="danger" fill="soft" label="counts: 1,000,001 slots, almost all 0" labelSize="sm" delay={0.6} />
        <Label x={60} y={570} anchor="start" size="sm" tone="danger" wrap={880} delay={1.2}>n = 2 but k = 1,000,001: the O(k) part dominates</Label>
        <Label x={60} y={640} anchor="start" size="sm" tone="success" wrap={880} delay={1.8}>use it when k is not much bigger than n: ages, scores, letters</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Tally, then rewrite in order',
  steps: [
    { caption: 'Sorts that **compare** pairs of items cannot beat about n log n steps. But if every value is a small whole number in a known range, here 0 to 3, we can skip comparing and just **count**.', duration: 10000 },
    { caption: 'Make a **count array** of k = 4 zeros. Slot `v` will hold how many times the value `v` appears, so the value itself is the index.', duration: 8000 },
    { caption: 'Pass 1 reads each item once and adds 1 to its slot: 3 goes to slot 3, 1 to slot 1, and so on. Watch each value travel to the slot with its own number.', duration: 12500 },
    { caption: 'After one pass, `counts` is `[1, 2, 1, 3]`: one 0, two 1s, one 2 and three 3s. Not a single pair of items was compared.', duration: 8000 },
    {
      caption: 'Pass 2 walks the slots from 0 up to 3 and writes each value out as many times as it was counted. Small values come out first, so `out` is already **sorted**.',
      duration: 11500,
      checkpoint: {
        prompt: 'counts is [1, 2, 1, 3]. Pass 2 writes each slot v out counts[v] times, from v = 0 up. What is out?',
        options: ['[0, 1, 1, 2, 3, 3, 3]', '[1, 2, 1, 3]', '[3, 3, 3, 2, 1, 1, 0]'],
        answer: 0,
        explanation: 'Slot 0 gives one 0, slot 1 gives two 1s, slot 2 one 2, slot 3 three 3s. Walking the slots in increasing order produces the sorted list.',
      },
    },
    { caption: 'Cost: the tally touches n items, the rewrite walks k slots and writes n items. That is **O(n + k)** time, and O(k) extra space for the counts plus the output.', duration: 9000 },
    { caption: 'The catch is k. Sorting just 3 and 1,000,000 needs a million slots that are almost all zero. Counting sort only wins when the range is **not much bigger than n**: ages, scores, letters.', duration: 10500 },
    { caption: 'Interview answer: counting sort tallies each value into a slot indexed by the value, then writes the values out slot by slot. No comparisons, O(n + k) time and O(k) space, good only for a small range.', duration: 10000 },
  ],
  Scene,
});
