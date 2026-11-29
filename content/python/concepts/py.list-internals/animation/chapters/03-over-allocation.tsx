'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const CODE = `import sys
xs = []
for i in range(9):
    xs.append(i)
    print(len(xs), sys.getsizeof(xs))`;

/** Measured on CPython 3.12.3 (64-bit): bytes = 56 + 8 × allocated. */
const ROWS: (readonly [number, number, number])[] = [
  [0, 56, 0],
  [1, 88, 4],
  [4, 88, 4],
  [5, 120, 8],
  [9, 184, 16],
];
const SEQ = [0, 4, 8, 16, 24, 32, 40, 52, 64, 76];

const CX = 84;
const CY = 570;

function Scene() {
  const c = useLessonClock();
  const state = c.pick({ 0: { len: 0, cap: 0, rows: 1 }, 1: { len: 1, cap: 4, rows: 2 }, 2: { len: 4, cap: 4, rows: 3 }, 3: { len: 5, cap: 8, rows: 4 }, 5: { len: 9, cap: 16, rows: 5 } });
  const slots = Array.from({ length: state.cap }, (_, i) => (i < state.len ? i : null));
  const spare = Array.from({ length: state.cap }, (_, i) => i).filter((i) => i >= state.len);
  const fresh: Record<number, 'accent'> = {};
  if (c.during(1, 1)) fresh[0] = 'accent';
  if (c.during(2, 2)) [1, 2, 3].forEach((i) => (fresh[i] = 'accent'));
  if (c.during(3, 4)) fresh[4] = 'accent';
  if (c.during(5, 5)) fresh[8] = 'accent';
  const showSlots = c.during(0, 5);
  return (
    <>
      <SceneTitle sub="Objects/listobject.c · list_resize">Room to grow: over-allocation</SceneTitle>
      <CodeBlock x={60} y={140} w={520} size="xs" lineH={38} code={CODE} highlight={c.during(1, 5) ? [4] : c.during(0, 0) ? [2] : []} />

      <Table
        x={620}
        y={150}
        columns={['len', 'bytes', 'slots']}
        colW={[100, 120, 120]}
        rows={ROWS.slice(0, state.rows)}
        rowKeys={ROWS.slice(0, state.rows).map((r) => r[0])}
        highlightRows={c.during(3, 4) ? { 3: 'accent' } : c.during(5, 5) ? { 4: 'accent' } : c.during(1, 1) ? { 1: 'accent' } : {}}
        label="printed by the loop (3.12, 64-bit)"
      />

      {/* Capacity view */}
      <Label x={CX} y={CY - 70} anchor="start" size="sm" mono tone="muted" show={showSlots}>
        {state.cap === 0 ? 'ob_item = NULL · allocated = 0' : `len = ${state.len} · allocated = ${state.cap}`}
      </Label>
      <Cells x={CX} y={CY} cell={48} gap={4} values={slots} dim={spare} highlight={fresh} show={showSlots && state.cap > 0} stagger={0.02} />

      {/* The formula */}
      <Label x={CX} y={670} anchor="start" mono size="sm" show={c.during(4, 5)}>
        new_allocated = (n + (n &gt;&gt; 3) + 6) &amp; ~3
      </Label>
      <Label x={CX} y={712} anchor="start" mono size="sm" tone="accent" show={c.during(4, 4)}>
        n = 5:  (5 + 0 + 6) &amp; ~3 = 11 &amp; ~3 = 8
      </Label>
      <Label x={CX} y={712} anchor="start" mono size="sm" tone="accent" show={c.during(5, 5)}>
        n = 9:  (9 + 1 + 6) &amp; ~3 = 16
      </Label>

      {/* The growth sequence */}
      <Label x={110} y={CY - 70} anchor="start" size="sm" tone="muted" show={c.during(6, 7)}>
        capacity after each resize, appending one at a time from []
      </Label>
      <Cells x={110} y={CY} values={SEQ} indices={false} highlight={c.during(7, 7) ? { 7: 'accent', 8: 'accent', 9: 'accent' } : {}} show={c.during(6, 7)} stagger={0.05} />
      <Label x={110} y={680} anchor="start" size="sm" tone="muted" show={c.during(7, 7)}>
        large n: about n + n/8 — roughly 12.5% headroom
      </Label>

      {/* Shrinking and exact sizing */}
      <Label x={84} y={520} anchor="start" mono size="sm" show={c.during(8, 8)}>
        xs = list(range(100))      # 100 slots, exact
      </Label>
      <Label x={84} y={566} anchor="start" mono size="sm" show={c.during(8, 8)}>
        pop() down to 49 → shrink: &lt; half of 100
      </Label>
      <Label x={84} y={612} anchor="start" mono size="sm" tone="accent" show={c.during(8, 8)}>
        realloc to (49 + 6 + 6) &amp; ~3 = 60 slots
      </Label>
      <Label x={84} y={520} anchor="start" mono size="sm" show={c.at(9)}>
        list(range(10))           → 136 B (10 slots)
      </Label>
      <Label x={84} y={566} anchor="start" mono size="sm" show={c.at(9)}>
        [0] * 10                  → 136 B (10 slots)
      </Label>
      <Label x={84} y={612} anchor="start" mono size="sm" tone="accent" show={c.at(9)}>
        [i for i in range(10)]    → 184 B (16 slots)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Room to grow: over-allocation',
  steps: [
    {
      caption: 'Start empty and append nine ints, printing the size each time. An empty list has **no pointer block at all**: `ob_item` is NULL, `allocated` is 0, and `getsizeof` reports the bare 56-byte header.',
      duration: 8500,
    },
    {
      caption: 'The first `append` calls `list_resize` with n = 1. Instead of allocating exactly one slot it allocates **four**. The size jumps to 88 bytes: 56 + 4 × 8.',
    },
    { caption: 'The next three appends just drop pointers into the spare slots and bump `ob_size`. No allocation, no copying — the size stays at **88**.' },
    {
      caption: 'The fifth append finds the block full, so it must resize. The new capacity is **8**, and `getsizeof` reports 120 bytes.',
      checkpoint: {
        prompt: 'The list has 4 elements in 4 slots. You append a fifth. How many slots does CPython allocate?',
        options: ['5 — exactly what is needed', '8', '16 — it doubles'],
        answer: 1,
        explanation: 'list_resize over-allocates: (5 + 5//8 + 6) rounded down to a multiple of 4 = 8.',
      },
    },
    {
      caption: 'The rule lives in `list_resize`: take the new size n, add **n/8** (a shift) plus 6, then round down to a multiple of 4. For n = 5 that is 11, rounded to **8**.',
      duration: 8500,
      notes: 'Objects/listobject.c (3.12): new_allocated = ((size_t)newsize + (newsize >> 3) + 6) & ~(size_t)3; and if (newsize - Py_SIZE(self) > (Py_ssize_t)(new_allocated - newsize)) new_allocated = ((size_t)newsize + 3) & ~(size_t)3; — the second rule stops big extend() calls from over-allocating. This formula dates from CPython 3.9 (bpo-38373); older versions used a different one.',
    },
    { caption: 'Keep going. The ninth append triggers the next resize: (9 + 1 + 6) rounded down is **16** slots, 184 bytes. Seven spare slots are ready for the next appends.' },
    {
      caption: 'Appending one at a time from `[]`, the capacities are **0, 4, 8, 16, 24, 32, 40, 52, 64, 76, …** — exactly the sequence quoted in the comment above `list_resize`, and exactly what `sys.getsizeof` shows.',
      duration: 9000,
      notes: 'Verified on CPython 3.11, 3.12 and 3.13 with sys.getsizeof in an append loop. The sequence depends on the starting point: [0] (1 exact slot) followed by append jumps to 8 slots, not 4.',
    },
    {
      caption: 'For large lists the extra is about **n/8**: a list of a million pointers gets roughly 125,000 spare slots. That is a mild growth factor (≈1.125×), chosen to waste little memory while still keeping appends cheap.',
      duration: 9000,
      notes: 'Other runtimes pick different factors (Java ArrayList grows ~1.5×; many C++ std::vector implementations 1.5× or 2×) — implementation choices, not language guarantees. The comment in listobject.c calls CPython\'s over-allocation "mild, but enough to give linear-time amortized behavior".',
    },
    {
      caption: 'Lists also **shrink**. `list_resize` reallocates when the new length drops below **half** the capacity. Pop a 100-slot list down to 49 and it is resized to 60 slots — the same formula applied to the new length.',
      duration: 9000,
      notes: 'list_resize skips realloc only if allocated >= newsize && newsize >= (allocated >> 1). Measured: list(range(100)) popped down to 40 elements reports 56 + 8 × 60 bytes.',
    },
    {
      caption: 'And when the final size is known up front, CPython sizes the block **exactly** (rounded up to an even count): `list(range(10))` and `[0] * 10` get 10 slots, while a comprehension builds by appending and ends with 16.',
      duration: 8500,
      notes: 'Measured on CPython 3.12.3: getsizeof(list(range(10))) == 136, getsizeof([0]*10) == 136, getsizeof([i for i in range(10)]) == 184. list() preallocates from the iterable\'s length hint via list_preallocate_exact, which rounds the size up to an even number (pymalloc has 16-byte granularity on 64-bit), so list(range(7)) gets 8 slots.',
    },
  ],
  Scene,
});
