'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import { Words, rowY } from '../words';

const TOP = 200;
const IX = 800;

const CODE: Record<number, string> = {
  0: `S.x          # <member 'x' of 'S' objects>
type(S.x)    # <class 'member_descriptor'>`,
  1: `hasattr(S.x, '__get__'), hasattr(S.x, '__set__')
# (True, True)  → a data descriptor`,
  2: `s.x          # S.x.__get__(s, S) → read offset 16 → 1`,
  3: `s.x = 5      # S.x.__set__(s, 5) → write offset 16`,
  4: `del s.y      # S.y.__delete__(s) → offset 24 = NULL`,
  5: `s.y
# AttributeError: 'S' object has no attribute 'y'`,
  6: `s.z = 3
# no descriptor 'z' in type(s).__mro__, and no __dict__
# → AttributeError`,
  7: `class Bad:
    __slots__ = ('x',)
    x = 0
# ValueError: 'x' in __slots__ conflicts
#   with class variable`,
};

function Scene() {
  const c = useLessonClock();
  const code = c.pick(CODE);
  return (
    <>
      <SceneTitle sub="type() creates one member_descriptor per slot name">Slots are descriptors on the class</SceneTitle>
      <Table
        x={60}
        y={160}
        colW={[170, 330]}
        rowH={50}
        label="vars(S) — the class namespace"
        columns={['name', 'value']}
        rows={[
          ['__slots__', "('x', 'y')"],
          ['__init__', '<function>'],
          ['x', 'member_descriptor @16'],
          ['y', 'member_descriptor @24'],
        ]}
        highlightRows={c.pick<Record<number, 'accent' | 'danger'>>({ 0: { 2: 'accent' }, 1: { 2: 'accent', 3: 'accent' }, 2: { 2: 'accent' }, 4: { 3: 'accent' }, 6: {}, 7: { 2: 'danger' } })}
      />
      <Label x={IX} y={150} size="sm" tone="muted" mono>
        s = S(1, 2)
      </Label>
      <Words
        x={IX}
        top={TOP}
        w={240}
        words={[
          { id: 'rc', row: 0, label: 'ob_refcnt', sub: '+0' },
          { id: 'ty', row: 1, label: 'ob_type → S', sub: '+8' },
          { id: 'x', row: 2, label: c.at(3) ? 'x → 5' : 'x → 1', sub: '+16', tone: c.during(2, 3) ? 'accent' : 'muted', glow: c.during(3, 3) },
          {
            id: 'y',
            row: 3,
            label: c.at(4) ? 'y = NULL' : 'y → 2',
            sub: '+24',
            tone: c.during(5, 5) ? 'danger' : c.during(4, 4) ? 'accent' : 'muted',
            dashed: c.at(4),
            fill: c.at(4) ? 'none' : undefined,
          },
        ]}
      />
      <Arrow from={[560, 335]} to={[680, rowY(TOP, 2)]} tone="accent" show={c.during(2, 3)} trim={[4, 6]} label={c.at(3) ? '__set__' : '__get__'} labelOffset={24} />
      <Arrow from={[560, 385]} to={[680, rowY(TOP, 3)]} tone={c.at(5) ? 'danger' : 'accent'} show={c.during(4, 5)} trim={[4, 6]} label={c.at(5) ? '__get__ → NULL' : '__delete__'} labelOffset={-26} />
      <Label x={IX} y={rowY(TOP, 3) + 62} size="sm" tone="danger" show={c.during(6, 6)}>
        no slot ‘z’ · no __dict__
      </Label>
      <CodeBlock x={60} y={470} w={880} lineH={40} code={code} lineNumbers={false} highlight={c.pick<number[]>({ 0: [], 5: [2], 6: [2, 3], 7: [4, 5] })} highlightTone="danger" />
    </>
  );
}

export default defineChapter({
  title: 'Slots are descriptors on the class',
  steps: [
    {
      caption: 'Look at the **class**, not the instance. `S.x` is not a value — it is `<member \'x\' of \'S\' objects>`, an object of type `member_descriptor`.',
      notes: 'Verified on CPython 3.12.3. vars(S) contains __module__, __slots__, __init__, x, y, __doc__ — and no __dict__ or __weakref__ entries (a regular class has both as getset descriptors).',
    },
    {
      caption: 'When `type()` builds a class with `__slots__`, it creates one descriptor per name and records the byte offset it guards. Each has `__get__`, `__set__` and `__delete__`: a **data descriptor**.',
    },
    {
      caption: 'Reading `s.x`: attribute lookup searches `type(s).__mro__`, finds the data descriptor `x` on `S`, and calls `S.x.__get__(s, S)` — which reads the word at **offset 16**. Result: `1`.',
      notes: 'Data descriptors on the type take precedence over the instance dict in object.__getattribute__; for a slotted class there is no instance dict anyway. Descriptors in depth: see the py.descriptors lesson.',
    },
    { caption: 'Writing `s.x = 5` calls `__set__`, which stores a new pointer at offset 16 (and decrements the old object\'s refcount). No hashing, no dict — a fixed-position store.' },
    { caption: '`del s.y` calls `__delete__`, which puts **NULL** into the slot. The word is still there, it is just empty.' },
    {
      caption: 'Now read `s.y` again. The descriptor finds NULL and raises **AttributeError: \'S\' object has no attribute \'y\'** — the same error as a never-assigned slot.',
      checkpoint: {
        prompt: 'After `del s.y`, what does `s.y` do?',
        options: ['Returns None', 'Returns the class default', 'Raises AttributeError', 'Returns 2 again'],
        answer: 2,
        explanation: 'An empty slot holds NULL; the member descriptor turns NULL into AttributeError. Slots have no implicit default value.',
      },
    },
    { caption: 'And chapter 1\'s mystery: `s.z = 3` finds **no descriptor** named `z` anywhere in the MRO, and there is **no instance `__dict__`** to fall back to — so AttributeError.' },
    {
      caption: 'One consequence: the descriptor *is* the class attribute `x`, so you cannot also write `x = 0` as a class-level default. CPython refuses: **ValueError: \'x\' in `__slots__` conflicts with class variable**. Set defaults in `__init__`.',
      duration: 9000,
      notes: 'Exact message verified on CPython 3.11–3.13. @dataclass(slots=True) works around this by moving defaults into the generated __init__ (chapter 7).',
    },
  ],
  Scene,
});
