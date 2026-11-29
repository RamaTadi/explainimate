'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

interface Row {
  id: string;
  depth: number;
  text: string;
  y: number;
  /** step at which the row appears */
  at: number;
  /** steps during which the row is the focus */
  focus: readonly number[];
}

const ROWS: Row[] = [
  { id: 'call', depth: 0, text: "Meta('Order', (Base,), ns, tag='x')", y: 175, at: 0, focus: [0] },
  { id: 'tcall', depth: 1, text: 'type.__call__(Meta, …)', y: 240, at: 1, focus: [1] },
  { id: 'mnew', depth: 2, text: 'Meta.__new__(mcls, name, bases, ns, **kw)', y: 305, at: 2, focus: [2] },
  { id: 'tnew', depth: 3, text: 'type.__new__(mcls, name, bases, ns, **kw)', y: 370, at: 3, focus: [3] },
  { id: 'alloc', depth: 4, text: '① new type object, dict copied from ns', y: 430, at: 3, focus: [3] },
  { id: 'mro', depth: 4, text: '② __mro__ (C3), __slots__, __class__ cell', y: 485, at: 3, focus: [3] },
  { id: 'setname', depth: 4, text: "③ __set_name__(Order, 'qty')  per attribute", y: 540, at: 4, focus: [4, 5] },
  { id: 'initsub', depth: 4, text: "④ Base.__init_subclass__(tag='x')", y: 595, at: 4, focus: [4, 6] },
  { id: 'minit', depth: 2, text: 'Meta.__init__(cls, name, bases, ns, **kw)', y: 660, at: 4, focus: [7] },
];

const CLASSCELL = `class Bad(type):
    def __new__(mcls, name, bases, ns):
        ns = {k: v for k, v in ns.items()
              if k != '__classcell__'}   # dropped!
        return super().__new__(mcls, name, bases, ns)

class W(metaclass=Bad):
    def f(self):
        return super().f   # needs __class__ cell`;

function Scene() {
  const c = useLessonClock();
  const gotcha = c.at(8);
  return (
    <>
      <SceneTitle sub="calling a metaclass is calling a class · CPython 3.12">Inside type.__new__</SceneTitle>

      {!gotcha &&
        ROWS.map((r) => {
          const x0 = 60 + r.depth * 40;
          const w = 880 - r.depth * 40;
          const on = r.focus.includes(c.step);
          const tone: Tone = on ? 'accent' : r.depth === 4 ? 'muted' : 'ink';
          return (
            <Box key={r.id} x={x0 + w / 2} y={r.y} w={w} h={r.depth === 4 ? 46 : 54} tone={tone} fill={on ? 'soft' : r.depth === 4 ? 'none' : 'surface'} show={c.at(r.at)} glow={on && c.step === 4} dashed={r.depth === 4}>
              <Label x={-w / 2 + 20} y={0} size="xs" mono anchor="start" tone={on ? 'accent' : 'ink'}>
                {r.text}
              </Label>
            </Box>
          );
        })}
      {!gotcha && (
        <>
          <Label x={930} y={305} size="xs" anchor="end" tone="faint" show={c.during(2, 2)}>
            class does not exist yet
          </Label>
          <Label x={930} y={430} size="xs" anchor="end" tone="success" show={c.during(3, 7)}>
            class exists now
          </Label>
          <Label x={930} y={240} size="xs" anchor="end" tone="faint" show={c.during(1, 1)}>
            same path as Order() → __new__, __init__
          </Label>
        </>
      )}

      {gotcha && (
        <>
          <CodeBlock x={40} y={140} w={700} size="xs" lineH={32} code={CLASSCELL} highlight={[3, 4, 9]} highlightTone="danger" focus title="classcell.py" />
          <Label x={500} y={530} size="xs" mono tone="danger" wrap={900}>
            {"RuntimeError: __class__ not set defining 'W' as <class 'W'>. Was __classcell__ propagated to type.__new__?"}
          </Label>
          <Label x={500} y={620} size="sm" tone="muted" wrap={880}>
            Edit ns freely, but always pass all of it (including __classcell__) on to super().__new__.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Inside type.__new__',
  steps: [
    { caption: 'Stage ⑤ of the class statement is one call: `Meta(\'Order\', (Base,), ns, tag=\'x\')`. A metaclass is a class, so calling it means **instantiating** it — and its instance will be the new class.' },
    {
      caption: 'Calling any object runs `type(obj).__call__`. Here `type(Meta)` is `type`, so `type.__call__` runs — the same code that runs for `Order()`: call `__new__`, then, if the result is an instance, call `__init__`.',
      duration: 10000,
      notes: 'Verified: type(Meta).__call__ is type.__call__. If Meta.__new__ returns something that is not an instance of Meta, Meta.__init__ is skipped (a metaclass whose __new__ returns 42 makes the class statement bind 42).',
    },
    { caption: 'First `Meta.__new__(mcls, name, bases, ns, **kw)`. There is no class yet — just a name, a tuple of bases and the filled namespace, all of which it may still change.' },
    {
      caption: 'Its `super().__new__(...)` is **`type.__new__`**, which does the real work in C: allocate the type object, copy `ns` into its dict, compute `__mro__` with C3, turn `__slots__` into descriptors, fill the `__class__` cell for `super()`.',
      duration: 11000,
      notes: 'Objects/typeobject.c (3.12), roughly: type_new_impl allocates and fills the type, PyType_Ready computes the MRO, then type_new_set_names and type_new_init_subclass run the PEP 487 hooks. Exact helper names are from memory of the 3.12 source and may differ slightly. type.__new__ also re-runs the metaclass calculation and, if a more derived metaclass exists, defers to it.',
    },
    {
      caption: 'Then — still inside `type.__new__` — the two **PEP 487 hooks** fire: `__set_name__` for each attribute, then the parent\'s `__init_subclass__`. Only after `type.__new__` returns does `Meta.__init__` run.',
      duration: 10500,
      checkpoint: {
        prompt: 'In what order do these run: `Meta.__init__`, `Field.__set_name__`, `Base.__init_subclass__`?',
        options: ['Meta.__init__ → __set_name__ → __init_subclass__', '__set_name__ → __init_subclass__ → Meta.__init__', '__init_subclass__ → __set_name__ → Meta.__init__'],
        answer: 1,
        explanation: 'type.__new__ calls __set_name__ on every attribute, then the parent\'s __init_subclass__, then returns; type.__call__ calls Meta.__init__ afterwards.',
      },
      notes: 'Verified by tracing on CPython 3.12.3 (see chapter 2 output).',
    },
    {
      caption: '`__set_name__(owner, name)` is called on every namespace value whose type defines it, in definition order, with the new class as owner. So by the time `__init_subclass__` runs, every field already knows its name.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3: a Model.__init_subclass__ that lists F fields of a subclass sees names already set. Descriptors attached after creation do not get __set_name__ (see py.descriptors).',
    },
    {
      caption: '`__init_subclass__` is looked up on `super(cls)` — so it is **the parent\'s** hook, run for each new child (never for the class that defines it). It receives the leftover class keywords: here `tag=\'x\'`.',
      duration: 10000,
      notes: 'It is an implicit classmethod. object.__init_subclass__ accepts no keywords, so an unconsumed keyword fails: "TypeError: Z.__init_subclass__() takes no keyword arguments" (CPython 3.12.3).',
    },
    { caption: 'Finally `Meta.__init__(cls, ...)` runs on the finished class, after every hook. Then the class travels back to the class statement for decorators and binding.' },
    {
      caption: 'A classic metaclass bug: rebuilding `ns` and dropping **`__classcell__`**. `type.__new__` uses it to fill the cell behind zero-argument `super()`; without it the class statement fails with a `RuntimeError`.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3 (error message shown with __main__ prefix removed). Since 3.8 this is a RuntimeError; in 3.6–3.7 it was a DeprecationWarning.',
    },
  ],
  Scene,
});
