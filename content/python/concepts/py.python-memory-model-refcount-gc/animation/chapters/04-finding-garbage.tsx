'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Objects in the generation being collected. x → C → D is reachable; A ⇄ B is an orphaned cycle.
const N = {
  C: { x: 330, y: 330 },
  D: { x: 330, y: 560 },
  A: { x: 680, y: 330 },
  B: { x: 680, y: 560 },
} as const;
type Id = keyof typeof N;

function Scene() {
  const c = useLessonClock();
  // gc_refs per phase
  const refs: Record<Id, number> = c.at(2) ? { C: 1, D: c.at(3) ? 0 : 1, A: c.at(4) ? 0 : 1, B: c.at(4) ? 0 : 1 } : { C: 1, D: 1, A: 1, B: 1 };
  const reachable = (id: Id) => (c.at(6) && (id === 'C' || (id === 'D' && c.at(7))));
  const unreachable = (id: Id) => c.at(8) && (id === 'A' || id === 'B');
  const tone = (id: Id): Tone => (unreachable(id) ? 'danger' : reachable(id) ? 'success' : c.during(5, 5) && refs[id] > 0 ? 'accent' : 'ink');
  const freed = c.at(9);
  return (
    <>
      <SceneTitle sub="CPython gc: update_refs → subtract_refs → move_unreachable">How the cycle collector finds garbage</SceneTitle>
      <Box x={110} y={330} w={120} h={64} label="name x" mono labelSize="sm" tone="muted" fill="none" dashed />
      <Label x={110} y={395} size="xs" tone="faint">
        outside the generation
      </Label>
      <Arrow from={[170, 330]} to={[255, 330]} trim={[0, 6]} />
      <Arrow from={[330, 375]} to={[330, 515]} trim={[0, 6]} tone={c.during(3, 3) ? 'accent' : 'muted'} draw={false} />
      {!freed && <Arrow from={[640, 375]} to={[640, 515]} trim={[0, 6]} tone={c.during(4, 4) ? 'accent' : 'muted'} draw={false} />}
      {!freed && <Arrow from={[720, 515]} to={[720, 375]} trim={[0, 6]} tone={c.during(4, 4) ? 'accent' : 'muted'} draw={false} />}
      {(Object.keys(N) as Id[]).map((id) => (
        <Box key={id} x={N[id].x} y={N[id].y} w={150} h={90} label={id} sub={c.at(1) ? `gc_refs = ${refs[id]}` : `refcnt = 1`} mono labelSize="lg" tone={tone(id)} fill={tone(id) === 'ink' ? 'surface' : 'soft'} show={!(freed && (id === 'A' || id === 'B'))} />
      ))}
      <Label x={500} y={200} size="md" tone="accent" show={c.during(1, 4)}>
        {c.pick({ 1: '1. copy refcounts', 3: '2. subtract internal refs' })}
      </Label>
      <Label x={500} y={200} size="md" tone="accent" show={c.during(5, 8)}>
        {c.pick({ 5: '3. gc_refs > 0 = roots', 6: '4. traverse from roots', 8: '5. the rest is garbage' })}
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" show={c.at(9)} wrap={880}>
        tp_clear breaks the cycle → refcounts hit 0 → normal deallocation frees A and B
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How the cycle collector finds garbage',
  steps: [
    { caption: 'Four container objects in the generation being collected. A name `x` (outside the set) points to C; C points to D. A and B form an orphaned cycle. Every refcount is 1.' },
    { caption: 'The collector cannot see *names* directly. Its trick is arithmetic. Step 1: copy each object’s refcount into a scratch field, `gc_refs`.' },
    { caption: 'Step 2: for every object in the set, walk its references (`tp_traverse`) and **subtract 1** from the `gc_refs` of every object it points to inside the set.' },
    { caption: 'C → D: D drops to 0. D’s only reference came from inside the set.' },
    { caption: 'A → B and B → A: both drop to 0. Their references were all internal.' },
    {
      caption: 'Step 3: what’s left is **references from outside the set**. C still has 1 — from the name `x`. Anything with `gc_refs > 0` is definitely reachable: a root.',
      checkpoint: {
        prompt: 'After subtraction, C = 1, D = 0, A = 0, B = 0. D has gc_refs 0 — is D garbage?',
        options: ['Yes — zero means unreachable', 'Not necessarily — it may be reachable from a root like C', 'Yes, unless it has a __del__'],
        answer: 1,
        explanation: 'Zero only means “no references from outside the set”. D is still reachable through C, so the collector must traverse from the roots.',
      },
    },
    { caption: 'Step 4: traverse from the roots and mark everything they reach as reachable. Start with C…' },
    { caption: '…which reaches D. D is saved, even though its `gc_refs` was 0. **Reachability, not counts**, decides.' },
    { caption: 'Step 5: whatever was never reached — A and B — is unreachable garbage, no matter what their refcounts say.' },
    {
      caption: 'The collector runs finalizers (`__del__`, safely since Python 3.4 / PEP 442), clears weakrefs, then calls `tp_clear` to break the cycle. Refcounts fall to 0 and ordinary deallocation does the rest.',
      notes: 'Only container objects that can participate in cycles (lists, dicts, class instances, …) are tracked by the gc; ints and strs are not. Source: Modules/gcmodule.c (3.12; moved to Python/gc.c in 3.13).',
    },
  ],
  Scene,
});
