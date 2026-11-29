'use client';
import { Arrow, Box, Brace, Callout, Cells, CodeBlock, Counter, Label, SceneTitle, cellX, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const CX = 149;
const VALUES = ['-5', '-4', '…', '0', '1', '2', '…', '255', '256'];

const code = (last: string) => `x = 200
y = x + 56                  # runtime math
print(y is int('256'))      # True
print(int('-5') is int('-5'))   # True
print(int('-6') is int('-6'))   # ${last}`;

function Scene() {
  const c = useLessonClock();
  const showCode = c.during(1, 4);
  const hl: Record<number, 'accent' | 'danger' | 'success'> = c.pick<Record<number, 'accent' | 'danger' | 'success'>>({
    0: {},
    1: { 8: 'accent' },
    3: { 0: 'accent' },
    5: {},
    6: { 4: 'accent' },
    8: {},
  });
  return (
    <>
      <SceneTitle sub="CPython 3.12 — preallocated before your code runs">The small-int cache: −5 to 256</SceneTitle>
      <Cells x={CX} y={230} values={VALUES} highlight={hl} label="small_ints — 262 static int objects" stagger={0.04} />
      <Brace x1={CX} x2={CX + 9 * 78 - 6} y={290} label="−5 … 256  =  262 objects" show={c.during(0, 0) || c.during(5, 5)} />
      <CodeBlock
        x={60}
        y={340}
        w={640}
        lineH={42}
        code={code(c.at(4) ? 'False' : '?')}
        show={showCode}
        reveal={c.pick({ 1: 3, 3: 5 })}
        highlight={c.pick({ 1: [2, 3], 2: [2], 3: [5], 4: [5] })}
        highlightTone={c.at(4) ? 'danger' : 'accent'}
        focus
      />
      <Arrow from={[700, codeLineY(340, 3)]} to={[cellX(CX, 8), 268]} bend={0.25} tone="accent" trim={[8, 6]} show={c.during(1, 2)} />
      <Callout
        show={c.during(2, 2)}
        at={[800, 620]}
        target={[600, codeLineY(340, 2)]}
        width={360}
        text="Inside CPython, creating an int checks the range first: −5 ≤ v ≤ 256 → return the cached object, no allocation."
      />
      <Arrow from={[640, codeLineY(340, 5)]} to={[cellX(CX, 0), 268]} bend={-0.15} tone="accent" trim={[8, 6]} show={c.during(3, 3)} label="−6 ∉ cache" />
      <Box x={850} y={430} w={190} h={72} label="-6" sub="new int object" mono tone="danger" fill="soft" dashed show={c.during(4, 4)} />
      <Box x={850} y={530} w={190} h={72} label="-6" sub="another new int" mono tone="danger" fill="soft" dashed show={c.during(4, 4)} delay={0.15} />
      <Label x={500} y={400} size="sm" tone="muted" wrap={760} show={c.during(5, 5)}>
        Loop counters, indices, lengths, byte values, small offsets — the most common ints in real programs.
      </Label>
      <Label x={500} y={480} size="sm" tone="faint" mono show={c.during(5, 5)}>
        _PY_NSMALLNEGINTS = 5   ·   _PY_NSMALLPOSINTS = 257
      </Label>
      <Counter x={500} y={430} value={c.at(6) ? 4294967295 : 0} label="sys.getrefcount(1)" tone="accent" show={c.during(6, 7)} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={720} show={c.during(6, 6)}>
        Immortal (PEP 683): the refcount is pinned and never changes.
      </Label>
      <Box x={190} y={590} w={270} h={86} label="no refcount writes" sub="INCREF/DECREF skip it" tone="success" fill="soft" show={c.during(7, 7)} />
      <Box x={500} y={590} w={270} h={86} label="no copy-on-write" sub="forked workers share pages" tone="success" fill="soft" show={c.during(7, 7)} delay={0.12} />
      <Box x={810} y={590} w={270} h={86} label="no contention" sub="groundwork for free-threading" tone="success" fill="soft" show={c.during(7, 7)} delay={0.24} />
      <Label x={500} y={440} size="md" weight={600} show={c.at(8)} wrap={800}>
        The cache changes memory and speed — never values.
      </Label>
      <Label x={500} y={520} size="sm" tone="muted" show={c.at(8)} wrap={800}>
        Only “is” and id() can tell a cached int from a fresh one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The small-int cache: −5 to 256',
  steps: [
    {
      caption: 'When the interpreter starts — before your first line runs — CPython creates int objects for every value from **−5 to 256**: 262 objects in a static array.',
      notes: 'CPython 3.12: `_PY_NSMALLNEGINTS = 5`, `_PY_NSMALLPOSINTS = 257` (Include/internal/pycore_global_objects.h). Since 3.12 the array is statically allocated in the runtime state rather than created on the heap at startup; the effect for users is the same.',
    },
    {
      caption: '`y = x + 56` computes 256 at **runtime**. CPython does not allocate a new int: it hands back the cached 256. So `y is int(\'256\')` is `True` — both are the cached object.',
    },
    {
      caption: 'It does not matter how the int is produced — a literal, `int()` parsing, arithmetic, `len()`, `range` iteration. Every path that creates an int in range returns the cached object.',
      notes: 'In C this is `get_small_int()` / the `IS_SMALL_INT` check used by `PyLong_FromLong` and friends and by the arithmetic fast paths (Objects/longobject.c, CPython 3.12).',
    },
    {
      caption: 'The lower edge: `-5` is cached, so `int(\'-5\') is int(\'-5\')` is `True`. One step further out…',
      checkpoint: {
        prompt: 'What does `int(\'-6\') is int(\'-6\')` print in CPython 3.12?',
        options: ['True — negative numbers are all cached', 'False', 'True, but only in a script'],
        answer: 1,
        explanation: '−6 is outside the cache. Each `int(\'-6\')` call allocates a fresh object at runtime, and no compiler trick applies because neither value is a constant.',
      },
    },
    {
      caption: '`False`. Outside −5..256 every runtime int is a **new allocation**: two calls, two objects, equal values.',
      duration: 7000,
      notes: 'Verified with python3.12: `int(\'-6\') is int(\'-6\')` → False; `int(\'-5\') is int(\'-5\')` → True.',
    },
    {
      caption: 'Why this range? It is a heuristic: loop counters, indices, lengths, small offsets and byte values dominate real programs, so sharing them saves millions of tiny allocations. The bounds are compile-time constants in CPython’s source.',
      notes: 'The range has been −5..256 for a long time (since Python 2.5-era CPython). It is not part of the language spec and may change.',
    },
    {
      caption: 'In 3.12 these objects are **immortal** (PEP 683). Their reference count is pinned to a sentinel — `sys.getrefcount(1)` shows **4294967295** on a 64-bit build — and is never incremented or decremented.',
      duration: 8000,
      notes: 'Observed on CPython 3.12.3, 64-bit Linux. The exact sentinel differs across versions and builds (e.g. 3.13/3.14 and the free-threaded build show other values). `None`, `True`, `False` and interned strings are immortal in 3.12 too.',
    },
    {
      caption: 'Why bother? Every `Py_INCREF` used to **write** to the shared object’s header. Immortality skips those writes: no cache-line ping-pong, no copy-on-write pages dirtied in forked workers, and a key building block for free-threading.',
      notes: 'PEP 683 – Immortal Objects, Using a Fixed Refcount (accepted for 3.12).',
    },
    { caption: 'None of this changes **values**: `==` behaves identically with or without the cache. Only `is` and `id()` can observe it — which is exactly why you should never depend on it.' },
  ],
  Scene,
});
