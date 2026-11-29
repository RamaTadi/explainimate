'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import { Words } from '../words';

const RX = 780;

const BASIC = `import sys
from dataclasses import dataclass

@dataclass(slots=True)  # 3.10+
class Point:
    x: int
    y: int = 0

Point.__slots__        # ('x', 'y')
p = Point(1)           # Point(x=1, y=0)
hasattr(p, '__dict__') # False
sys.getsizeof(p)       # 48`;

const SUPER = (state: 'ask' | 'err' | 'fix') => `class Base:
    def hello(self):
        return 'base'

@dataclass(slots=True)
class Point(Base):
    x: int
    def hello(self):
        return ${state === 'fix' ? 'super(Point, self).hello()' : 'super().hello()'}

Point(1).hello()${state === 'err' ? `
# 3.12: TypeError: super(type, obj):
#   obj must be an instance or
#   subtype of type` : state === 'fix' ? '          # works' : ''}`;

const WEAK = `@dataclass(slots=True, weakref_slot=True)
class Node:      # 3.11+
    value: int

Node.__slots__
# ('value', '__weakref__')

@dataclass(slots=True, frozen=True)
class Key:       # composes fine
    a: int`;

const INHERIT = `@dataclass
class Base:   # no slots=True
    a: int

@dataclass(slots=True)
class Child(Base):
    b: int

c = Child(1, 2)
c.zz = 3      # works: Base has __dict__`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'basic', 4: 'super', 7: 'weak', 8: 'inherit' });
  const superState = c.pick<'ask' | 'err' | 'fix'>({ 4: 'ask', 5: 'err', 6: 'fix' });
  return (
    <>
      <SceneTitle sub="the decorator writes __slots__ for you (3.10+)">@dataclass(slots=True)</SceneTitle>

      {view === 'basic' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={560}
            size="xs"
            lineH={36}
            code={BASIC}
            highlight={c.pick<number[]>({ 0: [4, 5, 6, 7], 1: [9], 2: [11, 12], 3: [4] })}
            focus
          />
          {!c.at(3) && (
            <>
              <Box x={RX} y={210} w={300} h={80} label="fields" sub="x: int · y: int = 0" mono labelSize="sm" />
              <Arrow from={[RX - 70, 250]} to={[RX - 80, 330]} show={c.at(1)} trim={[2, 6]} />
              <Arrow from={[RX + 70, 250]} to={[RX + 60, 430]} show={c.at(1)} trim={[2, 6]} />
              <Box x={RX - 80} y={360} w={200} h={60} label="__slots__" sub="('x', 'y')" mono labelSize="sm" tone="accent" fill="soft" show={c.at(1)} />
              <Box x={RX + 40} y={470} w={300} h={70} label="__init__" sub="(self, x, y=0)  ← default" mono labelSize="sm" show={c.at(1)} />
              <Label x={RX} y={570} size="sm" tone="muted" wrap={340} show={c.during(1, 1)}>
                The default lives in __init__, not as a class attribute — so no conflict with the slot.
              </Label>
              <Label x={RX} y={575} size="sm" tone="success" show={c.at(2)} wrap={340}>
                No __dict__ · getsizeof 48 · same layout as a hand-written slotted class
              </Label>
            </>
          )}
          {c.at(3) && (
            <>
              <Box x={RX} y={230} w={360} h={90} label="class Point" sub="built by the class statement" labelSize="sm" mono dashed tone="faint" />
              <Arrow from={[RX, 275]} to={[RX, 395]} tone="accent" trim={[2, 6]} />
              <Box x={RX} y={440} w={360} h={90} label="NEW class Point" sub="created with __slots__" labelSize="sm" mono tone="accent" fill="soft" glow />
              <Label x={RX} y={610} size="sm" tone="muted" wrap={340}>
                dataclass(slots=True) builds a new class; the name Point is rebound to it and the original is discarded.
              </Label>
            </>
          )}
        </>
      )}

      {view === 'super' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={560}
            size="xs"
            lineH={36}
            code={SUPER(superState)}
            highlight={c.pick<number[]>({ 4: [9], 5: [12, 13, 14], 6: [9] })}
            highlightTone={c.pick<'accent' | 'danger' | 'success'>({ 4: 'accent', 5: 'danger', 6: 'success' })}
            focus
          />
          <Box x={RX} y={220} w={360} h={80} label="super() uses __class__" sub="set when hello was defined" labelSize="sm" mono show={c.at(5)} />
          <Arrow from={[RX - 80, 260]} to={[RX - 95, 390]} tone="danger" show={c.during(5, 5)} trim={[2, 6]} />
          <Box x={RX - 95} y={430} w={170} h={80} label="old Point" sub="discarded" labelSize="sm" mono dashed tone="danger" show={c.during(5, 5)} />
          <Box x={RX + 95} y={430} w={170} h={80} label="new Point" sub="type(self)" labelSize="sm" mono tone="accent" fill="soft" show={c.at(5)} />
          <Label x={RX} y={540} size="sm" tone="danger" wrap={340} show={c.during(5, 5)}>
            self is not an instance of the old class → TypeError
          </Label>
          <Label x={RX} y={540} size="sm" tone="success" wrap={340} show={c.at(6)}>
            Name the class explicitly (looked up at call time), or upgrade.
          </Label>
        </>
      )}

      {view === 'weak' && (
        <>
          <CodeBlock x={30} y={140} w={560} size="xs" lineH={36} code={WEAK} highlight={[1, 5, 6]} focus />
          <Words
            x={RX}
            top={240}
            w={300}
            words={[
              { id: 'rc', row: 0, label: 'header', sub: '16 B' },
              { id: 'v', row: 1, label: 'value', sub: 'slot', tone: 'accent' },
              { id: 'wr', row: 2, label: '__weakref__', sub: 'from weakref_slot=True', tone: 'success' },
            ]}
          />
        </>
      )}

      {view === 'inherit' && (
        <>
          <CodeBlock x={30} y={140} w={560} size="xs" lineH={36} code={INHERIT} highlight={[1, 2, 10]} highlightTone="warning" focus />
          <Label x={RX} y={330} size="sm" tone="warning" wrap={340}>
            slots=True only controls this class. The MRO rule from chapter 5 still applies.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '@dataclass(slots=True)',
  steps: [
    { caption: 'Writing `__slots__` by hand repeats every field name. Since **Python 3.10**, `@dataclass(slots=True)` derives it from the annotated fields.' },
    { caption: 'The decorator writes `__slots__ = (\'x\', \'y\')` and an `__init__(self, x, y=0)`. The default `0` lives in `__init__`, not as a class attribute — so there is no "conflicts with class variable" error.' },
    {
      caption: '`Point(1)` has **no `__dict__`** and `sys.getsizeof` reports 48 — the same layout as the hand-written slotted class from chapter 2.',
      notes: 'Verified on CPython 3.12.3: Point.__slots__ == (\'x\', \'y\'), hasattr(Point(1), \'__dict__\') is False, sys.getsizeof(Point(1)) == 48.',
    },
    {
      caption: 'One subtlety: slots must exist **when a class is created**, so the decorator cannot add them to the class it received. It builds and returns a **new class** — and the name `Point` is rebound to it.',
      duration: 8000,
    },
    { caption: 'That matters if a method uses zero-argument `super()`. The compiler gave `hello` a hidden `__class__` cell pointing at the class **being defined** — the original one.' },
    {
      caption: 'On 3.12 it fails: **TypeError: super(type, obj): obj must be an instance or subtype of type**. `self` is an instance of the *new* Point; the cell still points at the old one.',
      duration: 9000,
      checkpoint: {
        prompt: 'On CPython 3.12, a method in a `@dataclass(slots=True)` class calls `super().hello()`. What happens?',
        options: ['Works like in any class', 'TypeError: obj must be an instance or subtype of type', 'Infinite recursion', 'AttributeError: hello'],
        answer: 1,
        explanation: 'The decorator replaced the class. The method’s __class__ cell still refers to the original class, and self is not an instance of it.',
      },
      notes: 'Reproduced on CPython 3.11.18 and 3.12.3. CPython issue gh-90562 tracks this; the same code worked on the 3.13.18 build tested here, so a fix has landed in later releases — check your exact version.',
    },
    { caption: 'Workaround: **name the class explicitly**, `super(Point, self)`. The global name `Point` is looked up at call time, so it finds the new class. Or use a newer CPython.' },
    {
      caption: 'Need weak references? `weakref_slot=True` (**3.11+**) adds `\'__weakref__\'` for you. `frozen=True` and other options compose with `slots=True` as usual.',
      notes: 'Verified: Node.__slots__ == (\'value\', \'__weakref__\') on 3.12.3; weakref.ref(Node(1)) works.',
    },
    {
      caption: 'And the inheritance rule still holds: if a base dataclass lacks `slots=True`, the child gets a `__dict__` anyway — `c.zz = 3` works. Slot **every** level.',
      notes: 'Verified on CPython 3.12.3: c.__dict__ == {\'zz\': 3}.',
    },
  ],
  Scene,
});
