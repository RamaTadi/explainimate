'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const g0 = c.pick({ 0: 0, 1: 350, 2: 700, 3: 0, 5: 0 });
  const code = c.at(6);
  return (
    <>
      <SceneTitle sub="gc.get_threshold() → (700, 10, 10) in 3.12">Generations: most objects die young</SceneTitle>
      <Box show={!code} x={200} y={300} w={240} h={150} label="gen 0" sub="new containers" tone={c.during(2, 3) ? 'accent' : 'ink'} fill={c.during(2, 3) ? 'soft' : 'surface'} />
      <Box x={500} y={300} w={240} h={150} label="gen 1" sub="survived 1 collection" show={c.at(3) && !code} />
      <Box x={800} y={300} w={240} h={150} label="gen 2" sub="long-lived" show={c.at(4) && !code} />
      <Counter show={!code} x={200} y={480} value={g0} size="lg" label="ALLOCATIONS − DEALLOCATIONS" tone={g0 >= 700 ? 'accent' : 'ink'} />
      <Label x={350} y={300} size="sm" tone="success" show={c.during(3, 3)}>
        survivors →
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" show={c.at(4) && !code} wrap={860}>
        gen 1 is collected after 10 gen-0 collections; gen 2 after 10 gen-1 collections (plus a heuristic that avoids full scans when few objects are new).
      </Label>
      {c.at(6) && <CodeBlock x={110} y={170} w={780} size="xs" lineH={36} code={`import gc\ngc.get_threshold()   # (700, 10, 10)\ngc.collect()         # full collection now\ngc.disable()         # cycles only; refcounting continues\ngc.freeze()          # pin current objects (3.7+)`} lineNumbers={false} />}
    </>
  );
}

export default defineChapter({
  title: 'Generations: most objects die young',
  steps: [
    { caption: 'Tracing every object on every collection would be slow. CPython’s gc is **generational**, built on the observation that most objects die young.' },
    { caption: 'New container objects start in **generation 0**. The gc counts allocations minus deallocations of tracked objects…' },
    { caption: '…and when that passes the threshold — **700** by default — it collects generation 0 only. Cheap: young objects are few.' },
    { caption: 'Objects that survive are **promoted** to generation 1. Survivors there move to generation 2, the long-lived set.' },
    { caption: 'Older generations are scanned far less often: gen 1 after 10 gen-0 collections, gen 2 after 10 gen-1 collections — with an extra rule that skips full collections unless enough new long-lived objects have piled up.' },
    {
      caption: 'Crucially, the gc only exists for **cycles**. Acyclic garbage is still freed instantly by refcounting; the gc is the safety net.',
      checkpoint: {
        prompt: 'You call `gc.disable()`. Which garbage is no longer freed automatically?',
        options: ['All garbage — memory grows forever', 'Only unreachable reference cycles', 'Nothing changes'],
        answer: 1,
        explanation: 'Refcounting keeps freeing everything that reaches zero. Only cyclic garbage waits until you re-enable gc or call gc.collect().',
      },
    },
    {
      caption: 'The `gc` module exposes it: thresholds, manual `gc.collect()`, `gc.disable()`, and `gc.freeze()` — used by servers that fork workers to stop the gc from touching (and copying) shared pages.',
      notes: 'Thresholds shown are CPython 3.12 defaults. CPython 3.13 raised the gen-0 threshold to 2000 (gc.get_threshold() → (2000, 10, 10)), and 3.14 introduced an incremental collector with a different generation layout. Always check gc.get_threshold() on your version.',
    },
  ],
  Scene,
});
