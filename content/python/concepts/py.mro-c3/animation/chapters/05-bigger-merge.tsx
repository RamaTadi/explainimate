'use client';
import { CodeBlock, Graph, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';
import { SeqRows, type SeqRow } from '../merge-view';

const CODE = `O = object
class D(O): pass
class E(O): pass
class F(O): pass
class B(D, E): pass
class C(D, F): pass
class A(B, C): pass`;

interface Frame {
  rows: SeqRow[];
  outLabel: string;
  out: string[];
  cand?: string;
  bad?: boolean;
  msg: string;
  msgTone?: Tone;
}
const r = (label: string, items: string[], tones?: Record<number, Tone>): SeqRow => ({ label, items, tones });
const LB = ['B', 'D', 'E', 'O'];
const LC = ['C', 'D', 'F', 'O'];

const FRAMES: Frame[] = [
  { rows: [], outLabel: '', out: [], msg: 'the example from Python’s own MRO write-up' },
  { rows: [r('L[D]', ['D', 'O']), r('L[E]', ['E', 'O']), r('L[F]', ['F', 'O'])], outLabel: '', out: [], msg: 'one base each → each is itself + [O]' },
  { rows: [r('L[D]', ['D', 'O']), r('L[E]', ['E', 'O']), r('bases', ['D', 'E'])], outLabel: 'L[B]', out: LB, msg: 'L[B] = B + merge([D O], [E O], [D E]) = B D E O' },
  { rows: [r('L[D]', ['D', 'O']), r('L[F]', ['F', 'O']), r('bases', ['D', 'F'])], outLabel: 'L[C]', out: LC, msg: 'L[C] = C + merge([D O], [F O], [D F]) = C D F O' },
  { rows: [r('L[B]', LB, { 0: 'accent' }), r('L[C]', LC), r('bases', ['B', 'C'], { 0: 'accent' })], outLabel: 'L[A]', out: ['A'], cand: 'B', msg: 'L[A] = A + merge(L[B], L[C], [B C]) · head B is good', msgTone: 'success' },
  { rows: [r('L[B]', ['D', 'E', 'O'], { 0: 'danger' }), r('L[C]', LC, { 1: 'danger' }), r('bases', ['C'])], outLabel: 'L[A]', out: ['A', 'B'], cand: 'D', bad: true, msg: 'head D is in the tail of [C D F O] → skip', msgTone: 'danger' },
  { rows: [r('L[B]', ['D', 'E', 'O']), r('L[C]', ['D', 'F', 'O']), r('bases', [])], outLabel: 'L[A]', out: ['A', 'B', 'C'], cand: 'C', msg: 'next head C is good → take it', msgTone: 'success' },
  { rows: [r('L[B]', ['O']), r('L[C]', ['F', 'O']), r('bases', [])], outLabel: 'L[A]', out: ['A', 'B', 'C', 'D', 'E'], cand: 'E', msg: 'D is good now → take; then E is good → take', msgTone: 'success' },
  { rows: [r('L[B]', ['O'], { 0: 'danger' }), r('L[C]', ['F', 'O'], { 1: 'danger' }), r('bases', [])], outLabel: 'L[A]', out: ['A', 'B', 'C', 'D', 'E', 'F'], cand: 'F', msg: 'O is in the tail of [F O] → skip; F is good → take', msgTone: 'warning' },
  { rows: [r('L[B]', []), r('L[C]', []), r('bases', [])], outLabel: 'L[A]', out: ['A', 'B', 'C', 'D', 'E', 'F', 'O'], msg: 'A.__mro__ = (A, B, C, D, E, F, object) ✓', msgTone: 'accent' },
];

function Scene() {
  const c = useLessonClock();
  const f = FRAMES[Math.min(c.step, FRAMES.length - 1)]!;
  const placed = c.at(4) ? f.out : [];
  const nodeTone = (id: string): Tone | undefined => (f.cand === id ? (f.bad ? 'danger' : 'accent') : placed.includes(id) ? 'success' : undefined);
  const last = c.at(9) ? {} : f.out.length && (c.step === 6 || c.step === 7 || c.step === 8) ? { [f.out.length - 1]: 'success' as Tone } : {};
  return (
    <>
      <SceneTitle sub="six classes, two diamonds sharing D">A bigger merge</SceneTitle>
      <Graph
        directed
        r={28}
        nodes={[
          { id: 'O', x: 810, y: 170, tone: nodeTone('O') },
          { id: 'D', x: 710, y: 280, tone: nodeTone('D') },
          { id: 'E', x: 810, y: 280, tone: nodeTone('E') },
          { id: 'F', x: 910, y: 280, tone: nodeTone('F') },
          { id: 'B', x: 740, y: 400, tone: nodeTone('B') },
          { id: 'C', x: 880, y: 400, tone: nodeTone('C') },
          { id: 'A', x: 810, y: 510, tone: nodeTone('A') },
        ]}
        edges={[
          { from: 'D', to: 'O' },
          { from: 'E', to: 'O' },
          { from: 'F', to: 'O' },
          { from: 'B', to: 'D' },
          { from: 'B', to: 'E' },
          { from: 'C', to: 'D' },
          { from: 'C', to: 'F' },
          { from: 'A', to: 'B' },
          { from: 'A', to: 'C' },
        ]}
      />
      <CodeBlock x={60} y={150} w={480} code={CODE} lineH={44} show={c.step === 0} />
      <SeqRows rows={f.rows} x={60} y={200} gap={88} cell={56} labelW={120} show={c.at(1)} />
      <Label x={60} y={500} anchor="start" size="sm" mono tone="accent" show={c.at(2)}>
        {f.outLabel}
      </Label>
      <SeqRows rows={[{ label: '', items: f.out, tones: last }]} x={60} y={500} cell={56} labelW={120} show={c.at(2)} />
      <Label x={500} y={640} size="sm" tone={f.msgTone ?? 'muted'} wrap={860} mono={c.at(9)}>
        {f.msg}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A bigger merge',
  steps: [
    {
      caption: 'A harder hierarchy, taken from the Python documentation’s MRO write-up: `B` inherits from `D` and `E`, `C` from `D` and `F`, and `A` from `B` and `C`. `D` is shared.',
      notes: 'Source: Michele Simionato, “The Python 2.3 Method Resolution Order” (docs.python.org/3/howto/mro.html). Output re-verified with python3: A, B, C, D, E, F, object.',
    },
    { caption: 'Bottom-up again. `D`, `E` and `F` have one base each, so each linearization is the class followed by `O`.' },
    { caption: '`L[B] = B + merge([D, O], [E, O], [D, E])`. `D` is good. Then `O` must wait — it is in the tail of `[E, O]` — so `E` goes, then `O`: **B D E O**.' },
    { caption: 'Likewise `L[C] = C + merge([D, O], [F, O], [D, F])` = **C D F O**. Now we have everything `A` needs.' },
    { caption: '`L[A] = A + merge(L[B], L[C], [B, C])`. The first head, **B**, is in no tail. Take it.' },
    { caption: 'Next head: **D**. But `D` sits in the tail of `[C, D, F, O]` — `C` is a subclass of `D` that has not been placed. Skip it.' },
    { caption: 'The next list’s head, **C**, is good. Take it. Notice how `D` is waiting for **both** of its subclasses, `B` and `C`, just like `A` did in the diamond.' },
    { caption: 'With `C` placed, **D** is good and goes next. Then **E**: the only other list starts with `F`, and `E` is in no tail.' },
    {
      caption: 'Now the first head is **O** — but `O` is in the tail of `[F, O]`. Skip it; **F** is good, so `F` goes first.',
      checkpoint: {
        prompt: 'Lists are [O] and [F, O]. Which class is appended next?',
        options: ['O — it is the first head', 'F — O is still in the tail of [F, O]'],
        answer: 1,
        explanation: 'O is the base of F, so it must wait until F is placed. Only then does O become good.',
      },
    },
    {
      caption: 'Finally `O`. Result: **A B C D E F O**. `D` came after both `B` and `C`, yet before `E` and `F` — preserving both local orders `(D, E)` and `(D, F)`. A plain depth-first walk could not have produced this.',
      duration: 10000,
      notes: 'Depth-first-keep-first would give A B D O E C F; that is wrong in several ways (O before E, D before C).',
    },
  ],
  Scene,
});
