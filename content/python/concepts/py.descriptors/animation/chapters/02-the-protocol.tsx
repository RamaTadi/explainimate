'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const PROTOCOL = `class Desc:
    def __get__(self, obj, objtype=None): ...
    def __set__(self, obj, value): ...
    def __delete__(self, obj): ...

class Owner:
    attr = Desc()          # lives in the CLASS

o = Owner()
o.attr        # Desc.__get__(d, o, Owner)
Owner.attr    # Desc.__get__(d, None, Owner)
o.attr = 5    # Desc.__set__(d, o, 5)
del o.attr    # Desc.__delete__(d, o)`;

const ON_INSTANCE = `class NonData:
    def __get__(self, obj, objtype=None):
        return 'from __get__'

class X: pass
x = X()
x.desc = NonData()   # on the INSTANCE
print(x.desc)`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'code' | 'split' | 'inst'>({ 0: 'code', 4: 'split', 7: 'inst' });
  const hl = c.pick<number[]>({ 0: [2, 3, 4], 1: [6, 7], 2: [10], 3: [11, 12, 13] });
  return (
    <>
      <SceneTitle sub="__get__ · __set__ · __delete__">The descriptor protocol</SceneTitle>

      {phase === 'code' && (
        <>
          <CodeBlock x={40} y={140} w={920} size="xs" lineH={30} code={PROTOCOL} highlight={hl} focus reveal={c.pick({ 0: 4, 1: 7, 2: 10, 3: 13 })} title="the protocol" />
          <Label x={500} y={668} size="sm" tone="muted" wrap={900}>
            {c.pick({
              0: 'A descriptor is any object whose TYPE defines at least one of these three methods.',
              1: 'It only does anything when stored as an attribute of a class.',
              2: 'Instance access: Python calls __get__ with the instance and the owner class.',
              3: 'Class access passes obj=None; setting and deleting call __set__ / __delete__.',
            })}
          </Label>
        </>
      )}

      {phase === 'split' && (
        <Split
          y={140}
          h={540}
          leftTitle="DATA DESCRIPTOR"
          rightTitle="NON-DATA DESCRIPTOR"
          leftTone={c.at(6) ? 'accent' : 'ink'}
          rightTone="muted"
          left={
            <>
              <Box x={224} y={110} w={410} h={74} label="__get__ + __set__" sub="… or __delete__ (either is enough)" mono labelSize="sm" tone={c.at(6) ? 'accent' : 'ink'} glow={c.at(6)} />
              <Label x={224} y={200} size="sm" wrap={390}>
                Outranks the instance __dict__
              </Label>
              <Label x={30} y={270} size="xs" tone="muted" anchor="start">
                EXAMPLES
              </Label>
              <Label x={30} y={310} size="sm" mono anchor="start">property</Label>
              <Label x={30} y={350} size="sm" mono anchor="start">__slots__ members</Label>
              <Label x={30} y={390} size="sm" mono anchor="start">your validated fields</Label>
              <Label x={224} y={470} size="sm" mono tone="accent" show={c.at(6)} wrap={400}>
                {'__get__ + __delete__ only → still DATA'}
              </Label>
            </>
          }
          right={
            <>
              <Box x={224} y={110} w={380} h={74} label="__get__ only" mono labelSize="sm" />
              <Label x={224} y={200} size="sm" wrap={390}>
                The instance __dict__ outranks it
              </Label>
              <Label x={30} y={270} size="xs" tone="muted" anchor="start">
                EXAMPLES
              </Label>
              <Label x={30} y={310} size="sm" mono anchor="start">functions (→ methods)</Label>
              <Label x={30} y={350} size="sm" mono anchor="start">classmethod, staticmethod</Label>
              <Label x={30} y={390} size="sm" mono anchor="start">functools.cached_property</Label>
            </>
          }
        />
      )}

      {phase === 'inst' && (
        <>
          <CodeBlock x={40} y={140} w={560} size="xs" lineH={30} code={ON_INSTANCE} highlight={c.at(8) ? [8] : [7]} focus title="on_instance.py" />
          <Box x={800} y={260} w={300} h={110} tag="x.__dict__" tone="info">
            <Label x={-130} y={0} size="sm" mono anchor="start">
              {"'desc' → NonData()"}
            </Label>
          </Box>
          <Arrow from={[800, 330]} to={[800, 440]} trim={[0, 6]} show={c.at(8)} label="returned as-is" />
          <Box x={800} y={490} w={300} h={80} label="<NonData object …>" mono labelSize="xs" show={c.at(8)} tone="danger" fill="soft" />
          <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={c.at(8)}>
            Descriptors are found by looking in type(obj) — an instance attribute is never “called”, just returned.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The descriptor protocol',
  steps: [
    { caption: 'A **descriptor** is any object whose *type* defines at least one of three methods: `__get__`, `__set__` or `__delete__`. That is the whole protocol.' },
    { caption: 'A descriptor only matters when it is stored **on a class**. Here `Owner.__dict__[\'attr\']` holds one `Desc` instance — shared by every `Owner` object.' },
    {
      caption: 'Read `o.attr` and Python does not hand you the `Desc` object. It calls `type(d).__get__(d, o, Owner)`: the descriptor, the instance, and the owner class. Whatever `__get__` returns is the attribute’s value.',
      duration: 9000,
    },
    {
      caption: 'Read it through the class, `Owner.attr`, and `obj` is **None**. Most descriptors then return themselves. Assignment and `del` on an instance route to `__set__` and `__delete__`.',
      notes: 'Convention (followed by property, and recommended in the Descriptor HowTo Guide): `if obj is None: return self`. Functions are the exception that matters — with obj=None they return the plain function.',
    },
    { caption: 'Descriptors come in two kinds. A **data descriptor** defines `__set__` or `__delete__`. A **non-data descriptor** defines only `__get__`. The kind decides who wins against the instance dict.' },
    {
      caption: 'Classify this one: its type defines `__get__` and `__delete__`, but no `__set__`.',
      checkpoint: {
        prompt: 'A descriptor class defines only `__get__` and `__delete__`. Data or non-data?',
        options: ['Non-data — it has no __set__', 'Data — __set__ OR __delete__ is enough', 'Not a descriptor at all'],
        answer: 1,
        explanation: 'CPython treats an object as a data descriptor if its type has `__set__` or `__delete__` (both fill the same tp_descr_set slot). So it beats the instance dict.',
      },
    },
    {
      caption: '**Data.** Either `__set__` or `__delete__` is enough — in CPython both live in the same type slot. Such an object outranks the instance dict, just like property.',
      duration: 7500,
      notes: 'Verified on CPython 3.12.3: a class with __get__ + __delete__ placed on a class wins over a same-named key in the instance __dict__. In C, both __set__ and __delete__ are implemented via the tp_descr_set slot (delete passes value=NULL).',
    },
    { caption: 'One more rule: a descriptor stored on an **instance** is inert. `x.desc = NonData()` just puts an object in `x.__dict__`.' },
    {
      caption: 'Reading `x.desc` returns the `NonData` object itself — `__get__` is never called. The protocol only fires for objects found on `type(x)` and its bases.',
      duration: 7000,
      notes: 'Like other special methods, __get__/__set__ are looked up on the descriptor’s type, not on the descriptor instance.',
    },
  ],
  Scene,
});
