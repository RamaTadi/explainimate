'use client';
import { Callout, Cells, CodeBlock, Graph, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE = `class A:
    def greet(self): print("A")
class B(A):
    def greet(self):
        print("B"); super().greet()
class C(A):
    def greet(self):
        print("C"); super().greet()
class D(B, C):
    def greet(self):
        print("D"); super().greet()

D().greet()`;

function Scene() {
  const c = useLessonClock();
  const out = c.pick<string[]>({ 0: [], 2: ['D'], 3: ['D', 'B'], 4: ['D', 'B', 'C'], 5: ['D', 'B', 'C', 'A'] });
  const active = c.pick<string | null>({ 0: null, 2: 'D', 3: 'B', 4: 'C', 5: 'A', 6: null });
  const tone = (id: string): Tone | undefined => (active === id ? 'accent' : out.includes(id) && c.during(2, 5) ? 'success' : undefined);
  const hot = (a: string, b: string): Tone => (c.during(3, 5) && out.includes(a) && out.includes(b) && out.indexOf(b) === out.indexOf(a) + 1 ? 'accent' : 'muted');
  return (
    <>
      <SceneTitle sub="CPython 3.12 · one call, four classes">The diamond puzzle</SceneTitle>
      <CodeBlock
        x={40}
        y={140}
        w={500}
        size="xs"
        lineH={36}
        code={CODE}
        highlight={c.pick({ 0: [1, 3, 6, 9], 1: [5, 8, 11], 2: [13, 11], 3: [5], 4: [8], 5: [2], 6: [] })}
        focus={c.during(1, 5)}
      />
      <Graph
        directed
        r={36}
        nodes={[
          { id: 'A', x: 770, y: 190, tone: tone('A') },
          { id: 'B', x: 660, y: 320, tone: tone('B') },
          { id: 'C', x: 880, y: 320, tone: tone('C') },
          { id: 'D', x: 770, y: 450, tone: tone('D') },
        ]}
        edges={[
          { from: 'D', to: 'B', tone: hot('D', 'B') },
          { from: 'D', to: 'C', tone: c.during(4, 5) ? 'faint' : 'muted' },
          { from: 'B', to: 'A', tone: c.during(3, 5) ? 'faint' : 'muted' },
          { from: 'C', to: 'A', tone: hot('C', 'A') },
          ...(c.during(4, 5) ? [{ from: 'B', to: 'C', tone: 'accent' as const, dashed: true, directed: true, label: 'super()' }] : []),
        ]}
      />
      <Label x={770} y={140} size="xs" tone="faint" show={c.at(0)}>
        arrows point from subclass to base
      </Label>
      <Label x={580} y={560} anchor="start" size="sm" tone="muted" show={c.during(2, 6)}>
        printed:
      </Label>
      <Cells x={580} y={620} cell={64} values={out} keys={out} indices={false} highlight={c.at(4) && !c.at(6) ? { 2: 'accent' } : {}} show={c.during(2, 6)} />
      <Label x={580} y={700} anchor="start" size="sm" mono tone="accent" show={c.at(6)}>
        D.__mro__ = (D, B, C, A, object)
      </Label>
      <Callout at={[770, 600]} width={400} show={c.at(7)} tone="accent" text="Where does that order come from — and why did B’s super() go to C, not to its parent A?" />
    </>
  );
}

export default defineChapter({
  title: 'The diamond puzzle',
  steps: [
    {
      caption: 'Four classes form a **diamond**: `B` and `C` both inherit from `A`, and `D` inherits from both, listing `B` first: `class D(B, C)`.',
    },
    { caption: 'Every `greet` prints its own name and then calls `super().greet()`. Each class only “knows” the bases written in its own class statement.' },
    { caption: 'We call `D().greet()`. `D.greet` runs first and prints **D**, then calls `super().greet()`.' },
    { caption: '`D`’s `super()` reaches `B`. That looks like “call my first parent”: **B** is printed, then `B` calls `super().greet()` too.' },
    {
      caption: '`B`’s `super()` does **not** go to `A`, its only parent. It goes *sideways* to **C** — a class `B` never mentions.',
      duration: 8000,
      checkpoint: {
        prompt: '`class B(A)` calls `super().greet()`. We are inside `D().greet()`. What prints right after “B”?',
        options: ['A — B’s parent', 'C', 'Nothing — the chain stops at B'],
        answer: 1,
        explanation: '`super()` follows the method resolution order of the instance’s class, `D`: D → B → C → A. After B comes C.',
      },
      notes: 'Verified with python3 (3.13; identical in 3.12): output is D, B, C, A on separate lines.',
    },
    { caption: 'Then `C` calls `super().greet()` and reaches **A**. Output: D, B, C, A. Each method ran **exactly once** — `A` was not called twice.' },
    {
      caption: 'That order is not an accident. It is stored on the class as `D.__mro__`, the **method resolution order**: `(D, B, C, A, object)`. Every attribute lookup on a `D` walks it left to right.',
      notes: '`D.mro()` returns the same order as a list; `__mro__` is the cached tuple computed when the class is created.',
    },
    { caption: 'Two questions drive this lesson: **how** Python computes that list (the **C3 linearization**), and **why** `super()` follows it instead of “the parent”.' },
  ],
  Scene,
});
