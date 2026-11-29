'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const STRICT = `class NoDup(dict):
    def __setitem__(self, k, v):
        if k in self and not k.startswith('__'):
            raise TypeError(f'duplicate {k!r}')
        super().__setitem__(k, v)

class Strict(type):
    @classmethod
    def __prepare__(mcls, name, bases, **kw):
        return NoDup()

class Api(metaclass=Strict):
    def get(self): ...
    def get(self): ...   # copy-paste slip`;

const SCOPE = `class K:
    x = 1
    def f(self):
        return x        # NameError!
    def g(self):
        return self.x   # 1  (attribute lookup)

K().g()   # 1
K().f()   # NameError: name 'x' is not defined`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'strict' | 'copy' | 'scope'>({ 0: 'strict', 6: 'copy', 7: 'scope' });
  const hl = c.pick<number[]>({ 0: [7, 8, 9, 10], 1: [1, 2, 3, 4, 5], 2: [12], 3: [13], 4: [14], 5: [14] });
  const rows: { k: string; tone?: 'accent' | 'danger' }[] = [];
  if (c.at(2)) rows.push({ k: "'__module__': '__main__'" }, { k: "'__qualname__': 'Api'" });
  if (c.at(3)) rows.push({ k: "'get': <function>", tone: c.during(3, 3) ? 'accent' : undefined });
  const boom = c.during(4, 5);
  return (
    <>
      <SceneTitle sub="PEP 3115 · the mapping the class body writes into">__prepare__ and the body namespace</SceneTitle>

      {phase === 'strict' && (
        <>
          <CodeBlock x={30} y={140} w={640} size="xs" lineH={30} code={STRICT} highlight={hl} focus highlightTone={boom ? 'danger' : 'accent'} title="strict.py" />
          <Box x={830} y={300} w={280} h={230} tag="ns  (a NoDup)" show={c.at(1)} tone={boom ? 'danger' : c.during(2, 3) ? 'accent' : 'ink'} glow={c.during(3, 3)}>
            {rows.length === 0 && (
              <Label x={0} y={0} size="sm" mono tone="faint">
                {'{ }'}
              </Label>
            )}
            {rows.map((r, i) => (
              <Label key={r.k} x={-125} y={-70 + i * 44} size="xs" mono anchor="start" tone={r.tone ?? 'ink'}>
                {r.k}
              </Label>
            ))}
            <Label x={-125} y={70} size="xs" mono anchor="start" tone="danger" show={boom}>
              {"'get' again → raise"}
            </Label>
          </Box>
          <Label x={830} y={480} size="xs" tone="muted" show={c.during(2, 3)} wrap={280}>
            each store calls ns.__setitem__
          </Label>
          <Label x={830} y={480} size="sm" mono tone="danger" show={boom} wrap={300}>
            {"TypeError: duplicate 'get'"}
          </Label>
          <Label x={830} y={540} size="xs" tone="muted" show={boom} wrap={290}>
            raised while the body runs — no class is ever created
          </Label>
          <Label x={350} y={650} size="xs" mono tone="muted" show={c.during(0, 0)}>
            {'type.__prepare__(name, bases)  →  {}   (the default)'}
          </Label>
          <Callout
            at={[500, 680]}
            width={900}
            tone="info"
            show={c.during(5, 5)}
            text="Without Strict, the second def silently replaces the first. Enum's namespace (_EnumDict) catches exactly this: 'RED' already defined as 1."
          />
        </>
      )}

      {phase === 'copy' && (
        <>
          <Box x={230} y={330} w={320} h={170} tag="ns  (your mapping)" tone="ink">
            <Label x={0} y={-30} size="sm" mono>
              NoDup
            </Label>
            <Label x={0} y={20} size="xs" tone="muted">
              used only while the body runs
            </Label>
          </Box>
          <Arrow from={[390, 330]} to={[610, 330]} trim={[4, 8]} tone="accent" label="type.__new__ copies" labelSize="xs" />
          <Box x={770} y={330} w={320} h={170} tag="Api.__dict__" tone="accent" fill="soft" glow>
            <Label x={0} y={-30} size="sm" mono>
              mappingproxy
            </Label>
            <Label x={0} y={20} size="xs" tone="muted">
              read-only view of a new, real dict
            </Label>
          </Box>
          <Label x={500} y={520} size="sm" mono tone="danger">
            {'type.__new__() argument 3 must be dict, not UserDict'}
          </Label>
          <Label x={500} y={580} size="xs" tone="muted" wrap={860}>
            Any mapping works for running the body, but type.__new__ needs a dict (or subclass): convert with dict(ns) in your __new__.
          </Label>
        </>
      )}

      {phase === 'scope' && (
        <>
          <CodeBlock x={40} y={150} w={640} size="xs" lineH={34} code={SCOPE} highlight={[4, 9]} highlightTone="danger" focus title="scope.py" />
          <Box x={840} y={290} w={260} h={110} label="class body ≠ scope" sub="its names are not closures" labelSize="sm" tone="warning" fill="soft" />
          <Label x={840} y={450} size="xs" tone="muted" wrap={260}>
            Methods reach class attributes through self.x or cls.x — attribute lookup, not name lookup.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '__prepare__ and the body namespace',
  steps: [
    {
      caption: 'Before the body runs, Python calls `Meta.__prepare__(name, bases, **kw)` and uses whatever mapping it returns as the body\'s **local namespace**. The default, `type.__prepare__`, returns an empty `dict`.',
      duration: 9000,
      notes: '__prepare__ was added by PEP 3115 (Python 3.0). Since 3.6 the default namespace is an insertion-ordered dict and the order is preserved in the class __dict__ (PEP 520), so the classic OrderedDict example is no longer needed.',
    },
    { caption: 'A custom metaclass can return its own mapping. `NoDup` is a `dict` whose `__setitem__` refuses to overwrite a name that is already there (dunder names exempted).' },
    { caption: 'The body of `Api` starts. Python itself stores `__module__` and `__qualname__` first — through the same `__setitem__`. The class body is really a sequence of stores into this mapping.' },
    { caption: '`def get(self): ...` creates a function object and stores it: `ns[\'get\'] = <function>`. `NoDup.__setitem__` sees the name arrive, checks it, and lets it through.' },
    {
      caption: 'The second `def get` reaches `__setitem__` with a name that already exists: **`TypeError: duplicate \'get\'`** — raised while the body is still running, so the class is never created.',
      duration: 8500,
      checkpoint: {
        prompt: 'With `metaclass=Strict`, what happens when the body defines `get` a second time?',
        options: ['The second definition silently wins, as usual', 'TypeError while the class statement runs', 'TypeError later, the first time Api.get is called'],
        answer: 1,
        explanation: 'Every def in the body is a store into the mapping from __prepare__. NoDup.__setitem__ raises on the duplicate, aborting the class statement.',
      },
      notes: 'Verified on CPython 3.12.3. The dunder exemption is a design choice for this example; Python only stores each of __module__/__qualname__ once.',
    },
    {
      caption: 'Without the metaclass, the second `def` silently replaces the first — a real, easy-to-miss bug. `Enum` uses its own `__prepare__` namespace for exactly this: duplicate members raise `\'RED\' already defined as 1`.',
      duration: 9500,
      notes: 'Verified on CPython 3.12.3. enum.EnumType.__prepare__ returns an _EnumDict, which also implements auto() and _ignore_.',
    },
    {
      caption: 'The custom mapping lives only while the body runs. `type.__new__` copies it into a fresh real dict, exposed read-only as `Api.__dict__` (a `mappingproxy`). It even insists on a dict: a non-dict mapping must be converted in your `__new__`.',
      duration: 10500,
      notes: 'Verified on CPython 3.12.3: returning collections.UserDict from __prepare__ lets the body run but then fails with "TypeError: type.__new__() argument 3 must be dict, not UserDict".',
    },
    {
      caption: 'One more namespace fact interviewers love: the class body is **not** an enclosing scope. A method that says `x` does not see the class attribute `x` — it is a `NameError`. Methods use `self.x` or `cls.x`.',
      duration: 9500,
      notes: 'Verified on CPython 3.12.3. The same rule is why a comprehension in a class body cannot see class-level names except in its first iterable.',
    },
  ],
  Scene,
});
