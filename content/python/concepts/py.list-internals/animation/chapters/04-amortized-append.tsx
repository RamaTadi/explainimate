'use client';
import { Box, Counter, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/** CPython 3.12 list_resize growth rule (Objects/listobject.c). */
function grow(newsize: number, size: number) {
  let na = (newsize + (newsize >> 3) + 6) & ~3;
  if (newsize - size > na - newsize) na = (newsize + 3) & ~3;
  return na;
}

const N = 200;
const capPoints: [number, number][] = [[0, 0]];
const oursCopies: [number, number][] = [[0, 0]];
const naiveCopies: [number, number][] = [[0, 0]];
let resizes = 0;
{
  let alloc = 0;
  let copies = 0;
  for (let n = 0; n < N; n++) {
    if (n + 1 > alloc) {
      capPoints.push([n, alloc]);
      alloc = grow(n + 1, n);
      capPoints.push([n, alloc]);
      copies += n;
      resizes++;
    }
    oursCopies.push([n + 1, copies]);
    naiveCopies.push([n + 1, (n * (n + 1)) / 2]);
  }
  capPoints.push([N, alloc]);
}

function Scene() {
  const c = useLessonClock();
  const chart1 = c.at(1);
  const chart2 = c.at(3);
  return (
    <>
      <SceneTitle sub="geometric growth spreads the copying out">Why append is amortized O(1)</SceneTitle>

      {/* Two paths through append */}
      <Box x={280} y={330} w={420} h={130} label="spare slot left" sub="store 1 pointer, ob_size += 1" labelSize="sm" tone="success" fill="soft" show={c.during(0, 0)} />
      <Box x={720} y={330} w={420} h={130} label="block is full" sub="realloc — may copy all n pointers" labelSize="sm" tone="danger" fill="soft" show={c.during(0, 0)} delay={0.15} />
      <Label x={500} y={480} size="sm" tone="muted" show={c.during(0, 0)}>
        almost every append takes the left path
      </Label>

      {/* Capacity staircase */}
      <LineChart
        x={110}
        y={160}
        w={760}
        h={220}
        xDomain={[0, N]}
        yDomain={[0, 230]}
        xLabel="len(xs)"
        yLabel="slots allocated vs used (appending from [])"
        show={chart1}
        series={[
          { id: 'len', points: [[0, 0], [N, N]], tone: 'faint', dashed: true, label: 'len' },
          { id: 'cap', points: capPoints, tone: c.during(1, 2) ? 'accent' : 'muted', label: 'allocated' },
        ]}
      />
      <Label x={490} y={448} size="sm" tone="accent" show={c.during(2, 2)}>
        {`${resizes} resizes in 200 appends — the gaps keep widening`}
      </Label>

      {/* Cumulative copying cost */}
      <LineChart
        x={110}
        y={470}
        w={560}
        h={200}
        xDomain={[0, N]}
        yDomain={[0, 20000]}
        xLabel="appends"
        yLabel="total pointers copied (worst case)"
        show={chart2}
        series={[
          { id: 'naive', points: naiveCopies, tone: 'danger', label: '+1 each time' },
          { id: 'ours', points: oursCopies, tone: c.at(4) ? 'accent' : 'muted', label: 'CPython' },
        ]}
      />
      <Counter x={850} y={540} value={c.at(4) ? 8.4 : 0} format={(v) => v.toFixed(1)} label="COPIES PER APPEND" tone="accent" show={c.at(4)} />
      <Label x={850} y={640} size="xs" tone="faint" show={c.at(4)}>
        n = 10⁶ · 86 resizes
      </Label>
      <Label x={850} y={690} size="sm" tone="success" show={c.at(5)}>
        total ≤ ~9n copies
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Why append is amortized O(1)',
  steps: [
    {
      caption: 'Every `append` takes one of two paths. If a spare slot exists, it stores one pointer and bumps `ob_size`. If the block is full, `list_resize` calls `realloc`, which may have to **copy all n pointers** to a bigger block.',
      duration: 9000,
    },
    {
      caption: 'Plot capacity against length while appending 200 items. The capacity is a **staircase** that always stays just above the dashed `len` line — each step is one resize.',
      notes: 'Staircase computed with the 3.12 list_resize formula; it matches sys.getsizeof measurements step for step (checked up to 5,000 appends).',
    },
    {
      caption: 'Look at the gaps: each resize leaves room for about **n/8 + 6** more appends, so the bigger the list, the longer it goes between resizes. Only 15 resizes happen in 200 appends.',
      duration: 8000,
    },
    {
      caption: 'Now count the worst-case copying. If CPython allocated exactly one more slot each time, every append would copy the whole list: 1 + 2 + … + n ≈ n²/2 copies.',
      checkpoint: {
        prompt: 'Suppose list_resize allocated exactly n slots (no headroom), so every append copied the whole array. What is the total cost of n appends?',
        options: ['O(n)', 'O(n log n)', 'O(n²)'],
        answer: 2,
        explanation: 'Copying 1, 2, 3, … n pointers sums to n(n+1)/2 — quadratic.',
      },
    },
    {
      caption: 'With proportional growth the total stays **linear**. Simulating a million appends: 86 resizes and about 8.4 million pointer copies — roughly **8.4 copies per append**, no matter how large n gets.',
      duration: 9500,
      notes: 'Simulation of the exact 3.12 rule (verified to match getsizeof): N = 100 → 4.1 copies/append, 10,000 → 8.3, 1,000,000 → 8.4. This assumes every realloc copies (worst case).',
    },
    {
      caption: 'That is what **amortized O(1)** means: the occasional O(n) resize is paid for by the n/8 cheap appends that follow it. The total over n appends is bounded by about 9n — a geometric series with ratio 1/1.125.',
      duration: 9500,
      notes: 'Bound: the copies at successive resizes shrink by ~1/1.125 going backwards, so the sum ≤ n · 1/(1 − 1/1.125) = 9n. Any constant growth factor > 1 gives amortized O(1); the factor only changes the constant and the memory overhead.',
    },
    {
      caption: 'In practice it is often cheaper still: `realloc` can frequently grow the block **in place**, copying nothing. The 9n bound is the worst case, not the typical one.',
      notes: 'Uncertain / platform-dependent: small blocks (≤ 512 bytes) come from pymalloc, which must copy on growth across size classes; larger ones go to the C library realloc, which may extend in place or (glibc, very large blocks) remap pages. CPython makes no guarantee either way.',
    },
    {
      caption: 'Amortized is not the same as *every time*. A single append on a big list can still pause to copy millions of pointers. If you know the final size, preallocate (`[None] * n`) or build with `list(...)`, which sizes the block once.',
      duration: 9000,
    },
    {
      caption: 'Likewise `xs.extend(ys)` and `xs += ys` resize **once** for the whole batch, then copy the pointers in — fewer resizes than appending items one by one.',
      notes: 'list_extend for a list/tuple argument calls list_resize(self, m + n) once. For a general iterator it uses the length hint to pre-grow, then appends.',
    },
  ],
  Scene,
});
