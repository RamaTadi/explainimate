'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const CODE = `import copy
a = [[1, 2], [3]]
b = a                  # assignment
c = a.copy()           # shallow copy
d = copy.deepcopy(a)   # deep copy
a[0].append(9)
print(b, c, d)`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="assignment, shallow copy, deep copy">Three ways to “copy” a list</SceneTitle>
      <CodeBlock x={60} y={140} w={620} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [2], 1: [3, 4, 5], 2: [6], 3: [7], 4: [] })} focus={c.during(0, 3)} />
      <Table
        x={60}
        y={470}
        colW={[110, 330, 440]}
        rowH={56}
        columns={['name', 'after a[0].append(9)', 'what it shares with a']}
        rows={[
          ['b', '[[1, 2, 9], [3]]', 'everything: it IS a'],
          ['c', '[[1, 2, 9], [3]]', 'the inner lists'],
          ['d', '[[1, 2], [3]]', 'nothing mutable'],
        ]}
        show={c.at(4)}
        highlightRows={c.at(5) ? { 1: 'accent' } : {}}
      />
      <Label x={830} y={300} size="sm" tone="muted" wrap={280} show={c.at(5)}>
        c surprises people: “I copied it!”
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to “copy” a list',
  steps: [
    { caption: '`a` is a list that contains two other lists, so it is **nested**. We will “copy” it three different ways and then change something inside it.' },
    { caption: '`b = a` is plain assignment. `c = a.copy()` is a **shallow copy**. `d = copy.deepcopy(a)` is a **deep copy**.' },
    { caption: 'Then we mutate an **inner** list through `a`: `a[0].append(9)`.' },
    {
      caption: 'Which of `b`, `c` and `d` see the 9?',
      checkpoint: {
        prompt: 'After `a[0].append(9)`, which of `b`, `c`, `d` show `[[1, 2, 9], [3]]`?',
        options: ['only `b`', '`b` and `c`', '`b`, `c` and `d`'],
        answer: 1,
        explanation: '`b` is the same object. `c` is a new outer list whose slots still point at the same inner lists. Only `d` copied the inner lists too.',
      },
    },
    { caption: '`b` and `c` both show the 9. Only `d` is untouched. Three spellings of “copy”, three different amounts of sharing.' },
    {
      caption: '`c` is the one that bites. It *is* a copy, a new list, but only **one level deep**. The rest of this lesson shows exactly which objects get copied and which are shared, and when each kind is what you want.',
      duration: 9500,
    },
  ],
  Scene,
});
