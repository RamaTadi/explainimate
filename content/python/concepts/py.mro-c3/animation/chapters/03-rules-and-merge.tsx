'use client';
import { Box, Brace, Cells, Dim, Label, Place, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const RULES = [
  { label: '1 · children before parents', sub: 'every class appears before all of its bases' },
  { label: '2 · local precedence order', sub: 'class D(B, C): B comes before C, as written' },
  { label: '3 · monotonicity', sub: 'if X precedes Y in a base’s MRO, it does in every subclass’s MRO' },
];

const ALGO = [
  'look at the head of the first list',
  'good = in no list’s tail → append it, remove it everywhere',
  'not good → try the head of the next list',
  'all lists empty → done · no good head at all → TypeError',
];

function Scene() {
  const c = useLessonClock();
  const phase2 = c.at(4);
  const lx = 330;
  return (
    <>
      <SceneTitle sub="what any valid MRO must satisfy, and how C3 builds one">Three promises and one formula</SceneTitle>
      {!phase2 &&
        RULES.map((r, i) => (
          <Dim key={r.label} when={c.at(3) || (c.at(i + 1) && i < 3 && c.step !== i)} to={0.4}>
            <Box x={500} y={190 + i * 105} w={880} h={84} label={r.label} sub={r.sub} labelSize="sm" tone={c.step === i ? 'accent' : 'ink'} fill={c.step === i ? 'soft' : 'surface'} show={c.at(i)} />
          </Dim>
        ))}
      <Place x={500} y={phase2 ? 175 : 560} show={c.at(3)}>
        <Label size="md" mono tone="accent">
          L[C] = C + merge(L[B1], …, L[Bn], [B1, …, Bn])
        </Label>
      </Place>
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={c.during(3, 3)}>
        the linearization of C is C itself, then a merge of its bases’ linearizations and the list of bases
      </Label>

      <Cells x={lx} y={280} cell={64} values={['B', 'A', 'O']} indices={false} show={phase2} highlight={c.during(4, 4) ? { 0: 'accent' } : {}} />
      <Pointer x={cellX(lx, 0, 64)} y={322} dir="up" label="head" show={c.during(4, 8)} length={34} />
      <Brace x1={cellX(lx, 1, 64) - 32} x2={cellX(lx, 2, 64) + 32} y={322} label="tail" show={c.during(4, 8)} />
      <Label x={lx - 20} y={280} anchor="end" size="sm" mono tone="muted" show={phase2}>
        a list:
      </Label>
      {ALGO.map((a, i) => (
        <Box key={a} x={500} y={440 + i * 74} w={880} h={62} label={`${i + 1}. ${a}`} labelSize="sm" tone={i === 3 && c.at(7) ? 'danger' : c.step === i + 4 ? 'accent' : 'ink'} fill={c.step === i + 4 ? 'soft' : 'surface'} show={c.at(i + 4)} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Three promises and one formula',
  steps: [
    { caption: 'C3 guarantees three things. First: **children before parents**. A class always appears in an MRO before every one of its bases, so overrides beat what they override.' },
    { caption: 'Second: **local precedence order**. The order you write the bases in, `class D(B, C)`, is respected: `B` is searched before `C` everywhere in `D`’s MRO.' },
    {
      caption: 'Third: **monotonicity**. If `X` comes before `Y` in a base’s MRO, it comes before `Y` in the MRO of every subclass. Subclassing never reshuffles your parents’ lookup order.',
      notes: 'Formally: L[base] is preserved as a subsequence of L[subclass]. This is the property Python 2.2’s rule lacked.',
    },
    {
      caption: 'C3 is one recursive formula: the linearization of `C` is `C` itself, followed by a **merge** of each base’s linearization and the list of bases in written order.',
      duration: 7500,
      notes: 'This is the formula in Simionato’s “The Python 2.3 Method Resolution Order”. The final [B1, …, Bn] list is what enforces local precedence order.',
    },
    { caption: 'The merge works on **heads** and **tails**. The head is a list’s first element; the tail is everything after it. Step one: look at the head of the first list.' },
    { caption: 'A head is **good** if it appears in **no list’s tail** — nobody still needs to place a subclass of it first. A good head is appended to the result and removed from the front of every list.' },
    { caption: 'If the head is not good, skip it **for now** and try the head of the next list. After every successful pick, start again from the first list.' },
    {
      caption: 'When every list is empty, the result is the MRO. If at some point **no** list has a good head, no order can satisfy all three rules: Python refuses to create the class.',
      checkpoint: {
        prompt: 'Suppose every remaining head appears in some other list’s tail. What does CPython do?',
        options: ['Picks the leftmost head anyway', 'Raises TypeError when the class statement runs', 'Falls back to depth-first order'],
        answer: 1,
        explanation: 'There is no consistent order, so `type.__new__` raises `TypeError: Cannot create a consistent method resolution order (MRO)…` — at class-definition time, not at call time.',
      },
    },
    {
      caption: 'Base cases make the recursion finish: `L[object] = [object]`, and a class with one base is simply itself plus that base’s MRO. We write `O` for `object` from here on.',
      notes: 'Single base: L[B] = B + merge(L[A], [A]) = B + L[A], because merge with one list plus its own head just copies it.',
    },
  ],
  Scene,
});
