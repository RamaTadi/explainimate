'use client';
import { Graph, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';
import { SeqRows, type SeqRow } from '../merge-view';

interface Frame {
  rows: SeqRow[];
  out: string[];
  /** Class being considered (accent in the graph). */
  cand?: string;
  msg: string;
  msgTone?: Tone;
}

const r = (label: string, items: string[], tones?: Record<number, Tone>): SeqRow => ({ label, items, tones });

const FRAMES: Frame[] = [
  { rows: [r('L[B]', ['B', 'A', 'O']), r('L[C]', ['C', 'A', 'O']), r('bases', ['B', 'C'])], out: [], msg: 'parents first: L[A] = A O, so L[B] = B A O and L[C] = C A O' },
  { rows: [r('L[B]', ['B', 'A', 'O']), r('L[C]', ['C', 'A', 'O']), r('bases', ['B', 'C'])], out: ['D'], msg: 'L[D] = D + merge(L[B], L[C], [B, C])' },
  { rows: [r('L[B]', ['B', 'A', 'O'], { 0: 'accent' }), r('L[C]', ['C', 'A', 'O']), r('bases', ['B', 'C'], { 0: 'accent' })], out: ['D'], cand: 'B', msg: 'head B — tails are [A O], [A O], [C]: no B → good', msgTone: 'success' },
  { rows: [r('L[B]', ['A', 'O']), r('L[C]', ['C', 'A', 'O']), r('bases', ['C'])], out: ['D', 'B'], msg: 'B appended and removed from the front of every list' },
  { rows: [r('L[B]', ['A', 'O'], { 0: 'danger' }), r('L[C]', ['C', 'A', 'O'], { 1: 'danger' }), r('bases', ['C'])], out: ['D', 'B'], cand: 'A', msg: 'head A — but A is in the tail of [C A O] → not good yet', msgTone: 'danger' },
  { rows: [r('L[B]', ['A', 'O']), r('L[C]', ['A', 'O']), r('bases', [])], out: ['D', 'B', 'C'], cand: 'C', msg: 'next list’s head: C is in no tail → good, take it', msgTone: 'success' },
  { rows: [r('L[B]', ['O']), r('L[C]', ['O']), r('bases', [])], out: ['D', 'B', 'C', 'A'], cand: 'A', msg: 'restart at list 1: A is in no tail now → take it', msgTone: 'success' },
  { rows: [r('L[B]', []), r('L[C]', []), r('bases', [])], out: ['D', 'B', 'C', 'A', 'O'], cand: 'O', msg: 'O is good → every list is empty: done', msgTone: 'success' },
  { rows: [r('L[B]', []), r('L[C]', []), r('bases', [])], out: ['D', 'B', 'C', 'A', 'O'], msg: 'A waited until every subclass of A (B and C) was placed', msgTone: 'accent' },
];

function Scene() {
  const c = useLessonClock();
  const f = FRAMES[Math.min(c.step, FRAMES.length - 1)]!;
  const nodeTone = (id: string): Tone | undefined => (f.cand === id ? (f.msgTone === 'danger' ? 'danger' : 'accent') : f.out.includes(id) ? 'success' : undefined);
  const outTones: Record<number, Tone> = [3, 5, 6, 7].includes(c.step) ? { [f.out.length - 1]: 'success' } : {};
  return (
    <>
      <SceneTitle sub="CPython 3.12 · O stands for object">C3 on the diamond, step by step</SceneTitle>
      <Graph
        directed
        r={30}
        nodes={[
          { id: 'A', x: 830, y: 260, tone: nodeTone('A') },
          { id: 'B', x: 740, y: 350, tone: nodeTone('B') },
          { id: 'C', x: 920, y: 350, tone: nodeTone('C') },
          { id: 'D', x: 830, y: 450, tone: nodeTone('D') },
          { id: 'O', x: 830, y: 170, tone: nodeTone('O') },
        ]}
        edges={[
          { from: 'D', to: 'B' },
          { from: 'D', to: 'C' },
          { from: 'B', to: 'A' },
          { from: 'C', to: 'A' },
          { from: 'A', to: 'O' },
        ]}
      />
      <SeqRows rows={f.rows} x={60} y={210} gap={90} labelW={130} />
      <Label x={60} y={520} anchor="start" size="sm" mono tone="accent" show={c.at(1)}>
        L[D]
      </Label>
      <SeqRows rows={[{ label: '', items: f.out, tones: outTones }]} x={60} y={520} labelW={130} show={c.at(1)} />
      <Label x={500} y={650} size="sm" tone={f.msgTone ?? 'muted'} wrap={860}>
        {f.msg}
      </Label>
      <Label x={830} y={530} size="sm" mono tone="accent" show={c.at(7)}>
        = D.__mro__ ✓
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'C3 on the diamond, step by step',
  steps: [
    {
      caption: 'Work bottom-up. `A` has one base, so `L[A] = [A, O]`. `B` and `C` each have one base too: `L[B] = [B, A, O]`, `L[C] = [C, A, O]`.',
      notes: 'O stands for object throughout; Python prints it as <class \'object\'>.',
    },
    { caption: 'For `D`, write `D` first, then merge three lists: `L[B]`, `L[C]`, and the bases in written order, `[B, C]`.' },
    { caption: 'Head of the first list: **B**. The tails are `[A, O]`, `[A, O]` and `[C]` — no `B` anywhere. So `B` is **good**.' },
    { caption: 'Append `B` to the result and strike it from the front of every list where it is the head: `L[B]` becomes `[A, O]`, and the bases list becomes `[C]`.' },
    {
      caption: 'Back to the first list. Its head is now **A** — but `A` still appears in the **tail** of `[C, A, O]`. Taking it now would put `A` before its subclass `C`. **Reject** it for now.',
      duration: 9000,
      checkpoint: {
        prompt: 'The lists are [A, O], [C, A, O] and [C]. Is A (the first head) good?',
        options: ['Yes — take A', 'No — A is in the tail of [C, A, O]'],
        answer: 1,
        explanation: 'A head must appear in no tail. A is still “owed” to C, which must come first (children before parents).',
      },
    },
    { caption: 'Try the next list’s head: **C**. It appears in no tail, so it is good. Append `C` and remove it from the fronts: `[A, O]`, `[A, O]`, `[ ]`.' },
    { caption: 'Every pick restarts at the first list. Its head **A** is now in no tail — both subclasses of `A` are placed — so `A` is appended.' },
    {
      caption: 'Finally **O** is good. All lists are empty: `L[D] = [D, B, C, A, O]` — exactly the `D.__mro__` Python printed in chapter 1.',
      duration: 7500,
    },
    { caption: 'The whole trick was the rejection of `A`: a class is held back until every class that lists it as a base has been placed. That is what turns depth-first’s `D, B, A, C` into `D, B, C, A`.' },
  ],
  Scene,
});
