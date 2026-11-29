'use client';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `xs = [42, 'hi', 3.14]`;

const FIELDS = [
  { name: 'ob_refcnt', value: '1' },
  { name: 'ob_type', value: '&PyList_Type' },
  { name: 'ob_size', value: '3   (len)' },
  { name: 'ob_item', value: '• pointer' },
  { name: 'allocated', value: '4   (capacity)' },
];
const FIELD_Y = (i: number) => 300 + i * 64;
const ARR_X = 480;
const ARR_Y = 424;
const OBJS = [
  { x: 420, label: '42', sub: 'int · 28 bytes' },
  { x: 610, label: "'hi'", sub: 'str · 43 bytes' },
  { x: 800, label: '3.14', sub: 'float · 24 bytes' },
];

function Scene() {
  const c = useLessonClock();
  const fieldTone = (i: number) => {
    if (c.during(2, 2) && (i === 2 || i === 4)) return 'accent' as const;
    if (c.during(3, 3) && i === 3) return 'accent' as const;
    return 'muted' as const;
  };
  return (
    <>
      <SceneTitle sub="CPython 3.12 · Include/cpython/listobject.h">A list is an array of pointers</SceneTitle>
      <CodeBlock x={60} y={140} w={520} code={CODE} highlight={c.during(0, 0) ? [1] : []} />

      {/* Header struct */}
      <Box x={190} y={428} w={300} h={350} dashed tone="faint" fill="none" tag="PyListObject (the header)" show={c.at(1)} />
      {FIELDS.map((f, i) => (
        <Box
          key={f.name}
          x={190}
          y={FIELD_Y(i)}
          w={260}
          h={54}
          label={f.name}
          sub={f.value}
          mono
          labelSize="sm"
          tone={fieldTone(i)}
          fill={fieldTone(i) === 'accent' ? 'soft' : 'surface'}
          glow={c.during(3, 3) && i === 3}
          show={c.at(1)}
          delay={i * 0.08}
        />
      ))}

      {/* Pointer array */}
      <Cells
        x={ARR_X}
        y={ARR_Y}
        values={['•', '•', '•', null]}
        label="separate block: PyObject*[4]"
        highlight={c.during(3, 3) ? { 0: 'accent', 1: 'accent', 2: 'accent' } : {}}
        show={c.at(3)}
      />
      <Arrow from={[320, FIELD_Y(3)]} to={[ARR_X - 4, ARR_Y + 10]} tone={c.during(3, 3) ? 'accent' : 'ink'} trim={[4, 6]} show={c.at(3)} draw />

      {/* Element objects live elsewhere on the heap */}
      {OBJS.map((o, i) => (
        <Box key={o.label} x={o.x} y={650} w={170} h={74} label={o.label} sub={o.sub} mono labelSize="sm" tone={c.during(4, 4) ? 'accent' : 'ink'} show={c.at(4)} delay={i * 0.1} />
      ))}
      {OBJS.map((o, i) => (
        <Arrow key={`p${i}`} from={[cellX(ARR_X, i), ARR_Y + 40]} to={[o.x, 650 - 40]} trim={[6, 6]} show={c.at(4)} delay={0.2 + i * 0.1} draw />
      ))}
      <Label x={cellX(ARR_X, 3)} y={ARR_Y + 64} size="xs" tone="faint" show={c.at(4)}>
        spare
      </Label>

      {/* The size reveal */}
      <Label x={600} y={168} anchor="start" mono size="sm" tone={c.during(5, 5) ? 'accent' : 'ink'} show={c.during(5, 5)}>
        sys.getsizeof(xs) → 88
      </Label>
      <Label x={600} y={206} anchor="start" mono size="sm" tone="muted" show={c.during(5, 5)}>
        56 + 8 × allocated(4)
      </Label>
      <Label x={600} y={244} anchor="start" mono size="xs" tone="faint" show={c.during(5, 5)}>
        16 GC head + 40 struct
      </Label>
      <Callout at={[790, 240]} target={[800, 612]} width={360} text="Each element is a full object with its own header — the list only stores its address." tone="info" show={c.at(6)} />
    </>
  );
}

export default defineChapter({
  title: 'A list is an array of pointers',
  steps: [
    {
      caption: 'Here is the most ordinary line of Python: a list holding an int, a string and a float. Three different types, three different sizes. So what, physically, is `xs`?',
    },
    {
      caption: 'In CPython `xs` refers to a **`PyListObject`**: a small, fixed-size header. Like every object it starts with a reference count and a pointer to its type.',
      notes: 'Struct from Include/cpython/listobject.h (3.12): PyObject_VAR_HEAD (ob_refcnt, ob_type, ob_size) + PyObject **ob_item + Py_ssize_t allocated. Five 8-byte fields on a 64-bit build = 40 bytes.',
    },
    {
      caption: 'Two fields describe the contents: **`ob_size`** is the length — what `len()` returns — and **`allocated`** is the capacity, how many slots exist. Capacity can be larger than length.',
      notes: 'Invariant documented in listobject.h: 0 <= ob_size <= allocated; len(list) == ob_size. allocated = 4 for this literal was measured: sys.getsizeof([42, "hi", 3.14]) == 88 on CPython 3.12.3. The literal compiles to BUILD_LIST 0 + LIST_EXTEND of a constant tuple; list_extend on an empty list calls list_preallocate_exact, which rounds 3 up to an even 4.',
    },
    {
      caption: 'The elements are not inside the header. **`ob_item`** points to a separate heap block: a C array of `PyObject*` — one 8-byte **pointer** per slot.',
      duration: 8000,
    },
    {
      caption: 'Each pointer refers to an object that lives somewhere else on the heap. The int, the str and the float are independent objects; the list just knows where they are.',
    },
    {
      caption: '**`sys.getsizeof`** measures only the header and the pointer block: 56 bytes plus 8 per *allocated* slot. Here 56 + 8 × 4 = **88** — whatever the elements are.',
      checkpoint: {
        prompt: "Compare sys.getsizeof([0]) with sys.getsizeof(['a' * 10**6]) — a one-element list holding a one-megabyte string.",
        options: ['The string list is about 1 MB bigger', 'They are exactly the same size', 'The string list is 8 bytes bigger'],
        answer: 1,
        explanation: 'Both are 64 bytes on CPython 3.12: header plus one pointer slot. getsizeof counts the list, not the objects it points to.',
      },
      duration: 8500,
      notes: 'Measured on CPython 3.12.3: getsizeof([]) == 56, getsizeof([0]) == getsizeof(["a" * 10**6]) == 64. The 56 = 16-byte GC header (lists are tracked by the cyclic GC) + 40-byte struct. getsizeof does not follow references.',
    },
    {
      caption: 'This design explains a lot: lists can mix types because every slot is the same size, but each element costs a whole object plus a pointer — which is why `array` and NumPy store raw numbers instead.',
      notes: 'Element sizes from sys.getsizeof on 3.12: int 42 → 28, "hi" → 43, 3.14 → 24. Small ints (-5..256) are cached singletons, so many lists share the same int objects.',
    },
  ],
  Scene,
});
