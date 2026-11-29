'use client';
import { Callout, Dim, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ROWS = [
  ['xs[i]   xs[i] = v', 'O(1)', 'pointer arithmetic'],
  ['len(xs)', 'O(1)', 'reads ob_size'],
  ['append(x)   pop()', 'O(1) amortized', 'spare slots, ~n/8 growth'],
  ['insert(0, x)   pop(0)', 'O(n)', 'shifts every pointer'],
  ['x in xs   index   remove', 'O(n)', 'linear scan with =='],
  ['xs[a:b]   xs.copy()', 'O(k)', 'copies k pointers (shallow)'],
  ['sort()', 'O(n log n)', 'stable Timsort; O(n) if sorted'],
] as const;

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<Record<number, 'success' | 'danger'>>({ 0: {}, 1: { 0: 'success', 1: 'success', 2: 'success' }, 2: { 3: 'danger', 4: 'danger' }, 3: {} });
  return (
    <>
      <SceneTitle sub="CPython 3.12 list — what to say and why">The cost sheet</SceneTitle>
      <Dim when={c.at(4)} to={0.18}>
        <Table x={70} y={170} columns={['operation', 'cost', 'because']} colW={[330, 200, 330]} rows={ROWS} highlightRows={hl} label="list operations, n = len(xs)" />
        <Label x={70} y={610} anchor="start" mono size="sm" show={c.at(3)} tone="accent">
          getsizeof(xs) = 56 + 8 × allocated   (elements not included)
        </Label>
      </Dim>
      <Callout at={[500, 330]} width={760} text="Need to push at the back and pop at the front millions of times? That is a queue: collections.deque — O(1) at both ends." tone="success" show={c.during(4, 4)} />
      <Callout
        at={[500, 420]}
        width={820}
        size="md"
        text="“A Python list is a dynamic array of pointers to objects: O(1) indexing, amortized O(1) append because CPython over-allocates about 12.5%, but O(n) insert or pop at the front — that's what deque is for. It holds references, so [[0]*3]*3 aliases one row, and sort is a stable Timsort.”"
        tone="accent"
        show={c.during(5, 5)}
      />
      <Callout at={[500, 420]} width={780} text="Follow-up — why not a linked list? A pointer array gives O(1) indexing, one allocation instead of one per node, and contiguous memory the CPU cache likes. Linked lists only win at O(1) insertion in the middle given a node — rare in Python code." tone="info" show={c.at(6)} />
    </>
  );
}

export default defineChapter({
  title: 'The cost sheet and the interview answer',
  steps: [
    { caption: 'Everything in this lesson fits on one sheet. Each cost follows directly from the layout: a header plus a contiguous block of pointers with spare room at the **end**.' },
    { caption: 'The cheap operations all touch a fixed number of slots: indexing, `len`, and pushing or popping at the **end** (amortized, thanks to over-allocation).' },
    {
      caption: 'The expensive ones touch every slot: anything at the **front** shifts all pointers, and searching (`in`, `index`, `remove`) compares element by element.',
      notes: 'remove(x) is O(n) twice over in the worst case: a scan to find x, then a memmove to close the gap — still O(n) overall.',
    },
    { caption: 'Memory: `sys.getsizeof` is the header plus 8 bytes per **allocated** slot — never the elements. Up to ~12.5% of slots (plus a few) may be spare after growth.' },
    {
      caption: 'Apply it. The workload is “append at the back, pop at the front, millions of times”: that is a queue, and the answer is **`collections.deque`**.',
      checkpoint: {
        prompt: 'A job scheduler appends tasks at the back and takes them from the front, millions of times. Which structure and why?',
        options: ['list with pop(0) — lists are fast', 'collections.deque — O(1) at both ends', 'a sorted list with bisect'],
        answer: 1,
        explanation: 'pop(0) on a list shifts the whole array each time; deque.popleft is O(1).',
      },
    },
    { caption: 'The interview answer, in one breath: a **dynamic array of pointers**, amortized O(1) append via over-allocation, O(n) at the front, references not values, stable Timsort.', duration: 12000 },
    {
      caption: 'A common follow-up: why not a linked list? Because the pointer array gives O(1) indexing, one allocation instead of one per element, and cache-friendly contiguous memory. That trade-off is the whole design.',
      duration: 9500,
    },
  ],
  Scene,
});
