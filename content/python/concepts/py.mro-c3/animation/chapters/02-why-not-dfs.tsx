'use client';
import { Box, Cells, Graph, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const first = c.at(2);
  return (
    <>
      <SceneTitle sub="one flat list per class · first match wins">Why not just depth-first?</SceneTitle>
      <Graph
        directed
        r={36}
        nodes={[
          { id: 'A', x: 240, y: 210, tone: c.during(3, 3) ? 'danger' : undefined },
          { id: 'B', x: 130, y: 340 },
          { id: 'C', x: 350, y: 340, tone: c.during(3, 3) ? 'muted' : c.at(4) ? 'success' : undefined },
          { id: 'D', x: 240, y: 470 },
        ]}
        edges={[
          { from: 'D', to: 'B' },
          { from: 'D', to: 'C' },
          { from: 'B', to: 'A' },
          { from: 'C', to: 'A' },
        ]}
      />
      <Label x={290} y={210} anchor="start" size="sm" mono tone="muted">
        save()
      </Label>
      <Label x={400} y={340} anchor="start" size="sm" mono tone="muted">
        save()
      </Label>
      <Label x={240} y={560} size="sm" tone="faint" wrap={380} show={c.at(2)}>
        C overrides A.save — C is more specific than A
      </Label>

      <Label x={560} y={170} anchor="start" size="sm" tone="muted" show={c.at(0)}>
        {c.at(1) ? 'depth-first, left to right (visit order)' : 'an MRO is one list, searched left → right'}
      </Label>
      <Cells
        x={560}
        y={225}
        cell={60}
        values={c.at(1) ? ['D', 'B', 'A', 'C', 'A'] : ['D', '…', '…']}
        keys={c.at(1) ? ['d', 'b', 'a1', 'c', 'a2'] : ['d', 'x1', 'x2']}
        indices={false}
        highlight={c.during(1, 1) ? { 2: 'warning', 4: 'warning' } : {}}
      />

      <Label x={560} y={320} anchor="start" size="sm" tone="muted" show={first}>
        classic rule: keep first occurrence
      </Label>
      <Cells x={560} y={375} cell={60} values={['D', 'B', 'A', 'C']} keys={['d', 'b', 'a', 'c']} indices={false} show={first} highlight={c.during(3, 3) ? { 2: 'danger', 3: 'muted' } : {}} />
      <Label x={560} y={440} anchor="start" size="sm" tone="danger" show={c.during(3, 3)}>
        D().save() finds A.save first ✗
      </Label>

      <Label x={560} y={490} anchor="start" size="sm" tone="muted" show={c.at(4)}>
        Python 2.2 rule: keep last occurrence
      </Label>
      <Cells x={560} y={545} cell={60} values={['D', 'B', 'C', 'A']} keys={['d', 'b', 'c', 'a']} indices={false} show={c.at(4)} highlight={c.during(4, 4) ? { 2: 'success' } : {}} />

      <Box x={770} y={665} w={420} h={80} tone={c.at(6) ? 'accent' : 'warning'} fill="soft" glow={c.at(6)} show={c.at(5)} label={c.at(6) ? 'since 2.3: C3 linearization' : 'still breaks on bigger graphs'} sub={c.at(6) ? 'from Dylan (1996) · used through 3.12+' : 'not monotonic'} labelSize="sm" />
    </>
  );
}

export default defineChapter({
  title: 'Why not just depth-first?',
  steps: [
    {
      caption: 'An MRO is **one flat list** of classes. Looking up `obj.attr` walks `type(obj).__mro__` left to right and stops at the **first** class whose `__dict__` defines the name.',
      notes: 'Simplified: data descriptors on the type take priority over the instance __dict__, but the search through the classes themselves is this left-to-right walk.',
    },
    { caption: 'The obvious way to flatten a graph: **depth-first, left to right**. From `D`: go to `B`, then up to `A`; back down to `C`, then up to `A` again. `A` appears twice.' },
    { caption: 'Drop the duplicate by keeping the **first** `A`: `D, B, A, C`. Now give `A` a `save()` method and let `C` override it.' },
    {
      caption: '`A` sits before `C` in the list, so `D().save()` stops at **A.save**. `C`’s override is shadowed by its own parent — a base class wins over a more specific subclass.',
      duration: 8000,
      checkpoint: {
        prompt: 'With the order D, B, A, C, which `save` does `D().save()` run?',
        options: ['A.save', 'C.save'],
        answer: 0,
        explanation: 'The walk stops at the first class that defines `save`. A comes before C, so C’s override is never reached. That is exactly why Python abandoned this rule.',
      },
      notes: 'This was the rule for Python 2 “classic” classes (depth-first, left-to-right). In Python 3 all classes are new-style and use C3; verified that CPython 3.13 runs C.save here.',
    },
    {
      caption: 'Python 2.2’s new-style classes tried a patch: depth-first, then keep the **last** occurrence of each duplicate. On the diamond that gives `D, B, C, A` — correct.',
      notes: 'Source: Michele Simionato, “The Python 2.3 Method Resolution Order” (python.org docs), and Guido van Rossum’s History of Python blog post on MRO. Not runnable today — Python 2.2 is long gone, so this is stated from those sources.',
    },
    {
      caption: 'But on larger hierarchies that rule could order two classes one way in a parent and the **opposite** way in a child. The ordering was not **monotonic**, so a subclass could silently change which method its parent’s code resolved to.',
      notes: 'Simionato’s paper gives concrete counter-examples (attributed to Samuele Pedroni) where the 2.2 MRO is non-monotonic or ignores local precedence. Exact examples omitted here.',
    },
    {
      caption: 'Since **Python 2.3**, CPython uses the **C3 linearization**, borrowed from the Dylan language (Barrett et al., 1996). Python 3.12 still computes every `__mro__` with it.',
      duration: 7000,
      notes: 'Paper: “A Monotonic Superclass Linearization for Dylan”, OOPSLA 1996. CPython implementation: mro_implementation / pmerge in Objects/typeobject.c.',
    },
  ],
  Scene,
});
