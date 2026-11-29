'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BASIC_Q = `class MA(type): pass
class MB(type): pass
class A(metaclass=MA): pass
class B(metaclass=MB): pass

class C(A, B): pass   # ?`;

const BASIC_A = `class MA(type): pass
class MB(type): pass
class A(metaclass=MA): pass
class B(metaclass=MB): pass

class C(A, B): pass   # TypeError
class MC(MA, MB): pass
class C(A, B, metaclass=MC): pass`;

const ABC_CODE = `from abc import ABC, ABCMeta, abstractmethod

class Registry(type): pass        # your metaclass
class Tracked(metaclass=Registry): pass

class Shape(ABC):                 # a library's ABC
    @abstractmethod
    def area(self): ...

class Square(Shape, Tracked): ...   # TypeError
class ABCRegistry(ABCMeta, Registry): pass
class Square(Shape, Tracked, metaclass=ABCRegistry):
    def area(self): return 4`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'basic' | 'abc' | 'cost'>({ 0: 'basic', 5: 'abc', 7: 'cost' });
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4], 1: [6], 2: [6], 3: [7, 8], 4: [7] });
  const abcHl = c.pick<number[]>({ 5: [3, 6, 10], 6: [11, 12] });
  const conflict = c.during(1, 2);
  const fixed = c.at(3);
  return (
    <>
      <SceneTitle sub="no most-derived metaclass → TypeError · CPython 3.12">Metaclass conflicts</SceneTitle>

      {phase === 'basic' && (
        <>
          <CodeBlock x={30} y={140} w={480} size="xs" lineH={34} code={fixed ? BASIC_A : BASIC_Q} highlight={hl} focus highlightTone={c.during(2, 2) ? 'danger' : 'accent'} title="conflict.py" />

          <Box x={760} y={180} w={140} h={56} label="type" mono labelSize="sm" />
          <Box x={660} y={300} w={140} h={56} label="MA" mono labelSize="sm" tone={conflict ? 'danger' : 'ink'} />
          <Box x={860} y={300} w={140} h={56} label="MB" mono labelSize="sm" tone={conflict ? 'danger' : 'ink'} />
          <Arrow from={[660, 272]} to={[740, 208]} trim={[0, 4]} tone="faint" />
          <Arrow from={[860, 272]} to={[780, 208]} trim={[0, 4]} tone="faint" />
          <Label x={760} y={250} size="xs" tone="faint">
            subclass of
          </Label>
          <Label x={760} y={300} size="sm" tone="danger" show={conflict} weight={600}>
            ≠
          </Label>

          <Box x={760} y={430} w={180} h={60} label="MC(MA, MB)" mono labelSize="xs" tone="success" fill="soft" show={fixed} glow={c.during(3, 3)} />
          <Arrow from={[720, 400]} to={[670, 330]} trim={[0, 4]} show={fixed} tone="success" />
          <Arrow from={[800, 400]} to={[850, 330]} trim={[0, 4]} show={fixed} tone="success" />
          <Label x={760} y={500} size="xs" mono tone="muted" show={c.at(4)}>
            MC.__mro__: MC → MA → MB → type
          </Label>

          <Label x={270} y={560} size="xs" mono tone="danger" show={c.during(2, 2)} wrap={480}>
            TypeError: metaclass conflict: the metaclass of a derived class must be a (non-strict) subclass of the metaclasses of all its bases
          </Label>
          <Callout
            at={[500, 640]}
            width={880}
            tone="info"
            show={c.at(4)}
            text="MC must be cooperative: if MA and MB both call super().__new__ / super().__init__, one call runs both in MRO order. If either calls type.__new__ directly, the other is skipped."
          />
          <Label x={760} y={590} size="xs" tone="muted" show={c.during(1, 1)} wrap={360}>
            candidates: MA, MB — neither subclasses the other
          </Label>
        </>
      )}

      {phase === 'abc' && (
        <>
          <CodeBlock x={30} y={140} w={940} size="xs" lineH={32} code={ABC_CODE} highlight={abcHl} focus highlightTone={c.during(5, 5) ? 'danger' : 'success'} title="real_world.py" />
          <Label x={500} y={672} size="sm" tone={c.during(5, 5) ? 'danger' : 'success'} wrap={900}>
            {c.during(5, 5) ? 'Shape brings ABCMeta, Tracked brings Registry: unrelated → conflict' : 'type(Square) is ABCRegistry · Square().area() == 4'}
          </Label>
        </>
      )}

      {phase === 'cost' && (
        <>
          <Box x={280} y={330} w={420} h={200} tag="a metaclass" tone="danger" fill="soft">
            <Label x={0} y={-50} size="sm">
              inherited by every subclass
            </Label>
            <Label x={0} y={0} size="sm">
              must merge with every other
            </Label>
            <Label x={0} y={50} size="sm">
              library&apos;s metaclass
            </Label>
          </Box>
          <Box x={720} y={330} w={420} h={200} tag="__init_subclass__ / decorator" tone="success" fill="soft" glow>
            <Label x={0} y={-50} size="sm">
              an ordinary method or call
            </Label>
            <Label x={0} y={0} size="sm">
              found through the normal MRO
            </Label>
            <Label x={0} y={50} size="sm">
              cannot conflict
            </Label>
          </Box>
          <Label x={500} y={540} size="sm" tone="muted" wrap={860}>
            Every metaclass you publish is a constraint on everyone who subclasses your classes.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Metaclass conflicts',
  steps: [
    { caption: 'Two libraries, each with its own metaclass: `A` is built by `MA`, `B` by `MB`. Both metaclasses are plain subclasses of `type` and know nothing about each other.' },
    { caption: 'Now `class C(A, B)`. The candidates are `MA` and `MB` — and **neither** is a subclass of the other. Chapter 3\'s rule has no winner.' },
    {
      caption: 'The class statement fails immediately with **`TypeError: metaclass conflict`**. `C` must be an instance of both `MA` and `MB`, and no existing metaclass is both.',
      duration: 8500,
      checkpoint: {
        prompt: '`type(A)` is `MA`, `type(B)` is `MB`, both unrelated subclasses of `type`. What does `class C(A, B): pass` do?',
        options: ['Uses MA — the first base wins', 'Uses type — the common ancestor', 'TypeError: metaclass conflict'],
        answer: 2,
        explanation: 'No candidate is a subclass of all the others, so no metaclass can make C a valid instance of both MA and MB.',
      },
      notes: 'Error text verified on CPython 3.12.3.',
    },
    {
      caption: 'The fix: create a metaclass that **is** both — `class MC(MA, MB)` — and pass it explicitly. Now `MC` subclasses every candidate, so it wins and `type(C)` is `MC`.',
      duration: 9000,
      notes: 'Verified on CPython 3.12.3. The explicit keyword is needed because MC is not the metaclass of any base. Afterwards, subclasses of C inherit MC automatically.',
    },
    {
      caption: 'Merging only works if the metaclasses **cooperate**. `MC.__mro__` is `MC → MA → MB → type`; when each `__new__`/`__init__` calls `super()`, one call runs all of them in that order (see `py.mro-c3`).',
      duration: 10500,
    },
    {
      caption: 'This happens in real code. `Shape` inherits from `abc.ABC`, so its metaclass is `ABCMeta`. Mix it with a class built by your own `Registry` metaclass and **`Square`** cannot be defined.',
      duration: 9000,
      notes: 'Verified on CPython 3.12.3. The same clash is commonly reported when mixing ABC with framework classes that have their own metaclass (e.g. Django models, Qt wrapper classes) — framework details vary by version and are not verified here.',
    },
    { caption: 'Same fix: `class ABCRegistry(ABCMeta, Registry)` and `metaclass=ABCRegistry`. It works — but now every user who mixes in a third metaclass needs yet another merged one.' },
    {
      caption: 'That is the real cost of a metaclass: it is **viral**. Every subclass inherits it and every combination with another library must merge it. `__init_subclass__` and class decorators are ordinary code and can never conflict — the next chapter replaces most metaclasses with them.',
      duration: 11500,
    },
  ],
  Scene,
});
