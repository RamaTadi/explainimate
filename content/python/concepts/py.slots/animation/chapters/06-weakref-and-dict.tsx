'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import { Words, rowY } from '../words';

const TOP = 200;
const RX = 780;

const WEAK = `import weakref

class S:
    __slots__ = ('x', 'y')

s = S()
weakref.ref(s)
# TypeError: cannot create weak
#   reference to 'S' object`;

const WEAK_FIX = `import weakref

class W:
    __slots__ = ('x', '__weakref__')

w = W()
r = weakref.ref(w)
r() is w          # True`;

const CACHED = `from functools import cached_property

class C:
    __slots__ = ('a',)

    @cached_property
    def v(self):
        return 1

C().v`;

const CACHED_ERR = `${CACHED}
# TypeError: No '__dict__' attribute
#   on 'C' instance to cache
#   'v' property.`;

const HYBRID = `class D:
    __slots__ = ('x', '__dict__')

d = D()
d.x = 1       # fixed slot
d.y = 2       # goes into d.__dict__
print(d.__dict__)   # {'y': 2}`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'weak', 3: 'cached', 5: 'hybrid', 7: 'table' });
  const fixed = c.at(2);
  return (
    <>
      <SceneTitle sub="opt back in to exactly what you need">The __weakref__ and __dict__ slots</SceneTitle>

      {view === 'weak' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={560}
            size="xs"
            lineH={36}
            code={fixed ? WEAK_FIX : WEAK}
            highlight={fixed ? [4, 8] : c.at(1) ? [4] : [7, 8, 9]}
            highlightTone={fixed ? 'success' : 'danger'}
            focus
          />
          <Words
            x={RX}
            top={TOP}
            w={260}
            words={[
              { id: 'wr', row: 0, label: '__weakref__', sub: fixed ? 'weakref list · 8 B' : 'missing', tone: fixed ? 'success' : 'danger', dashed: !fixed, fill: fixed ? 'soft' : 'none', glow: fixed },
              { id: 'rc', row: 1, label: 'ob_refcnt' },
              { id: 'ty', row: 2, label: 'ob_type' },
              { id: 'x', row: 3, label: 'x', sub: 'slot' },
              { id: 'y', row: 4, label: fixed ? '(no y here)' : 'y', sub: fixed ? undefined : 'slot', show: !fixed },
            ]}
          />
          <Label x={RX} y={rowY(TOP, 5) + 90} size="sm" tone="muted" wrap={320} show={c.during(1, 1)}>
            A weak reference must be findable from the object, so it can be cleared when the object dies.
          </Label>
        </>
      )}

      {view === 'cached' && (
        <>
          <CodeBlock x={30} y={140} w={560} size="xs" lineH={36} code={c.at(4) ? CACHED_ERR : CACHED} highlight={c.at(4) ? [11, 12, 13] : [6, 10]} highlightTone={c.at(4) ? 'danger' : 'accent'} focus />
          <Box x={RX} y={260} w={300} h={90} label="cached_property" sub="computes once, then…" labelSize="sm" mono />
          <Arrow from={[RX, 305]} to={[RX, 400]} tone={c.at(4) ? 'danger' : 'muted'} trim={[0, 6]} label="stores in" labelOffset={-70} />
          <Box x={RX} y={450} w={300} h={90} label="instance __dict__" sub={c.at(4) ? 'does not exist' : "obj.__dict__['v']"} labelSize="sm" mono dashed={c.at(4)} tone={c.at(4) ? 'danger' : 'muted'} glow={c.at(4)} />
        </>
      )}

      {view === 'hybrid' && (
        <>
          <CodeBlock x={30} y={140} w={560} size="xs" lineH={36} code={HYBRID} highlight={c.at(6) ? [] : [2, 6]} focus={!c.at(6)} />
          <Words
            x={RX}
            top={TOP}
            w={240}
            words={[
              { id: 'dict', row: 0, label: '__dict__', sub: 'opted in', tone: 'accent' },
              { id: 'rc', row: 1, label: 'ob_refcnt' },
              { id: 'ty', row: 2, label: 'ob_type' },
              { id: 'x', row: 3, label: 'x → 1', sub: 'slot', tone: 'accent' },
            ]}
          />
          <Arrow from={[RX + 120, rowY(TOP, 0)]} to={[RX + 120, 500]} bend={-0.2} tone="accent" trim={[4, 6]} />
          <Box x={RX} y={500} w={240} h={80} label="{'y': 2}" sub="a real dict" mono labelSize="sm" tone="accent" fill="soft" />
          <Label x={500} y={650} size="sm" tone="warning" wrap={900} show={c.at(6)}>
            Hot fields stay in slots; extras go to the dict — but once dicts exist, most of the memory win is gone.
          </Label>
        </>
      )}

      {view === 'table' && (
        <Table
          x={50}
          y={170}
          colW={[400, 270, 230]}
          rowH={64}
          columns={['you need…', 'add to __slots__', 'cost']}
          rows={[
            ['weakref.ref(obj)', "'__weakref__'", '+8 B each'],
            ['dynamic attributes', "'__dict__'", 'a dict each'],
            ['functools.cached_property', "'__dict__'", 'a dict each'],
            ['pickle / copy', 'nothing', 'works as is'],
            ['class-level defaults', 'set in __init__', '—'],
          ]}
          highlightRows={{ 0: 'success' }}
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'The __weakref__ and __dict__ slots',
  steps: [
    {
      caption: 'Slots remove **two** words, not one. Without the `__weakref__` word, `weakref.ref(s)` fails: **TypeError: cannot create weak reference to \'S\' object**.',
      notes: 'Exact message verified on CPython 3.12.3.',
    },
    { caption: 'Why: each object that can be weakly referenced keeps a list of the weak references to it, so they can be cleared (and callbacks run) when it dies. With slots there is nowhere to keep that list.' },
    {
      caption: 'Fix: list **`\'__weakref__\'`** in `__slots__`. That adds back exactly that one word. Caches built on `weakref.WeakValueDictionary` and similar need it.',
      notes: 'On 3.12.3, W.__basicsize__ == 24 and W.__weakrefoffset__ == -32: CPython places the weakref list in the managed pre-header rather than after the slots. It is still one pointer per instance. Older versions put it after the slots.',
    },
    { caption: '`functools.cached_property` computes a value once and then **stores it in the instance `__dict__`** under the same name, so later reads skip the function. Now put it on a slotted class…' },
    {
      caption: '**TypeError: No \'__dict__\' attribute on \'C\' instance to cache \'v\' property.** No dict, nowhere to cache. Compute it in `__init__` into a slot, or add `__dict__`.',
      duration: 8000,
      checkpoint: {
        prompt: 'A class with `__slots__ = (\'a\',)` uses `@functools.cached_property def v`. What happens on `C().v`?',
        options: ['Returns 1 and caches it in a hidden slot', 'Returns 1 but recomputes on every access', 'TypeError: no __dict__ to cache into'],
        answer: 2,
        explanation: 'cached_property writes into the instance __dict__. A slotted instance without a __dict__ slot has none, so it raises TypeError.',
      },
      notes: 'Message verified on CPython 3.11–3.13.',
    },
    { caption: 'You can also list **`\'__dict__\'`** itself. Then `x` lives in a fixed slot, and any other name falls into a real per-instance dict: `d.__dict__` is `{\'y\': 2}`.' },
    { caption: 'That hybrid keeps hot fields at fixed offsets, but every instance that gets an extra attribute pays for a full dict. Use it deliberately, not as a reflex.' },
    {
      caption: 'Cheat-sheet: weak references → add `\'__weakref__\'`; dynamic attributes or `cached_property` → add `\'__dict__\'` (or redesign); **pickle and copy just work** with slots; defaults move into `__init__`.',
      duration: 9000,
      notes: 'pickle/copy support for slotted instances without __getstate__: object.__reduce_ex__ handles __slots__ via copyreg (protocol 2+); since 3.11 object.__getstate__ returns (None, slots_dict). Verified pickle round-trip on 3.11–3.13.',
    },
  ],
  Scene,
});
