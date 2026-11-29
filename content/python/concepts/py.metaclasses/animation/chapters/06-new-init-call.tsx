'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const UPPER = `class Upper(type):
  def __new__(mcls, name, bases, ns):
    ns = {k if k.startswith('__')
          else k.upper(): v
          for k, v in ns.items()}
    return super().__new__(
        mcls, name, bases, ns)

class U(metaclass=Upper):
    x = 1

U.X, hasattr(U, 'x')  # (1, False)`;

const LATE_Q = `class Late(type):
  def __init__(cls, name, bases, ns):
    ns['y'] = 2        # edit ns
    super().__init__(
        name, bases, ns)

class L(metaclass=Late):
    pass

hasattr(L, 'y')   # ?`;

const LATE_A = LATE_Q.replace("hasattr(L, 'y')   # ?", "hasattr(L, 'y')   # False\n# fix: cls.y = 2");

const SINGLETON = `class Singleton(type):
    _instances = {}
    def __call__(cls, *args, **kw):
        if cls not in cls._instances:
            inst = super().__call__(*args, **kw)
            cls._instances[cls] = inst
        return cls._instances[cls]

class Config(metaclass=Singleton):
    def __init__(self):
        print('init Config')

a = Config(); b = Config()
a is b    # True`;

const VISIBLE = `class M(type):
    def hello(cls):
        return f'hello from {cls.__name__}'

class K(metaclass=M): pass

K.hello()     # 'hello from K'
K().hello()   # AttributeError

import enum
class Color(enum.Enum):
    RED = 1
    GREEN = 2
len(Color), Color['RED']   # (2, Color.RED)`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'newinit' | 'call' | 'visible'>({ 0: 'newinit', 4: 'call', 6: 'visible' });
  const upHl = c.pick<number[]>({ 0: [2, 3, 4, 5], 1: [12], 2: [], 3: [] });
  const lateHl = c.pick<number[]>({ 0: [], 2: [3, 10], 3: [10, 11] });
  const callHl = c.pick<number[]>({ 4: [3], 5: [4, 5, 6, 13, 14] });
  const visHl = c.pick<number[]>({ 6: [7, 8], 7: [14] });
  return (
    <>
      <SceneTitle sub="three metaclass methods, three different moments">__new__, __init__ and __call__</SceneTitle>

      {phase === 'newinit' && (
        <>
          <Label x={260} y={150} size="sm" tone="accent" weight={600}>
            __new__: before the class exists
          </Label>
          <CodeBlock x={30} y={175} w={460} size="xs" lineH={30} code={UPPER} highlight={upHl} focus={upHl.length > 0} lineNumbers={false} />
          <Label x={740} y={150} size="sm" tone="info" weight={600} show={c.at(2)}>
            __init__: after it exists
          </Label>
          <CodeBlock x={510} y={175} w={460} size="xs" lineH={30} code={c.at(3) ? LATE_A : LATE_Q} highlight={lateHl} focus={lateHl.length > 0} highlightTone={c.at(3) ? 'danger' : 'accent'} lineNumbers={false} show={c.at(2)} />
          <Box x={260} y={655} w={440} h={100} label="change what the class is made of" sub="ns · bases · name · __slots__ · return something else" labelSize="sm" tone="accent" fill="soft" show={c.at(3)} />
          <Box x={740} y={655} w={440} h={100} label="act on the finished class" sub="register · validate · setattr(cls, …)" labelSize="sm" tone="info" fill="soft" show={c.at(3)} />
        </>
      )}

      {phase === 'call' && (
        <>
          <CodeBlock x={30} y={140} w={640} size="xs" lineH={30} code={SINGLETON} highlight={callHl} focus title="singleton.py" />
          <Box x={840} y={200} w={250} h={60} label="Config()" mono labelSize="sm" />
          <Arrow from={[840, 230]} to={[840, 290]} trim={[0, 2]} />
          <Box x={840} y={320} w={250} h={60} label="Singleton.__call__" mono labelSize="xs" tone="accent" fill="soft" glow={c.during(4, 4)} />
          <Arrow from={[840, 350]} to={[840, 410]} trim={[0, 2]} label="1st time" labelSize="xs" labelOffset={70} />
          <Box x={840} y={440} w={250} h={60} label="type.__call__" mono labelSize="xs" />
          <Arrow from={[840, 470]} to={[840, 530]} trim={[0, 2]} />
          <Box x={840} y={560} w={250} h={70} label="Config.__new__" sub="then Config.__init__" mono labelSize="xs" />
          <Label x={840} y={650} size="xs" tone="success" show={c.at(5)} wrap={260}>
            later calls return the cached instance — __init__ does not run again
          </Label>
        </>
      )}

      {phase === 'visible' && (
        <>
          <CodeBlock x={30} y={140} w={600} size="xs" lineH={30} code={VISIBLE} highlight={visHl} focus title="visible.py" />
          {c.during(6, 6) && (
            <>
              <Box x={820} y={230} w={260} h={80} label="K.hello" mono labelSize="sm" sub="K.__mro__, then M" tone="success" fill="soft" />
              <Box x={820} y={380} w={260} h={80} label="K().hello" mono labelSize="sm" sub="only (K, object)" tone="danger" fill="soft" />
              <Label x={820} y={500} size="xs" tone="muted" wrap={300}>
                An instance looks in its class chain only; the metaclass is the class's class, one level up.
              </Label>
            </>
          )}
          {c.at(7) && (
            <>
              <Box x={810} y={260} w={300} h={150} tag="enum.EnumType" tone="accent" fill="soft" glow>
                <Label x={-135} y={-40} size="xs" mono anchor="start">
                  {'__iter__ → iter(Color)'}
                </Label>
                <Label x={-135} y={0} size="xs" mono anchor="start">
                  {'__len__ → len(Color)'}
                </Label>
                <Label x={-135} y={40} size="xs" mono anchor="start">
                  {'__getitem__ → Color[k]'}
                </Label>
              </Box>
              <Label x={820} y={420} size="xs" tone="muted" wrap={300}>
                dunders on the metaclass make the class object itself iterable, sized, subscriptable
              </Label>
            </>
          )}
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '__new__, __init__ and __call__',
  steps: [
    {
      caption: 'A metaclass\'s **`__new__`** runs before the class exists, so it can change what the class is built from. `Upper` rewrites the namespace so every non-dunder name becomes upper-case.',
      notes: 'Verified on CPython 3.12.3. Prefer super().__new__(mcls, ...) over type.__new__(mcls, ...) so that cooperative multiple metaclass inheritance (chapter 7) works.',
    },
    { caption: 'The class was built from the edited dict: `U.X` is 1 and there is no `U.x` at all. `__new__` can also change the bases, the name, or return a different object entirely.' },
    {
      caption: '`Late` tries the same trick in **`__init__`**, adding `ns[\'y\'] = 2` before calling `super().__init__`.',
      checkpoint: {
        prompt: '`Late.__init__` adds `ns[\'y\'] = 2`. Does the class `L` get an attribute `y`?',
        options: ['Yes — __init__ receives the namespace, so the edit is used', 'No — the class was already built from ns; the edit changes a dict nobody reads', 'It raises TypeError: namespace is read-only'],
        answer: 1,
        explanation: 'type.__new__ already copied ns into the class dict. In __init__, set attributes on cls instead.',
      },
    },
    {
      caption: '`hasattr(L, \'y\')` is **False**: `type.__new__` had already copied `ns`. In `__init__`, act on `cls` (`cls.y = 2` works). Layout decisions like `__slots__` can only be made in `__new__`.',
      duration: 10500,
      notes: 'Verified on CPython 3.12.3: cls.y = 2 inside __init__ works; setting cls.__slots__ in __init__ has no effect (instances still get a __dict__), whereas ns["__slots__"] in __new__ removes it.',
    },
    {
      caption: 'The third method is **`__call__`**. `Config()` means `type(Config).__call__(Config)`. Normally that is `type.__call__`, which runs `Config.__new__` and `Config.__init__` — but a metaclass can override it.',
      duration: 9500,
    },
    {
      caption: '`Singleton.__call__` builds the instance once via `super().__call__` and returns the cached one ever after. `a is b`, and `init Config` prints only **once**.',
      checkpoint: {
        prompt: '`a = Config(); b = Config()`. How many times does `init Config` print?',
        options: ['Twice — every Config() runs __init__', 'Once — the second call returns the cached instance before type.__call__ runs', 'Zero — __call__ replaces __init__'],
        answer: 1,
        explanation: 'Only the first call reaches super().__call__ (type.__call__), which runs __new__ and __init__. Later calls return the cached object.',
      },
      notes: 'Verified on CPython 3.12.3. A module-level instance or functools.cache on a factory is usually a simpler singleton.',
    },
    {
      caption: 'Methods defined on a metaclass are visible on the **class** but not on its **instances**: `K.hello()` works, `K().hello()` is an `AttributeError`. An instance only searches `type(obj).__mro__`, which is `(K, object)`.',
      duration: 10500,
      notes: 'Verified on CPython 3.12.3: AttributeError: \'K\' object has no attribute \'hello\'. Lookup on a class searches the class MRO first, then the metaclass MRO (type.__getattribute__).',
    },
    {
      caption: 'This is how `Enum` works: `EnumType` defines `__iter__`, `__len__` and `__getitem__`, so the **class** `Color` is iterable and subscriptable — dunders on the metaclass act on the class object itself.',
      duration: 9500,
      notes: 'enum.EnumMeta was renamed EnumType in 3.11; EnumMeta remains an alias (verified on 3.12.3).',
    },
  ],
  Scene,
});
