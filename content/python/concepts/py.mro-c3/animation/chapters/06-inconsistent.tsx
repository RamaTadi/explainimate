'use client';
import { Box, CodeBlock, Graph, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';
import { SeqRows, type SeqRow } from '../merge-view';

const CODE = `class X: pass
class Y: pass
class P(X, Y): pass   # X before Y
class Q(Y, X): pass   # Y before X
class Z(P, Q): pass   # ?`;

const CODE2 = `class Base: pass
class Sub(Base): pass
class Bad(Base, Sub): pass   # TypeError
class Good(Sub, Base): pass  # Good, Sub, Base, object`;

const r = (label: string, items: string[], tones?: Record<number, Tone>): SeqRow => ({ label, items, tones });
const LP = ['P', 'X', 'Y', 'O'];
const LQ = ['Q', 'Y', 'X', 'O'];

const ROWS: Record<number, SeqRow[]> = {
  1: [r('L[P]', LP), r('L[Q]', LQ)],
  2: [r('L[P]', LP, { 0: 'accent' }), r('L[Q]', LQ), r('bases', ['P', 'Q'], { 0: 'accent' })],
  3: [r('L[P]', ['X', 'Y', 'O'], { 0: 'danger' }), r('L[Q]', LQ, { 0: 'accent', 2: 'danger' }), r('bases', ['Q'], { 0: 'accent' })],
  4: [r('L[P]', ['X', 'Y', 'O']), r('L[Q]', ['Y', 'X', 'O']), r('bases', [])],
  5: [r('L[P]', ['X', 'Y', 'O'], { 0: 'danger', 1: 'danger' }), r('L[Q]', ['Y', 'X', 'O'], { 0: 'danger', 1: 'danger' }), r('bases', [])],
};

function Scene() {
  const c = useLessonClock();
  const part2 = c.at(7);
  const rows = c.pick(ROWS) ?? [];
  const out = c.pick<string[]>({ 0: [], 2: ['Z'], 3: ['Z', 'P'], 4: ['Z', 'P', 'Q'] });
  const stuck = c.at(5);
  return (
    <>
      <SceneTitle sub="when the three rules contradict each other">No consistent order: TypeError</SceneTitle>
      {!part2 && (
        <>
          <Graph
            directed
            r={30}
            nodes={[
              { id: 'X', x: 720, y: 190, tone: stuck ? 'danger' : undefined },
              { id: 'Y', x: 900, y: 190, tone: stuck ? 'danger' : undefined },
              { id: 'P', x: 720, y: 330, tone: out.includes('P') ? 'success' : undefined },
              { id: 'Q', x: 900, y: 330, tone: out.includes('Q') ? 'success' : undefined },
              { id: 'Z', x: 810, y: 460, tone: out.includes('Z') ? 'success' : undefined },
            ]}
            edges={[
              { from: 'P', to: 'X', label: '1st', tone: c.during(0, 1) ? 'info' : 'muted' },
              { from: 'P', to: 'Y', tone: 'faint' },
              { from: 'Q', to: 'Y', label: '1st', tone: c.during(0, 1) ? 'warning' : 'muted' },
              { from: 'Q', to: 'X', tone: 'faint' },
              { from: 'Z', to: 'P' },
              { from: 'Z', to: 'Q' },
            ]}
          />
          <CodeBlock x={50} y={150} w={590} size="xs" lineH={42} code={CODE} highlight={c.pick({ 0: [3, 4], 1: [] })} show={c.step === 0} />
          <SeqRows rows={rows} x={60} y={200} gap={90} labelW={120} show={c.during(1, 6)} />
          <Label x={60} y={500} anchor="start" size="sm" mono tone="accent" show={c.during(2, 6)}>
            L[Z]
          </Label>
          <SeqRows rows={[{ label: '', items: out }]} x={60} y={500} labelW={120} show={c.during(2, 6)} />
          <Label x={810} y={560} size="sm" tone="danger" show={c.during(5, 6)}>
            X waits for Y · Y waits for X
          </Label>
          <Box x={500} y={650} w={900} h={86} tone="danger" fill="soft" show={c.at(6)} glow>
            <Label size="sm" mono tone="danger" wrap={860}>
              TypeError: Cannot create a consistent method resolution order (MRO) for bases X, Y
            </Label>
          </Box>
        </>
      )}
      {part2 && (
        <>
          <CodeBlock x={50} y={150} w={900} code={CODE2} highlight={c.pick({ 7: [3], 8: [4] })} highlightTone={c.at(8) ? 'success' : 'danger'} />
          <Label x={500} y={420} size="sm" mono tone="muted" show={c.during(7, 7)}>
            merge([Base, O], [Sub, Base, O], [Base, Sub])
          </Label>
          <Label x={500} y={490} size="sm" tone="danger" wrap={860} show={c.during(7, 7)}>
            Base is in the tail of L[Sub]; Sub is in the tail of [Base, Sub] → stuck
          </Label>
          <Label x={500} y={560} size="sm" mono tone="danger" wrap={860} show={c.during(7, 7)}>
            TypeError: … for bases Base, Sub
          </Label>
          <Box x={500} y={470} w={860} h={110} tone="success" fill="soft" show={c.at(8)} label="list the more specific base first — or just class Good(Sub)" sub="an MRO error is a contradiction in your design, not a Python quirk" labelSize="sm" />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'No consistent order: TypeError',
  steps: [
    { caption: '`P` lists its bases as `(X, Y)`; `Q` lists the **same** bases the other way round, `(Y, X)`. Now a class `Z` inherits from both.' },
    { caption: 'Their linearizations: `L[P] = [P, X, Y, O]` and `L[Q] = [Q, Y, X, O]`. One says X before Y, the other Y before X — and monotonicity says `Z` must keep both.' },
    { caption: '`L[Z] = Z + merge(L[P], L[Q], [P, Q])`. The head **P** is in no tail: take it.' },
    { caption: 'The first head is now **X**, but `X` is in the tail of `[Q, Y, X, O]`. Skip. The next head, **Q**, is good: take it.' },
    { caption: 'Left: `[X, Y, O]` and `[Y, X, O]`. Two heads to try, `X` and `Y`.' },
    {
      caption: '`X` is in the tail of the second list; `Y` is in the tail of the first. **Neither head is good.** Each is waiting for the other.',
      duration: 8000,
      checkpoint: {
        prompt: 'Lists are [X, Y, O] and [Y, X, O]. Which head is good?',
        options: ['X', 'Y', 'Neither'],
        answer: 2,
        explanation: 'X appears in the tail of [Y, X, O] and Y in the tail of [X, Y, O]. No order satisfies both P’s and Q’s local precedence.',
      },
    },
    {
      caption: 'So the `class Z(P, Q)` statement itself fails, before any instance exists: `TypeError: Cannot create a consistent method resolution order (MRO) for bases X, Y`. The message names the heads that were stuck.',
      duration: 9000,
      notes: 'Exact message verified on CPython 3.13 and matches 3.12. The check runs in type.__new__ (mro_internal → mro_implementation in Objects/typeobject.c).',
    },
    {
      caption: 'The most common real-world version: listing a base **before its own subclass**. `class Bad(Base, Sub)` asks for Base before Sub (local order) and Sub before Base (children first). Impossible.',
      notes: 'Verified: TypeError: Cannot create a consistent method resolution order (MRO) for bases Base, Sub.',
    },
    { caption: 'The fix is to state an order that can exist: put the more specific class first, `class Good(Sub, Base)` — or drop the redundant base entirely. An MRO error means your hierarchy contradicts itself.' },
  ],
  Scene,
});
