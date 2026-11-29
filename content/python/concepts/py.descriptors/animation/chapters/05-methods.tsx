'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const METHODS = `class P:
    def f(self, n):
        return n * 2

p = P()
p.f          # <bound method P.f of …>
p.f(1)       # same as P.f(p, 1) → 2
p.f is p.f   # ?
P.f          # <function P.f>`;

const WRAPPERS = `class S:
    @staticmethod
    def s(): return 's'
    @classmethod
    def k(cls): return cls

S().s   # <function S.s>
S().k   # <bound method S.k of <class 'S'>>`;

function Scene() {
  const c = useLessonClock();
  const table = c.at(9);
  const wrappers = c.during(7, 8);
  const hl = c.pick<number[]>({ 0: [1, 2, 3], 1: [2], 2: [6], 3: [7], 4: [8], 5: [8], 6: [9] });
  const getCall = c.pick({ 0: 'function.__get__(p, P)', 6: 'function.__get__(None, P)' });
  return (
    <>
      <SceneTitle sub="functions, classmethod, staticmethod, property">Methods are descriptors</SceneTitle>

      {!wrappers && !table && (
        <>
          <Box x={230} y={210} w={380} h={80} tag="P.__dict__" label="'f' → function f" mono labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} glow={c.during(1, 1)} sub={c.at(1) ? 'non-data: __get__, no __set__' : undefined} />
          <Arrow from={[230, 250]} to={[230, 330]} trim={[0, 4]} show={c.at(2)} tone="accent" label="rung ③" labelSize="xs" />
          <Box x={230} y={370} w={380} h={70} label={getCall} mono labelSize="xs" tone="accent" fill="soft" show={c.at(2)} />
          <Arrow from={[230, 405]} to={[230, 470]} trim={[0, 4]} show={c.at(2)} />
          {!c.at(6) && (
            <Box x={230} y={540} w={380} h={130} tag="bound method (new object)" show={c.at(2)} tone={c.during(4, 5) ? 'warning' : 'ink'} glow={c.step === 5}>
              <Label x={-160} y={-26} size="sm" mono anchor="start">
                {'__self__ → p'}
              </Label>
              <Label x={-160} y={22} size="sm" mono anchor="start">
                {'__func__ → f'}
              </Label>
            </Box>
          )}
          {c.at(6) && (
            <Box x={230} y={530} w={380} h={90} label="the plain function f" sub="no binding: obj is None" mono labelSize="sm" tone="ink" />
          )}
          <Label x={230} y={650} size="sm" mono tone="accent" show={c.during(3, 5)}>
            {'f(p, 1)  ← self = p'}
          </Label>
          <CodeBlock x={455} y={150} w={505} size="xs" lineH={32} code={METHODS} highlight={hl} focus title="methods.py" />
          <Label x={707} y={530} size="md" mono tone="warning" show={c.step === 5}>
            {'False   (== is True)'}
          </Label>
        </>
      )}

      {wrappers && (
        <>
          <CodeBlock x={180} y={150} w={640} size="xs" lineH={32} code={WRAPPERS} highlight={c.at(8) ? [4, 5, 8] : [2, 3, 7]} focus title="wrappers.py" />
          <Box x={270} y={570} w={400} h={100} label="staticmethod" sub="__get__ → the raw function" mono labelSize="sm" tone={c.at(8) ? 'ink' : 'accent'} fill={c.at(8) ? 'surface' : 'soft'} />
          <Box x={730} y={570} w={400} h={100} label="classmethod" sub="__get__ → bind to the class" mono labelSize="sm" show={c.at(8)} tone="accent" fill="soft" />
          <Label x={500} y={690} size="sm" tone="muted" wrap={900}>
            {c.at(8)
              ? 'classmethod.__get__(obj, P) binds to type(obj) — the class — so cls works from instances and from the class alike.'
              : 'staticmethod.__get__ ignores obj entirely, so no self is ever inserted.'}
          </Label>
        </>
      )}

      {table && (
        <>
          <Table
            x={90}
            y={200}
            columns={['in the class', 'kind', 'obj.attr gives']}
            colW={[230, 150, 440]}
            rowH={62}
            rows={[
              ['def f(self)', 'non-data', 'bound method, self = obj'],
              ['@classmethod', 'non-data', 'bound method, cls = type(obj)'],
              ['@staticmethod', 'non-data', 'the underlying function'],
              ['@property', 'data', 'fget(obj) — and owns writes'],
            ]}
            highlightRows={{ 3: 'accent' }}
          />
          <Label x={500} y={580} size="sm" tone="muted" wrap={860}>
            None of these are special-cased by the interpreter: each is a type implementing __get__ (and property also __set__ / __delete__).
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Methods are descriptors',
  steps: [
    { caption: '`def f(self, n)` inside a class body stores an ordinary **function object** in `P.__dict__[\'f\']`. There is no separate “method” type stored anywhere.' },
    {
      caption: 'Functions implement `__get__` but not `__set__`. So every function in a class is a **non-data descriptor**.',
      notes: 'Check: hasattr(P.f, "__get__") is True and hasattr(P.f, "__set__") is False (CPython 3.12.3).',
    },
    {
      caption: 'Read `p.f`. The MRO search finds the function; rung ① skips it (non-data); `p.__dict__` has no `f`; so rung ③ calls `function.__get__(p, P)`, which returns a **bound method** — a tiny object holding `__self__ = p` and `__func__ = f`.',
      duration: 11000,
    },
    { caption: 'Calling the bound method calls `__func__(__self__, *args)`: `p.f(1)` is `P.f(p, 1)`. *That* is where `self` comes from — the descriptor protocol, not a keyword.' },
    {
      caption: 'Since `__get__` runs on every access, ask yourself: is `p.f` the same object each time?',
      checkpoint: {
        prompt: 'What does `p.f is p.f` evaluate to?',
        options: ['True — the method is cached on p', 'False — each access creates a new bound method', 'It raises TypeError'],
        answer: 1,
        explanation: 'Every access calls function.__get__, which builds a fresh bound-method object. They compare equal (same __self__ and __func__), but are not identical.',
      },
    },
    {
      caption: '**False.** Each access builds a fresh bound method; two of them compare `==` (same `__self__` and `__func__`) but are different objects. Hot loops sometimes hoist `m = obj.method` for this reason.',
      duration: 8000,
      notes: 'Verified on CPython 3.12.3. CPython’s compiler/interpreter avoids creating the bound method for the common `obj.method(args)` call pattern (LOAD_ATTR with the method flag in 3.12, formerly LOAD_METHOD), but the semantics are as described.',
    },
    { caption: 'Through the class, `P.f` calls `__get__(None, P)`, and a function then returns **itself**. Python 3 has no “unbound method” type — `P.f` is just the function.' },
    { caption: '`staticmethod` wraps a function in a non-data descriptor whose `__get__` returns the **raw function**, ignoring `obj`. No `self` is ever inserted.' },
    {
      caption: '`classmethod`’s `__get__` binds to the **class** instead: `S().k` and `S.k` both become a method bound to `S`, so `cls` is always the class.',
      notes: 'Chaining classmethod over other descriptors (e.g. @classmethod @property) was deprecated in 3.11 and removed in 3.13; it still works in 3.12. Not shown here because of that.',
    },
    {
      caption: 'The whole family, side by side. **property** is the only data descriptor here, which is why it controls writes and can’t be shadowed by the instance dict. The others are ordinary non-data descriptors.',
      duration: 9000,
    },
  ],
  Scene,
});
