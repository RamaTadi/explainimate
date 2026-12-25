'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const POS = { A: [500, 245], B: [260, 395], C: [740, 395], D: [500, 545] } as const;
type K = keyof typeof POS;
const ORDER: K[] = ['D', 'B', 'C', 'A'];

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const placed = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 5 }) as number;
  const current = c.pick({ 0: '', 2: 'D', 3: 'B', 4: 'C', 5: 'A', 6: '' });
  const chips = ['D', 'B', 'C', 'A', 'object'];
  return (
    <>
      <SceneTitle sub="class D(B, C), where B and C both inherit from A">The diamond and the search order</SceneTitle>
      {!summary && (
        <>
          {(Object.keys(POS) as K[]).map((k) => (
            <Box key={k} x={POS[k][0]} y={POS[k][1]} w={150} h={66} label={k} mono tone={current === k ? 'accent' : 'ink'} fill={current === k ? 'soft' : 'surface'} glow={current === k} show={c.at(1)} />
          ))}
          <Arrow from={[POS.D[0] - 40, POS.D[1] - 33]} to={[POS.B[0] + 40, POS.B[1] + 33]} show={c.at(1)} tone="muted" trim={0} />
          <Arrow from={[POS.D[0] + 40, POS.D[1] - 33]} to={[POS.C[0] - 40, POS.C[1] + 33]} show={c.at(1)} tone="muted" trim={0} />
          <Arrow from={[POS.B[0] + 40, POS.B[1] - 33]} to={[POS.A[0] - 40, POS.A[1] + 33]} show={c.at(1)} tone="muted" trim={0} />
          <Arrow from={[POS.C[0] - 40, POS.C[1] - 33]} to={[POS.A[0] + 40, POS.A[1] + 33]} show={c.at(1)} tone="muted" trim={0} />
          <Label x={150} y={470} size="xs" tone="faint" show={c.at(1)}>
            arrow = inherits from
          </Label>
          <Label x={500} y={625} size="sm" tone="info" wrap={900} show={c.during(2, 2)}>
            rule 1: a class comes before its parents, so D goes first
          </Label>
          <Label x={500} y={625} size="sm" tone="info" wrap={900} show={c.during(3, 3)}>
            rule 2: bases keep the order written, D(B, C): B before C. A must wait for both
          </Label>
          <Label x={500} y={625} size="sm" tone="info" wrap={900} show={c.during(4, 4)}>
            C next. Now both children of A are placed
          </Label>
          <Label x={500} y={625} size="sm" tone="success" wrap={900} show={c.during(5, 5)}>
            A last, then object, the parent of every class
          </Label>
          <Label x={500} y={625} size="sm" tone="accent" wrap={900} show={c.during(6, 7)}>
            inside B, super() = the NEXT class in this list: C, not A
          </Label>
          {chips.slice(0, placed).map((ch, i) => (
            <Box key={ch} x={170 + i * 165} y={695} w={140} h={56} label={`${i + 1}  ${ch}`} mono labelSize="sm" tone={c.during(6, 7) && ch === 'C' ? 'accent' : 'success'} fill="soft" />
          ))}
          <Arrow from={[260 + 70, 695]} to={[170 + 2 * 165 - 70, 695]} bend={-0.5} tone="accent" label="super()" labelOffset={-8} show={c.during(6, 7)} trim={[0, 4]} />
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            D → B → C → A → object
          </Label>
          <Label x={500} y={350} size="md" mono tone="accent">
            D.__mro__
          </Label>
          <Label x={500} y={450} size="sm" tone="muted" wrap={780}>
            children before parents, bases in written order. super() means the next class in this list.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The diamond and the search order',
  steps: [
    { caption: 'A class can inherit from several parents. `D(B, C)` has two, and both of them inherit from `A`. If `D`, `B`, `C` and `A` all define `greet`, which one does Python try first?' },
    { caption: 'This shape is called the **diamond**. Arrows point from a class to the parent it inherits from.' },
    { caption: 'Python builds one search list, the **MRO** (method resolution order). Rule 1: a class always comes **before** its parents. So `D` is first.', duration: 7500 },
    {
      caption: 'Rule 2: parents keep the order you wrote them in, so `B` comes before `C`. `A` cannot come yet, because it has to wait until both `B` and `C` are placed.',
      duration: 8000,
      checkpoint: {
        prompt: 'After `D` and `B`, which class does Python search next?',
        options: ['`A`, the parent of `B`', '`C`, because `A` must wait for both children'],
        answer: 1,
        explanation: 'A class always comes before its parents, and A is a parent of both B and C. A therefore waits until both are in the list.',
      },
    },
    { caption: 'Next is `C`. Now both children of `A` are placed.' },
    { caption: 'Now `A` can go in, and finally `object`, the parent of every class. The order is `D, B, C, A, object`, stored as `D.__mro__`.', duration: 8000 },
    { caption: 'Now `super()`. It does **not** mean "my parent". It means "the next class in the MRO". Inside `B`, `super()` reaches `C`, not `A`, when the object is a `D`.', duration: 8500 },
    { caption: 'That is why `D().greet()` prints `D B C A`: each class calls `super()`, and each class in the list runs exactly once.', duration: 7500 },
    { caption: 'Remember: the **MRO** puts children before parents and keeps your written order, and `super()` follows that list. If no such order exists, Python raises a `TypeError`.', duration: 8500 },
  ],
  Scene,
});
