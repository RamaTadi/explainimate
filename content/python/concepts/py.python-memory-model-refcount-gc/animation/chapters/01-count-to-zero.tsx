'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = [1, 2]
b = a
del a
b = None`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(6);
  const count = c.pick({ 0: 0, 1: 1, 2: 2, 4: 1, 5: 0 }) as number;
  const freed = c.at(5);
  const vars = [
    ...(c.at(1) && !c.at(4) ? [{ name: 'a', ref: 'l' }] : []),
    ...(c.at(2) ? [c.at(5) ? { name: 'b', value: 'None' } : { name: 'b', ref: 'l' }] : []),
  ];
  const objects = c.at(1) ? [{ id: 'l', x: 760, y: 475, type: 'list', value: '[1, 2]', w: 260, refcount: count, freed, tone: freed ? ('danger' as const) : ('accent' as const) }] : [];
  return (
    <>
      <SceneTitle sub="how Python knows when to free an object">Reference counting</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={460} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [3], 5: [4] })} focus={c.at(1)} />
          <Memory top={370} frameW={260} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} show={c.at(1)} />
          <Label x={760} y={250} size="md" weight={620} tone="info" wrap={400} show={c.during(1, 2)}>
            {c.at(2) ? 'two references' : 'one reference'}
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="success" wrap={400} show={c.during(4, 4)}>
            still one reference: alive
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="danger" wrap={400} show={c.at(5)}>
            count is 0: freed at once
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            count = 0  →  freed immediately
          </Label>
          <Label x={500} y={360} size="md" tone="accent" wrap={820}>
            every name or container slot that points at an object adds one
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            del removes a name, not an object. Objects that point at each other need extra help: next lesson.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Reference counting',
  steps: [
    { caption: 'How does Python know when it is safe to free an object? Every object keeps a **count of the references** pointing at it.' },
    { caption: '`a = [1, 2]` creates a list. One name points at it, so its reference count is **1**.' },
    { caption: '`b = a` attaches a second name to the same list. Now **two** references point at it: the count is 2.' },
    {
      caption: 'Next comes `del a`. It deletes the name `a`.',
      checkpoint: {
        prompt: 'After `del a`, is the list freed?',
        options: ['Yes, the list is gone', 'No, `b` still refers to it'],
        answer: 1,
        explanation: '`del a` removes only the name a. The list is freed when its last reference goes away, and b still points at it.',
      },
    },
    { caption: 'The name `a` is gone and the count drops to **1**. The list is still alive because `b` uses it. `del` removes a name, not an object.', duration: 7500 },
    { caption: '`b = None` points `b` somewhere else. The count drops to **0**, nothing can reach the list, and Python frees it **immediately**.', duration: 8000 },
    { caption: 'Remember: Python counts references, and **zero means freed at once**. `del` removes a name, and the object goes only when its last reference does.', duration: 8500 },
  ],
  Scene,
});
