'use client';
import { Brace, Callout, Cells, CodeBlock, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `xs.sort()          # in place, returns None
ys = sorted(xs)    # new list, same algorithm`;

const GUARD = `xs = [3, 1, 2]
xs.sort(key=lambda v: xs.append(0) or v)
# ValueError: list modified during sort`;

const AX = 80;
const AY = 380;
const CELL = 64;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

const STATES: number[][] = [
  [3, 5, 8, 12, 9, 6, 2, 7, 10, 11, 1, 4],
  [3, 5, 8, 12, 2, 6, 9, 7, 10, 11, 1, 4],
  [2, 3, 5, 6, 8, 9, 12, 7, 10, 11, 1, 4],
  [2, 3, 5, 6, 8, 9, 12, 1, 4, 7, 10, 11],
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
];
/** Runs as [start, end] index ranges for each state. */
const RUNS: [number, number][][] = [
  [[0, 3], [4, 6], [7, 9], [10, 11]],
  [[0, 3], [4, 6], [7, 9], [10, 11]],
  [[0, 6], [7, 9], [10, 11]],
  [[0, 6], [7, 11]],
  [[0, 11]],
];

const EMP = {
  original: [['ann', 'eng', 3], ['bob', 'ops', 1], ['cy', 'eng', 1], ['di', 'ops', 3]],
  byLevel: [['bob', 'ops', 1], ['cy', 'eng', 1], ['ann', 'eng', 3], ['di', 'ops', 3]],
  byDept: [['cy', 'eng', 1], ['ann', 'eng', 3], ['bob', 'ops', 1], ['di', 'ops', 3]],
} as const;

function Scene() {
  const c = useLessonClock();
  const si = c.pick({ 0: 0, 2: 1, 4: 2, 5: 3, 6: 4 });
  const values = STATES[si] ?? [];
  const runs = RUNS[si] ?? [];
  const arrayPhase = c.during(0, 6);
  const hl: Record<number, 'accent' | 'info' | 'success'> = {};
  if (c.during(1, 1)) runs.forEach(([a, b], r) => { for (let i = a; i <= b; i++) hl[i] = r % 2 ? 'info' : 'accent'; });
  if (c.during(2, 2)) for (let i = 4; i <= 6; i++) hl[i] = 'accent';
  if (c.during(4, 4)) for (let i = 0; i <= 6; i++) hl[i] = 'accent';
  if (c.during(5, 5)) for (let i = 7; i <= 11; i++) hl[i] = 'accent';
  if (c.during(6, 6)) for (let i = 0; i <= 11; i++) hl[i] = 'success';
  return (
    <>
      <SceneTitle sub="Objects/listobject.c · Objects/listsort.txt · CPython 3.11+">list.sort: stable Timsort</SceneTitle>
      <CodeBlock x={60} y={140} w={720} code={CODE} show={c.during(0, 6)} highlight={c.during(0, 0) ? [1, 2] : []} />

      {/* The array and its runs */}
      <Cells x={AX} y={AY} cell={CELL} gap={GAP} values={values} keys={values} highlight={hl} show={arrayPhase} />
      {runs.map(([a, b], r) => (
        <Brace key={`${si}-${a}-${b}`} x1={cx(a) - CELL / 2} x2={cx(b) + CELL / 2} y={AY + 62} label={si === 4 ? 'one sorted run' : `run ${r + 1}`} tone={c.during(1, 2) ? (r % 2 ? 'info' : 'accent') : 'muted'} show={arrayPhase && c.at(1)} />
      ))}
      <Label x={cx(5)} y={AY - 62} size="sm" tone="accent" show={c.during(2, 2)}>
        strictly descending → reversed in place
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" show={c.during(3, 3)} wrap={820}>
        n &lt; 64: the whole list is one binary insertion sort. Larger: runs shorter than minrun (32–64) are extended with binary insertion sort.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" show={c.during(4, 4)} wrap={820}>
        merge adjacent runs — which pair next is chosen by the powersort policy (3.11+)
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" show={c.during(5, 5)} wrap={820}>
        galloping: after 7 wins in a row from one side, jump ahead with exponential search
      </Label>
      <Label x={500} y={560} size="sm" tone="success" show={c.during(6, 6)}>
        already-sorted input = one run = n − 1 comparisons
      </Label>
      <Label x={500} y={600} size="xs" tone="faint" show={c.during(3, 5)}>
        (12 elements, run sizes and merge order are illustrative)
      </Label>

      {/* Stability */}
      <Table x={40} y={200} columns={['name', 'dept', 'lvl']} colW={[90, 90, 70]} rows={EMP.original} label="original order" show={c.during(7, 8)} />
      <Table x={370} y={200} columns={['name', 'dept', 'lvl']} colW={[90, 90, 70]} rows={EMP.byLevel} rowKeys={EMP.byLevel.map((r) => r[0])} highlightCols={c.during(7, 7) ? { 2: 'info' } : {}} label="1. sort by lvl" show={c.during(7, 8)} />
      <Table x={700} y={200} columns={['name', 'dept', 'lvl']} colW={[90, 90, 70]} rows={EMP.byDept} rowKeys={EMP.byDept.map((r) => r[0])} highlightRows={{ 0: 'accent', 1: 'accent' }} label="2. then by dept" show={c.during(7, 8)} />
      <Callout at={[500, 560]} width={700} text="Within eng, cy (lvl 1) stays ahead of ann (lvl 3): equal keys keep their previous order. Sort by the secondary key first, then the primary." tone="accent" show={c.during(7, 7)} />
      <Callout at={[500, 560]} width={700} text="Or in one pass: key=lambda e: (e.dept, e.lvl). key is called exactly once per element; reverse=True also keeps equal items in order." tone="info" show={c.during(8, 8)} />

      {/* Mutation guard */}
      <CodeBlock x={60} y={200} w={880} code={GUARD} highlight={[3]} highlightTone="danger" show={c.at(9)} />
      <Label x={500} y={420} size="sm" tone="muted" show={c.at(9)} wrap={820}>
        During a sort CPython detaches the pointer array: len(xs) is 0 inside a key function, and any change is detected afterwards.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'list.sort: stable Timsort, powersort merges',
  steps: [
    {
      caption: '`xs.sort()` sorts the pointer array **in place** and returns `None`; `sorted(xs)` copies first. Both run the same algorithm: **Timsort**, written by Tim Peters for CPython in 2002.',
      notes: 'sorted() is implemented as list(iterable) followed by .sort() on the new list (builtin_sorted in Python/bltinmodule.c).',
    },
    {
      caption: 'Timsort starts by scanning for **natural runs** — stretches that are already ascending or descending. Real data is often partly ordered, and Timsort exploits that.',
      notes: 'count_run in Objects/listobject.c (3.12). An ascending run is non-decreasing (a[i] <= a[i+1]); a descending run must be strictly decreasing.',
    },
    {
      caption: 'A descending run is reversed in place. Only **strictly** descending runs qualify, so two equal elements are never swapped — this is the first piece of **stability**.',
      duration: 8000,
    },
    {
      caption: 'Short runs are padded to a minimum length, **minrun**, using **binary insertion sort**, which is fast on small slices. For n < 64 the whole list is simply insertion-sorted.',
      duration: 8000,
      notes: 'merge_compute_minrun returns n itself for n < 64, otherwise a value in [32, 64] chosen so n/minrun is close to (but not more than) a power of 2. This 12-element example would really be a single binary insertion sort; the runs are drawn to show the general algorithm.',
    },
    {
      caption: 'Runs are pushed on a stack and **merged** pairwise. Since CPython **3.11**, the choice of which adjacent runs to merge next follows the **powersort** policy of Munro and Wild, replacing Timsort\'s original stack invariants.',
      duration: 10000,
      notes: 'bpo-34561, Tim Peters, released in 3.11 (powersort code is absent from 3.10\'s listobject.c and present in 3.11\'s). Objects/listsort.txt: "The code now uses the \'powersort\' merge strategy from: Nearly-Optimal Mergesorts... J. Ian Munro and Sebastian Wild". Only the merge ORDER changed — run detection, galloping and stability are unchanged. The merge order drawn here is illustrative, not computed by powerloop().',
    },
    {
      caption: 'Merging uses **galloping**: if one run keeps winning (7 times in a row, `MIN_GALLOP`), it switches to an exponential search and copies whole chunks at once — huge wins on clustered data.',
      duration: 8500,
      notes: 'MIN_GALLOP = 7 in listobject.c; the threshold then adapts per sort (ms->min_gallop). Merges need temporary space for the smaller run: up to n/2 pointers.',
    },
    {
      caption: 'The final merge leaves one sorted run. Cost: **O(n log n)** worst case, but **O(n)** when the input is already sorted — just n − 1 comparisons to discover one big run.',
      notes: 'Measured on 3.12.3 with a comparison-counting __lt__: sorting 1,000 already-sorted items made 999 comparisons; 1,000 random floats made ~8,600.',
    },
    {
      caption: 'Now stability pays off. Sort employees by level, then sort that result by department. Inside `eng`, who comes first?',
      duration: 8500,
      checkpoint: {
        prompt: 'After sorting by lvl and then by dept, which eng employee is listed first: ann (lvl 3) or cy (lvl 1)?',
        options: ['ann — she came first originally', 'cy — the earlier lvl order is preserved', 'Unspecified — it can change between runs'],
        answer: 1,
        explanation: 'list.sort is guaranteed stable: items with equal dept keep the order they had after the lvl sort, so cy (1) precedes ann (3).',
      },
      notes: 'Verified on CPython 3.12.3 with the exact rows shown. Stability is a documented guarantee of list.sort and sorted().',
    },
    {
      caption: 'That is the classic multi-key idiom: sort by the secondary key, then the primary. A tuple key does it in one pass. `key` is evaluated **once per element**, and `reverse=True` keeps equal items in original order too.',
      duration: 9500,
    },
    {
      caption: 'One last internal detail: while sorting, CPython temporarily empties the list so a misbehaving `key` or `__lt__` cannot corrupt it. Mutating the list mid-sort raises `ValueError: list modified during sort`.',
      duration: 9000,
      notes: 'listobject.h: "list.sort() temporarily sets allocated to -1 to detect mutations." Verified on 3.12.3: inside a key function len(xs) == 0, and appending raises ValueError("list modified during sort").',
    },
  ],
  Scene,
});
