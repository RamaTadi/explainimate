'use client';
import { Box, Callout, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class B(A):
    def greet(self):
        print("B")
        super().greet()
        # super(B, self).greet()`;

const ALGO = ['mro = type(self).__mro__', 'i = mro.index(B)', 'search mro[i+1:] for greet'];

function Scene() {
  const c = useLessonClock();
  const rowX = 60;
  return (
    <>
      <SceneTitle sub="super(B, self): “the class after B in type(self).__mro__”">super() is not “my parent”</SceneTitle>
      <CodeBlock x={40} y={140} w={520} code={CODE} size="sm" lineH={42} highlight={c.pick({ 0: [4], 1: [4, 5], 2: [5], 3: [] })} focus={c.during(1, 2)} />
      <Label x={60} y={420} anchor="start" size="sm" tone="muted" show={c.during(0, 0)}>
        common belief: super() = “call my parent, A”
      </Label>
      <Label x={60} y={420} anchor="start" size="sm" tone="muted" show={c.during(1, 1)}>
        compiler supplies __class__ (= B) and self
      </Label>
      {ALGO.map((a, i) => (
        <Box key={a} x={785} y={190 + i * 88} w={390} h={68} label={a} mono labelSize="sm" tone={c.step === 2 ? 'accent' : 'ink'} fill={c.step === 2 ? 'soft' : 'surface'} show={c.at(2)} delay={i * 0.15} />
      ))}

      <Label x={rowX} y={470} anchor="start" size="sm" mono tone="muted" show={c.at(3)}>
        type(self) is B
      </Label>
      <Cells x={rowX} y={520} cell={60} values={['B', 'A', 'O']} indices={false} highlight={{ 0: 'muted', 1: 'success' }} show={c.at(3)} />
      <Pointer x={cellX(rowX, 1, 60)} y={555} dir="up" label="next" tone="success" length={28} show={c.at(3)} />

      <Label x={500} y={470} anchor="start" size="sm" mono tone="muted" show={c.at(4)}>
        type(self) is D
      </Label>
      <Cells x={500} y={520} cell={60} values={['D', 'B', 'C', 'A', 'O']} indices={false} highlight={{ 1: 'muted', 2: 'accent' }} show={c.at(4)} />
      <Pointer x={cellX(500, 2, 60)} y={555} dir="up" label="next" tone="accent" length={28} show={c.at(4)} />

      <Callout at={[500, 680]} width={880} show={c.during(5, 5)} tone="accent" text="Same source line, different target: the instance’s class decides at run time." />
      <Callout at={[500, 680]} width={880} show={c.during(6, 6)} tone="muted" text="If C had no greet, the search would just continue right: D → B → (C skipped) → A." />
      <Callout at={[500, 680]} width={880} show={c.during(7, 7)} tone="warning" text="super() works for any attribute. Zero-arg form only inside a class body: else RuntimeError." />
      <Callout at={[500, 680]} width={880} show={c.at(8)} tone="danger" text="A method that forgets super() ends the chain for every class after it in the MRO." />
    </>
  );
}

export default defineChapter({
  title: 'super() is not “my parent”',
  steps: [
    { caption: 'Here is `B.greet` from the diamond. The common mental model: `super()` means “call my parent”, and `B`’s parent is `A`.' },
    {
      caption: 'Zero-argument `super()` is shorthand for `super(B, self)`. The compiler gives the method a hidden `__class__` cell holding **the class where the method was defined** (`B`), and passes the first argument (`self`).',
      notes: 'Because the method body mentions super, CPython 3.12 creates an implicit __class__ closure cell (B.greet.__closure__[0].cell_contents is B — verified). It is not "the class of self".',
    },
    {
      caption: '`super(B, self)` returns a proxy. Looking up `greet` on it takes `type(self).__mro__`, finds `B` in it, and searches only the classes **after** `B`.',
      notes: 'Simplified model of super_getattro in Objects/typeobject.c; for super(B, obj), obj must be an instance of B (or a subclass).',
    },
    { caption: 'If `self` is a plain `B()`, the MRO is `B, A, O`. The class after `B` is `A`, so here — and only here — “parent” happens to be right.' },
    {
      caption: 'If `self` is a `D()`, the MRO is `D, B, C, A, O`. The class after `B` is **C**. Same code in `B`, different destination.',
      duration: 8000,
      checkpoint: {
        prompt: 'Inside `B.greet`, `self` is a `D` instance. Where does `super().greet()` go?',
        options: ['A.greet', 'C.greet'],
        answer: 1,
        explanation: 'super(B, self) searches type(self).__mro__ after B. For a D that is C, then A.',
      },
    },
    { caption: 'So `super()` is decided at **run time** by the instance’s class, not when `B` was written. That is what lets `D` slot `C` in between `B` and `A` without editing either.' },
    {
      caption: 'The search skips classes that do not define the name and keeps moving right. If `C` had no `greet`, `B`’s `super()` would land on `A` even for a `D`.',
      notes: 'Verified: with C1 lacking hi(), D1().hi() returns "B1>A1".',
    },
    {
      caption: '`super()` works for any attribute — methods, classmethods, properties — not only `__init__`. The zero-argument form needs the `__class__` cell, so outside a class body it raises `RuntimeError`.',
      notes: 'Verified messages: "RuntimeError: super(): __class__ cell not found" (plain function) and "RuntimeError: super(): no arguments" (method with no parameters).',
    },
    { caption: 'The consequence: a chain of `super()` calls only works if **every** class in it cooperates. One method that does not call `super()` silently cuts off everyone after it in the MRO.' },
  ],
  Scene,
});
