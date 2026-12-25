'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = Node(); b = Node()
a.other = b; b.other = a
del a; del b`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const linked = c.at(2);
  const namesGone = c.at(4);
  const count = c.pick({ 0: 0, 1: 1, 2: 2, 4: 1, 6: 0 }) as number;
  const freed = c.at(7);
  const vars = namesGone ? [] : [{ name: 'a', ref: 'A' }, { name: 'b', ref: 'B' }];
  const tone = freed ? ('danger' as const) : c.at(5) ? ('warning' as const) : undefined;
  const objects = [
    { id: 'A', x: 780, y: 450, type: 'Node', value: 'A', w: 200, refcount: count, freed, tone, refs: linked ? [{ to: 'B', bend: 0.5 }] : [] },
    { id: 'B', x: 780, y: 650, type: 'Node', value: 'B', w: 200, refcount: count, freed, tone, refs: linked ? [{ to: 'A', bend: 0.5 }] : [] },
  ];
  return (
    <>
      <SceneTitle sub="when counting alone is not enough">Cycles and the collector</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={520} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [3] })} focus={c.at(1)} />
          <Memory top={340} frameW={260} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} show={c.at(1)} />
          <Label x={780} y={280} size="md" weight={620} tone="info" wrap={340} show={c.during(2, 2)}>
            each object points at the other
          </Label>
          <Label x={780} y={280} size="md" weight={620} tone="warning" wrap={340} show={c.during(4, 5)}>
            nothing can reach them, but each count is still 1
          </Label>
          <Label x={780} y={280} size="md" weight={620} tone="info" wrap={340} show={c.during(6, 6)}>
            garbage collector: subtract references from inside the group
          </Label>
          <Label x={780} y={280} size="md" weight={620} tone="danger" wrap={340} show={c.at(7)}>
            nothing outside refers to the group: freed
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            Two tools, both automatic
          </Label>
          <Label x={290} y={370} size="md" weight={650} tone="success">
            REFERENCE COUNTING
          </Label>
          <Label x={290} y={430} size="sm" tone="muted" wrap={400}>
            frees almost everything the moment the count hits zero
          </Label>
          <Label x={710} y={370} size="md" weight={650} tone="info">
            GARBAGE COLLECTOR
          </Label>
          <Label x={710} y={430} size="sm" tone="muted" wrap={400}>
            cleans up cycles that counting cannot free
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Cycles and the garbage collector',
  steps: [
    { caption: 'Reference counting frees an object when its count hits zero. But it has a blind spot: objects that point at **each other**.' },
    { caption: '`a = Node(); b = Node()` creates two objects. Each has one reference, from its name.' },
    { caption: '`a.other = b` and `b.other = a` make the objects point at each other. Each now has **two** references: one from a name, one from the other object.', duration: 8000 },
    {
      caption: 'Now `del a; del b` removes both names. The program can never reach either object again.',
      checkpoint: {
        prompt: 'After both names are deleted, are the two objects freed by reference counting?',
        options: ['Yes, nothing uses them', 'No, each is still pointed at by the other'],
        answer: 1,
        explanation: 'Each object still has one reference, from the other object, so neither count reaches zero. This is called a reference cycle.',
      },
    },
    { caption: 'Both counts drop to **1**, not zero, because each object still points at the other. This is a **reference cycle**. Counting alone would never free them.', duration: 8500 },
    { caption: 'Python\'s **garbage collector** runs from time to time to deal with exactly this.' },
    { caption: 'It looks at the group and subtracts the references that come from **inside** the group. Both counts drop to zero.', duration: 7500 },
    { caption: 'No object in the group is referenced from outside, so the whole group is unreachable. The collector breaks the cycle and **frees both**.', duration: 8000 },
    { caption: 'Remember: reference counting frees almost everything instantly, and the garbage collector cleans up cycles that counting cannot.', duration: 8500 },
  ],
  Scene,
});
