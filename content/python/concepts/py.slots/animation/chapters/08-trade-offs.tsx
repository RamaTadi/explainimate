'use client';
import { BarChart, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ORDER = `@dataclass(slots=True)
class Order:
    id: int
    qty: int
    price: float

o = Order(1, 2, 9.5)
o.debug_note = 'checked'   # in some old helper`;

const ORDER_ERR = `${ORDER}
# AttributeError: 'Order' object has no
#   attribute 'debug_note'`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'use', 1: 'avoid', 2: 'speed', 3: 'alt', 4: 'order', 6: 'line' });
  return (
    <>
      <SceneTitle sub="a memory tool with sharp edges">Trade-offs and the interview answer</SceneTitle>

      {view === 'use' && (
        <Table
          x={60}
          y={170}
          colW={[480, 400]}
          rowH={66}
          label="reach for __slots__ when…"
          columns={['situation', 'why it pays']}
          rows={[
            ['millions of small objects', 'tens of bytes × N adds up'],
            ['fixed, known fields', 'nothing lost by closing it'],
            ['typos should fail loudly', 'obj.colour = 1 now fails'],
            ['value / record types', 'slots=True is one keyword'],
          ]}
          highlightRows={{ 0: 'success' }}
        />
      )}

      {view === 'avoid' && (
        <Table
          x={60}
          y={170}
          colW={[480, 400]}
          rowH={66}
          label="think twice when…"
          columns={['situation', 'what breaks']}
          rows={[
            ['a handful of instances', 'no measurable win'],
            ['code adds attributes ad hoc', 'AttributeError'],
            ['cached_property, vars(obj)', 'need __dict__'],
            ['multiple slotted bases', 'lay-out conflict'],
            ['unslotted base you don’t own', 'dict comes back anyway'],
          ]}
          highlightRows={{ 1: 'danger' }}
        />
      )}

      {view === 'speed' && (
        <>
          <BarChart
            x={200}
            y={210}
            w={600}
            h={300}
            max={10}
            yLabel="ns per attribute read (timeit, illustrative)"
            format={(v) => `${v.toFixed(1)} ns`}
            bars={[
              { label: 'regular p.x', value: 7.5 },
              { label: 'slotted s.x', value: 7.7, tone: 'accent' },
            ]}
          />
          <Label x={500} y={620} size="sm" tone="muted" wrap={860}>
            Within noise on 3.12: the specializing interpreter makes ordinary attribute reads fast too.
          </Label>
        </>
      )}

      {view === 'alt' && (
        <>
          <BarChart
            x={80}
            y={210}
            w={840}
            h={300}
            max={90}
            yLabel="bytes per 2-field record, excluding values (CPython 3.12.3)"
            format={(v) => `${v} B`}
            bars={[
              { label: 'regular class', value: 80 },
              { label: 'namedtuple', value: 64 },
              { label: 'tuple', value: 56 },
              { label: '__slots__', value: 48, tone: 'accent' },
              { label: 'array column', value: 16, tone: 'success' },
            ]}
          />
          <Label x={500} y={630} size="sm" tone="muted" wrap={880}>
            Columnar storage (array module, NumPy) has no per-object header at all: 2 × 8-byte values.
          </Label>
        </>
      )}

      {view === 'order' && (
        <>
          <CodeBlock x={60} y={140} w={880} lineH={40} code={c.at(5) ? ORDER_ERR : ORDER} highlight={c.at(5) ? [8, 9, 10] : [1, 8]} highlightTone={c.at(5) ? 'danger' : 'accent'} focus />
          <Label x={500} y={640} size="sm" tone="success" wrap={880} show={c.at(5)}>
            Fix the caller (add a real field), or deliberately add ‘__dict__’ and accept the cost.
          </Label>
        </>
      )}

      {view === 'line' && (
        <Callout
          at={[500, 400]}
          width={860}
          size="md"
          tone="accent"
          text="“__slots__ replaces the per-instance __dict__ with fixed fields stored in the object and accessed through descriptors on the class. It saves memory for many small objects and blocks undeclared attributes — but every class in the hierarchy must declare it, and you must opt back in to __weakref__ or __dict__ if you need them.”"
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Trade-offs and the interview answer',
  steps: [
    { caption: 'When are slots worth it? When you create **many small objects** with a fixed set of fields — parsed records, graph nodes, events, coordinates. A side benefit: typos like `obj.colour = …` fail loudly.' },
    { caption: 'When to skip them: a handful of instances (no measurable win), code that adds attributes on the fly, `cached_property` or `vars()`, multiple slotted bases, or an unslotted base class you don\'t control.' },
    {
      caption: 'Not a speed trick. On 3.12 reading a slot and reading a regular attribute measure **about the same**: the specializing interpreter (3.11+) already makes both fast. Use slots for memory and strictness.',
      duration: 8000,
      notes: 'Illustrative: timeit of 2,000,000 reads on CPython 3.12.3 gave ≈15.0 ms (regular) vs ≈15.4 ms (slotted) — within noise. Older pre-3.11 interpreters showed a small advantage for slots; numbers vary by machine.',
    },
    {
      caption: 'Alternatives on the same scale. A slotted 2-field object (**48 B**) is even smaller than a 2-tuple (56 B) or a namedtuple (64 B). For millions of numeric rows, **columnar arrays** beat any per-object design.',
      duration: 9000,
      notes: 'tracemalloc per-instance on CPython 3.12.3: regular class 80, namedtuple 64, tuple 56, slotted 48. The namedtuple is larger than a plain tuple because tuple subclasses are allocated via PyType_GenericAlloc, which reserves one extra item. The array figure is arithmetic (2 × int64), not a measurement.',
    },
    { caption: 'A realistic migration: you add `slots=True` to an `Order` dataclass held five million times in memory. Memory drops — then an old helper elsewhere does `o.debug_note = \'checked\'`…' },
    {
      caption: '…and gets **AttributeError**. That is slots doing their job: an undeclared attribute is now an error. Add a real field, or opt in to `\'__dict__\'` knowing what it costs.',
      checkpoint: {
        prompt: 'After adding `slots=True` to `Order`, what happens at `o.debug_note = \'checked\'`?',
        options: ['It works; dataclasses still have a __dict__', 'AttributeError: no such attribute and no __dict__', 'The note is silently dropped'],
        answer: 1,
        explanation: 'A slots dataclass has exactly its declared fields and no instance dict, so assigning an undeclared name raises AttributeError.',
      },
    },
    {
      caption: 'The interview answer: slots swap the per-instance `__dict__` for **fixed fields inside the object**, read through **descriptors on the class** — less memory, no stray attributes — as long as every class in the hierarchy declares them.',
      duration: 11000,
    },
  ],
  Scene,
});
