'use client';
import { Arrow, Box, Brace, Callout, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `xs = list('abcdefgh')
xs[5]        # 'f'
xs[-1]       # 'h'
'z' in xs    # False
len(xs)      # 8`;

const AX = 110;
const AY = 500;
const N = 8;
const LETTERS = 'abcdefgh';

function Scene() {
  const c = useLessonClock();
  const target = c.pick({ 0: -1, 2: 5, 4: 7, 6: -1 });
  const highlight: Record<number, 'accent' | 'info'> = {};
  if (target >= 0) highlight[target] = 'accent';
  if (c.during(6, 6)) for (let i = 0; i < N; i++) highlight[i] = 'info';
  const objLetter = target >= 0 ? LETTERS[target] : 'f';
  return (
    <>
      <SceneTitle sub="Objects/listobject.c · list_subscript, list_item">Indexing is arithmetic</SceneTitle>
      <CodeBlock x={60} y={140} w={440} code={CODE} focus={c.at(2)} highlight={c.pick({ 0: [1], 2: [2], 4: [3], 6: [4], 7: [5], 8: [] })} />

      {/* Address arithmetic */}
      <Label x={540} y={180} anchor="start" mono size="sm" show={c.at(1)}>
        slot i lives at ob_item + 8·i
      </Label>
      <Label x={540} y={226} anchor="start" mono size="sm" tone="accent" show={c.during(2, 3)}>
        xs[5] → ob_item + 40
      </Label>
      <Label x={540} y={226} anchor="start" mono size="sm" tone="accent" show={c.during(4, 5)}>
        xs[-1] → i = -1 + 8 = 7
      </Label>
      <Label x={540} y={272} anchor="start" mono size="xs" tone="faint" show={c.during(4, 5)}>
        0 ≤ i &lt; ob_size, else IndexError
      </Label>

      {/* The pointer array with byte offsets */}
      {Array.from({ length: N }, (_, i) => (
        <Label key={`off${i}`} x={cellX(AX, i)} y={AY - 56} size="xs" mono tone="faint" show={c.at(1)} delay={i * 0.04}>
          {`+${i * 8}`}
        </Label>
      ))}
      <Label x={AX - 14} y={AY - 56} anchor="end" size="xs" tone="faint" show={c.at(1)}>
        bytes
      </Label>
      <Cells x={AX} y={AY} values={Array(N).fill('•')} highlight={highlight} />
      <Pointer x={cellX(AX, Math.max(target, 0))} y={AY + 74} label={target === 7 ? 'i = 7' : 'i = 5'} show={target >= 0} />

      {/* Second hop: follow the pointer */}
      <Box x={850} y={680} w={170} h={72} label={`'${objLetter}'`} sub="str object" mono labelSize="sm" tone={c.during(3, 3) ? 'accent' : 'ink'} glow={c.during(3, 3)} show={c.during(3, 5)} />
      <Arrow from={[cellX(AX, Math.max(target, 0)) + 20, AY + 36]} to={[850, 644]} bend={-0.15} tone="accent" trim={[4, 8]} show={c.during(3, 5)} draw />

      {/* Membership: linear scan */}
      <Brace x1={AX} x2={AX + N * 78 - 6} y={AY + 70} label="'z' in xs: compare each element — up to n checks" tone="info" show={c.during(6, 6)} />

      {/* len */}
      <Box x={860} y={AY} w={200} h={80} label="ob_size = 8" sub="len(xs) reads this" mono labelSize="sm" tone="accent" fill="soft" show={c.during(7, 7)} />

      <Callout at={[300, 680]} width={420} text="The pointers are contiguous, but the objects they point to are scattered — each access is one extra hop through memory." tone="info" show={c.at(8)} />
    </>
  );
}

export default defineChapter({
  title: 'Indexing is arithmetic',
  steps: [
    { caption: 'Build a list of eight one-letter strings and ask for `xs[5]`. A linked list would have to walk five nodes. What does CPython do?' },
    {
      caption: 'Every slot in the pointer block has the **same width**: 8 bytes. So slot *i* is always exactly `8·i` bytes after `ob_item` — no searching required.',
    },
    {
      caption: '`xs[5]` is one multiply-add and one memory load: read the pointer at `ob_item + 40`. The cost does not depend on how long the list is — **O(1)**.',
      duration: 7500,
      notes: 'Byte offsets assume a 64-bit build (sizeof(PyObject*) == 8). In 3.12 the specializing interpreter usually turns xs[5] into BINARY_SUBSCR_LIST_INT, which reads ob_item[i] directly for a non-negative int index; other cases go through list_subscript.',
    },
    {
      caption: 'That load gives an address. Following it reaches the string object `\'f\'`, which is returned as a new reference. Two hops, constant time.',
      notes: 'list_item (Objects/listobject.c, 3.12) does: if (!valid_index(i, Py_SIZE(a))) raise IndexError; return Py_NewRef(a->ob_item[i]).',
    },
    {
      caption: 'Negative indices cost nothing extra: CPython adds the length first, so `xs[-1]` becomes slot 7 — the same single load.',
      checkpoint: {
        prompt: 'How expensive is xs[-1] on a list of a million elements?',
        options: ['O(1) — it adds len(xs) and indexes directly', 'O(n) — it walks back from the end', 'O(log n)'],
        answer: 0,
        explanation: 'Python-level negative indices are normalised by adding ob_size, then it is ordinary array indexing.',
      },
      notes: 'list_subscript: if (i < 0) i += PyList_GET_SIZE(self); then list_item. valid_index uses a single unsigned comparison: (size_t)i < (size_t)limit.',
    },
    { caption: 'Out-of-range indices are caught by one bounds check against `ob_size`, which raises `IndexError`. Note it is the **length** that matters, not the capacity: spare slots are never readable.' },
    {
      caption: 'Membership is different. `\'z\' in xs` has no address to compute: CPython compares the target with each element in turn using `==`. That is a linear scan — **O(n)**. Use a `set` when you need fast lookups.',
      duration: 8500,
      notes: 'list_contains iterates i = 0..ob_size-1 calling PyObject_RichCompareBool(item, el, Py_EQ), which returns True on identity before calling __eq__. Same for list.index and list.count.',
    },
    { caption: '`len(xs)` does not count anything either. It returns the stored `ob_size` field: **O(1)**.' },
    {
      caption: 'One practical caveat: the pointer array is contiguous and cache-friendly, but the objects themselves are scattered across the heap. Iterating a list of floats chases a pointer per element — one reason NumPy arrays of raw doubles are much faster.',
      duration: 9000,
    },
  ],
  Scene,
});
