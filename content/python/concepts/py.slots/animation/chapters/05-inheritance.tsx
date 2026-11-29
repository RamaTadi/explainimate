'use client';
import { Brace, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import { Words, rowY, type Word } from '../words';

const TOP = 200;
const RX = 770;

const CHILD = (done: boolean) => `class Base:
    pass          # no __slots__

class Child(Base):
    __slots__ = ('x',)

c = Child()
c.x = 1
c.y = 2           # ${done ? 'works!' : '?'}
print(c.__dict__) # ${done ? "{'y': 2}" : '?'}`;

const SCHILD = `class SBase:
    __slots__ = ('x',)

class SChild(SBase):
    pass          # forgot __slots__

sc = SChild()
sc.z = 5          # works: dict is back`;

const DUP = `class SBase:
    __slots__ = ('x',)  # basicsize 24

class Good(SBase):
    __slots__ = ('y',)  # basicsize 32

class Dup(SBase):
    __slots__ = ('x',)  # 32 too (!)`;

const MI = `class A:  __slots__ = ('a',)
class B:  __slots__ = ('b',)

class AB(A, B): pass
# TypeError: multiple bases have
#   instance lay-out conflict`;

const MIXIN = `class A:  __slots__ = ('a',)
class Mixin:
    __slots__ = ()   # adds no fields

class AM(A, Mixin):
    __slots__ = ()   # still no dict`;

const header = (show = true): Word[] => [
  { id: 'gc1', row: 2, label: 'GC link', sub: 'GC header', show },
  { id: 'gc2', row: 3, label: 'GC link', sub: 'GC header', show },
  { id: 'rc', row: 4, label: 'ob_refcnt', show },
  { id: 'ty', row: 5, label: 'ob_type', show },
];

function Scene() {
  const c = useLessonClock();
  const view = c.pick<'child' | 'schild' | 'dup' | 'mi' | 'mixin'>({ 0: 'child', 3: 'schild', 5: 'dup', 6: 'mi', 7: 'mixin' });
  const code = { child: CHILD(c.at(1)), schild: SCHILD, dup: DUP, mi: MI, mixin: MIXIN }[view];
  const hl = c.pick<number[]>({ 0: [1, 2, 4, 5], 1: [9, 10], 2: [], 3: [4, 5], 4: [8], 5: [7, 8], 6: [4, 5, 6], 7: [3, 6] });
  const tone = view === 'mi' ? 'danger' : view === 'mixin' ? 'success' : 'accent';
  return (
    <>
      <SceneTitle sub="a dict-free instance needs __slots__ in EVERY class of the MRO">Inheritance caveats</SceneTitle>
      <CodeBlock x={30} y={140} w={560} size="xs" lineH={36} code={code} highlight={hl} highlightTone={tone} focus={hl.length > 0} />

      {view === 'child' && (
        <>
          <Label x={RX} y={150} size="sm" tone="muted" mono>
            Child() layout
          </Label>
          <Words
            x={RX}
            top={TOP}
            w={260}
            words={[
              { id: 'wr', row: 0, label: '__weakref__', sub: 'from Base', show: c.at(1), tone: 'accent', glow: c.during(1, 1) },
              { id: 'dict', row: 1, label: '__dict__ / values', sub: 'from Base', show: c.at(1), tone: 'accent', glow: c.during(1, 1) },
              ...header(),
              { id: 'x', row: 6, label: 'x', sub: 'slot from Child' },
            ]}
          />
          <Brace x1={RX - 130} x2={RX + 130} y={rowY(TOP, 6) + 36} label="getsizeof 56 — and a dict" show={c.at(2)} tone="danger" />
        </>
      )}

      {view === 'schild' && (
        <>
          <Label x={RX} y={150} size="sm" tone="muted" mono>
            SChild() layout
          </Label>
          <Words
            x={RX}
            top={TOP}
            w={260}
            words={[
              { id: 'wr', row: 0, label: '__weakref__', sub: 'added by SChild', tone: 'accent' },
              { id: 'dict', row: 1, label: '__dict__ / values', sub: 'added by SChild', tone: 'accent', glow: c.during(3, 3) },
              ...header(),
              { id: 'x', row: 6, label: 'x', sub: 'slot from SBase' },
            ]}
          />
          <Label x={500} y={650} size="sm" tone="warning" show={c.at(4)} wrap={900}>
            Every class in the MRO (except object) must define __slots__, or instances get a __dict__.
          </Label>
        </>
      )}

      {view === 'dup' && (
        <>
          <Label x={RX} y={150} size="sm" tone="muted" mono>
            Dup() layout
          </Label>
          <Words
            x={RX}
            top={TOP}
            w={260}
            words={[
              ...header(),
              { id: 'x', row: 6, label: 'x (SBase)', sub: 'hidden — wasted', tone: 'danger', dashed: true, fill: 'none' },
              { id: 'x2', row: 7, label: 'x (Dup)', sub: 'the one s.x uses', tone: 'accent' },
            ]}
          />
        </>
      )}

      {(view === 'mi' || view === 'mixin') && (
        <>
          <Label x={690} y={TOP + 2 * 58} size="sm" tone="muted" mono>
            A
          </Label>
          <Label x={890} y={TOP + 2 * 58} size="sm" tone="muted" mono>
            {view === 'mi' ? 'B' : 'Mixin'}
          </Label>
          <Words x={690} top={TOP} w={180} words={[{ id: 'h', row: 3, label: 'header', sub: '16 B' }, { id: 'a', row: 4, label: 'a', sub: 'offset 16', tone: view === 'mi' ? 'danger' : 'muted' }]} />
          <Words
            x={890}
            top={TOP}
            w={170}
            words={[
              { id: 'h', row: 3, label: 'header', sub: '16 B', tone: view === 'mixin' ? 'success' : 'muted' },
              { id: 'b', row: 4, label: 'b', sub: 'offset 16', tone: 'danger', show: view === 'mi' },
            ]}
          />
          <Label x={790} y={rowY(TOP, 5) + 20} size="sm" tone={view === 'mi' ? 'danger' : 'success'} wrap={360}>
            {view === 'mi' ? 'Both need offset 16 — one object cannot have both layouts.' : 'An empty-slots base adds nothing, so layouts combine.'}
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Inheritance caveats',
  steps: [
    { caption: 'A base class **without** `__slots__`, and a child that declares `__slots__ = (\'x\',)`. The child looks slotted. Can you still do `c.y = 2`?' },
    {
      caption: 'Yes. `Base` already gave every instance the `__dict__` and `__weakref__` words. A subclass can only **add** to its parent\'s layout — never remove — so `c.__dict__` is `{\'y\': 2}`.',
      duration: 8000,
      checkpoint: {
        prompt: '`Base` has no `__slots__`; `Child(Base)` declares `__slots__ = (\'x\',)`. What does `c.y = 2` do?',
        options: ['AttributeError — Child is slotted', 'Works: the instance still has a __dict__ inherited from Base', 'Works, but y is stored in a new slot'],
        answer: 1,
        explanation: 'Base’s layout already includes a dict (and weakref) pointer. Child’s slot is appended after the header; the dict is still there.',
      },
      notes: 'Verified on CPython 3.12.3: c.y = 2 succeeds, c.__dict__ == {\'y\': 2}, sys.getsizeof(c) == 56.',
    },
    { caption: 'You pay for both: the inherited dict machinery **and** the slot. `getsizeof` says 56 bytes — more than either design alone — and a dict can still appear per instance.' },
    { caption: 'The reverse mistake: `SBase` is slotted, but subclass `SChild` forgets `__slots__`. A class without `__slots__` always gets `__dict__` and `__weakref__` — so `sc.z = 5` works again.' },
    { caption: 'The rule: **every class in the MRO** (except `object`) must define `__slots__` for instances to be dict-free. One forgotten class anywhere in the hierarchy brings the dict back.' },
    {
      caption: 'A subclass lists only its **new** names. `Good` adds `y` and grows to 32 bytes. `Dup` repeats the parent\'s `x`: it also grows to 32 — but the extra word is a **second, hidden `x`** that nothing uses.',
      duration: 9000,
      notes: 'Verified: SBase.__basicsize__ == 24, Good == 32, Dup == 32. The Python docs (Data model → __slots__) say redeclaring a parent slot makes the base slot inaccessible except through the base descriptor, and that a check may be added in the future.',
    },
    {
      caption: 'Multiple inheritance: `A` and `B` both have **non-empty** slots, each wanting offset 16. CPython cannot build one layout for both: **TypeError: multiple bases have instance lay-out conflict**.',
      checkpoint: {
        prompt: '`class A: __slots__ = (\'a\',)` and `class B: __slots__ = (\'b\',)`. What happens at `class AB(A, B): pass`?',
        options: ['Works; AB has slots a and b', 'TypeError: instance lay-out conflict', 'Works, but AB gets a __dict__ instead'],
        answer: 1,
        explanation: 'Each base puts its slot right after the object header; there is no single memory layout compatible with both, so class creation fails.',
      },
    },
    { caption: 'The fix for mixins: declare `__slots__ = ()`. An empty tuple adds **no fields**, so the mixin is layout-compatible with anything — and the combined class stays dict-free if it, too, declares `__slots__`.' },
  ],
  Scene,
});
