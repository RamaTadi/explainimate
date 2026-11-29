'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const POSITIVE = `class Positive:
    def __set_name__(self, owner, name):
        self.private = '_' + name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.private)
    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError(
                f"{self.private[1:]} must be > 0")
        setattr(obj, self.private, value)`;

const ORDER = `class Order:
    qty = Positive()
    price = Positive()
    def __init__(self, qty, price):
        self.qty = qty
        self.price = price

o = Order(3, 9.5)
o.qty = -1      # ?`;

const CACHED = `from functools import cached_property

class R:
    @cached_property
    def area(self):
        print('computing')
        return 42

r = R()
r.area   # computing → 42
r.area   # 42  (no __get__ call)
vars(r)  # {'area': 42}`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'pos' | 'order' | 'late' | 'cached'>({ 0: 'pos', 2: 'order', 8: 'late', 9: 'cached' });
  const posHl = c.pick<number[]>({ 0: [], 1: [2, 3] });
  const orderHl = c.pick<number[]>({ 2: [1, 2, 3], 3: [2, 3], 4: [5, 6, 8], 5: [9], 6: [9], 7: [] });
  return (
    <>
      <SceneTitle sub="PEP 487 · Python 3.6+ · shown on CPython 3.12">__set_name__: reusable fields</SceneTitle>

      {phase === 'pos' && (
        <>
          <CodeBlock x={40} y={140} w={920} size="xs" lineH={30} code={POSITIVE} highlight={posHl} focus={posHl.length > 0} title="positive.py" />
          <Box x={280} y={660} w={420} h={80} label="one descriptor class" sub="reused for any number of fields" labelSize="sm" />
          <Box x={720} y={660} w={420} h={80} label="__set_name__" sub="tells each instance its attribute name" labelSize="sm" tone="accent" fill="soft" show={c.at(1)} glow={c.at(1)} />
        </>
      )}

      {phase === 'order' && (
        <>
          <CodeBlock x={40} y={140} w={520} size="xs" lineH={30} code={ORDER} highlight={orderHl} focus={orderHl.length > 0} title="order.py" />
          <Label x={300} y={515} size="xs" tone="faint" show={c.during(2, 3)}>
            type.__new__ runs after the class body:
          </Label>
          <Label x={300} y={555} size="sm" mono tone="accent" show={c.during(2, 3)}>
            {"__set_name__(Order, 'qty')"}
          </Label>
          <Label x={300} y={595} size="sm" mono tone="accent" show={c.during(2, 3)} delay={0.3}>
            {"__set_name__(Order, 'price')"}
          </Label>

          <Box x={790} y={220} w={320} h={90} tag="Order.__dict__['qty']" label="Positive" sub={c.at(3) ? "private = '_qty'" : undefined} mono labelSize="sm" tone={c.during(3, 3) ? 'accent' : 'ink'} />
          <Box x={790} y={350} w={320} h={90} tag="Order.__dict__['price']" label="Positive" sub={c.at(3) ? "private = '_price'" : undefined} mono labelSize="sm" tone={c.during(3, 3) ? 'accent' : 'ink'} />
          <Box x={790} y={510} w={320} h={110} tag="o.__dict__" show={c.at(4)} tone={c.step === 6 ? 'success' : 'info'}>
            <Label x={-140} y={-20} size="sm" mono anchor="start">
              {"'_qty': 3"}
            </Label>
            <Label x={-140} y={20} size="sm" mono anchor="start">
              {"'_price': 9.5"}
            </Label>
          </Box>
          <Arrow from={[790, 395]} to={[790, 455]} trim={[0, 4]} show={c.during(4, 4)} tone="accent" label="__set__" labelSize="xs" />
          <Label x={300} y={530} size="sm" mono tone="danger" show={c.during(6, 6)}>
            {'ValueError: qty must be > 0'}
          </Label>
          <Label x={300} y={580} size="xs" tone="muted" show={c.during(6, 6)} wrap={500}>
            o.__dict__ is unchanged — the write never happened
          </Label>
          {c.step === 7 && (
            <>
              <Label x={300} y={520} size="xs" mono tone="danger">
                {'setattr(obj, self.name, v)   # same name'}
              </Label>
              <Label x={300} y={552} size="xs" tone="danger">
                → calls __set__ again → RecursionError
              </Label>
              <Label x={300} y={605} size="xs" mono tone="success">
                {"setattr(obj, '_qty', v)      # OK"}
              </Label>
              <Label x={300} y={637} size="xs" mono tone="success">
                {'obj.__dict__[self.name] = v  # OK'}
              </Label>
            </>
          )}
        </>
      )}

      {phase === 'late' && (
        <>
          <CodeBlock x={40} y={160} w={580} size="xs" lineH={32} code={`class E: pass\nE.late = Positive()   # after creation\n# __set_name__ is NOT called\nE.late.__set_name__(E, 'late')  # manual`} highlight={[2, 3]} focus title="late.py" />
          <Label x={500} y={420} size="sm" tone="muted" wrap={860}>
            The hook fires once, from type.__new__, for attributes present in the class body. Attach a descriptor later and you must call it yourself.
          </Label>
        </>
      )}

      {phase === 'cached' && (
        <>
          <CodeBlock x={40} y={140} w={560} size="xs" lineH={30} code={CACHED} highlight={[10, 11, 12]} focus title="cached.py" />
          <Box x={800} y={260} w={300} h={100} label="1st read: rung ③" sub="__get__ computes, writes r.__dict__" labelSize="sm" tone="accent" fill="soft" />
          <Box x={800} y={430} w={300} h={100} label="later: rung ②" sub="plain dict hit — no descriptor call" labelSize="sm" tone="success" fill="soft" />
          <Arrow from={[800, 310]} to={[800, 380]} trim={[0, 4]} />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '__set_name__: reusable fields',
  steps: [
    {
      caption: 'Goal: many validated attributes without writing a property per field. One descriptor class, `Positive`, rejects values ≤ 0 for **any** field it is assigned to.',
      notes: 'This is the pattern from the Python Descriptor HowTo Guide (“Validator” / “Managed attributes”). Code verified on CPython 3.12.3.',
    },
    { caption: 'But each instance of `Positive` needs to know which attribute it manages. Before Python 3.6 you passed the name twice: `qty = Positive(\'qty\')`. **`__set_name__(self, owner, name)`** removes that duplication.' },
    {
      caption: 'When the `class Order:` statement runs, the body executes first. Then `type.__new__` walks the new namespace and calls `__set_name__` on every attribute that has one — `(Order, \'qty\')`, then `(Order, \'price\')`, in definition order.',
      duration: 10000,
      notes: 'Verified: __set_name__ is called after the class body finishes, once per attribute, in namespace (definition) order, with the new class as owner. Introduced by PEP 487 in Python 3.6.',
    },
    { caption: 'Each descriptor remembers a private storage name: `\'_qty\'` and `\'_price\'`. Two objects of the same class, configured by Python itself.' },
    { caption: 'Now `Order(3, 9.5)`. Inside `__init__`, `self.qty = qty` hits write rung ①: `Positive` is a data descriptor, so `__set__` validates 3 and stores it as `o.__dict__[\'_qty\']`.' },
    {
      caption: 'Later code tries `o.qty = -1`.',
      checkpoint: {
        prompt: 'After `o = Order(3, 9.5)`, what does `o.qty = -1` do?',
        options: ['Stores -1 in o.__dict__[\'qty\']', 'Raises ValueError: qty must be > 0', 'Replaces the Positive descriptor on the class'],
        answer: 1,
        explanation: 'Assignment finds the data descriptor on Order first, so Positive.__set__ runs and raises before anything is stored. Instance assignment never replaces a class attribute.',
      },
    },
    { caption: '**ValueError: qty must be > 0.** The data descriptor intercepted the write and refused it; `o.__dict__` still holds `\'_qty\': 3`. Validation that can’t be bypassed by normal assignment.' },
    {
      caption: 'Why the underscore? If `__set__` did `setattr(obj, \'qty\', v)`, that is another assignment to `qty` — which calls `__set__` again, forever. Use a different name, or write `obj.__dict__[name]` directly (safe, because the data descriptor still wins reads).',
      duration: 11000,
      notes: 'Verified: setattr with the same public name raises RecursionError on CPython 3.12.3; writing obj.__dict__[name] with the same name works because rung ① (data descriptor) is consulted before the instance dict on reads.',
    },
    { caption: '`__set_name__` is called **only at class creation**. Assign a descriptor to a class afterwards (`E.late = Positive()`) and nothing calls it — you must call it yourself.' },
    {
      caption: 'The ladder also explains `functools.cached_property`. It is **non-data**: the first read goes to rung ③, computes and stores the value in `r.__dict__`; every later read hits rung ② — a plain dict lookup, no descriptor call at all.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3: cached_property has no __set__, and after the first access vars(r) == {"area": 42}. Since 3.12 cached_property no longer takes a lock (the undocumented lock was removed), so concurrent first reads may compute twice.',
    },
  ],
  Scene,
});
