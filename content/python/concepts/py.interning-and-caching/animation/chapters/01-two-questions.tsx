'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = [1, 2]
b = [1, 2]
c = a
a == b    # True:  same value
a is b    # False: different objects
a is c    # True:  same object`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="equal value, or the very same object?">Two different questions</SceneTitle>
      <CodeBlock x={60} y={140} w={520} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [1, 2, 3], 1: [4], 2: [5], 4: [6], 5: [] })} focus={c.during(0, 4)} />
      <Memory
        top={460}
        frameW={220}
        frames={[{ id: 'g', name: 'globals', vars: [{ name: 'a', ref: 'l1', tone: c.during(4, 4) ? 'accent' : undefined }, { name: 'b', ref: 'l2' }, { name: 'c', ref: 'l1', tone: c.during(4, 4) ? 'accent' : undefined }] }]}
        objects={[
          { id: 'l1', x: 780, y: 300, type: 'list', value: '[1, 2]', w: 220, tone: c.during(4, 4) ? 'accent' : undefined },
          { id: 'l2', x: 780, y: 560, type: 'list', value: '[1, 2]', w: 220 },
        ]}
      />
    </>
  );
}

export default defineChapter({
  title: 'Two different questions',
  steps: [
    { caption: 'Two lists with the same contents, `a` and `b`, plus `c = a`. The picture shows two separate list objects. `a` and `c` point at the same one.' },
    { caption: '`==` asks: **do these have the same value?** Both lists contain 1 and 2, so `a == b` is `True`.' },
    { caption: '`is` asks: **are these the very same object?** `a` and `b` are two different lists that happen to be equal, so `a is b` is `False`.' },
    {
      caption: 'What about `a is c`?',
      checkpoint: {
        prompt: 'After `c = a`, what is `a is c`?',
        options: ['`True`: both names point at one object', '`False`: c is a copy'],
        answer: 0,
        explanation: 'Assignment never copies. `c = a` makes a second name for the same list.',
      },
    },
    { caption: '`True`: `c = a` made a second name for the same list. So `is` is about **identity** (one object or two?), and `==` is about **equality** (same value?).' },
    { caption: 'Most of the time you care about values, so most of the time you want `==`. The next chapter shows when `is` is the right tool.' },
  ],
  Scene,
});
