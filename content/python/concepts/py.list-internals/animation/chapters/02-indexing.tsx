'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X0 = 150;
const CELL = 100;
const VALUES = [7, 3, 9, 4, 1, 8];

function Scene() {
  const c = useLessonClock();
  const scan = c.pick({ 0: -1, 2: 0, 3: 1, 4: 2, 5: -1 });
  const code = c.at(2) ? '9 in xs     # check slots one by one' : 'xs[4]       # jump straight to slot 4';
  return (
    <>
      <SceneTitle sub="why xs[i] is instant but x in xs is not">Indexing vs searching</SceneTitle>
      <CodeBlock x={60} y={140} w={640} code={code} highlight={[1]} />
      <Cells x={X0} y={380} cell={CELL} values={VALUES} highlight={c.during(0, 1) ? { 4: 'accent' } : scan >= 0 ? { [scan]: scan === 2 ? 'success' : 'warning' } : {}} />
      {c.during(0, 1) && <Pointer x={cellX(X0, 4, CELL)} y={450} dir="up" label="slot 4 = start + 4" />}
      {scan >= 0 && <Pointer x={cellX(X0, scan, CELL)} y={450} dir="up" label={scan === 2 ? 'found' : 'no'} tone={scan === 2 ? 'success' : 'warning'} />}
      <Label x={500} y={600} size="md" mono tone="accent" show={c.during(1, 1)}>
        O(1): same time for any size
      </Label>
      {c.at(6) && (
        <>
          <Label x={500} y={580} size="sm" mono>
            xs[i], len(xs)   → O(1), constant time
          </Label>
          <Label x={500} y={630} size="sm" mono tone="warning">
            x in xs          → O(n), checks every slot
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Indexing vs searching',
  steps: [
    { caption: '`xs[4]`. The slots sit side by side in memory, so Python can compute where slot 4 is: **start of the row + 4 slots**. It jumps straight there, with no looking at slots 0 to 3.' },
    { caption: 'That jump takes the same time whether the list has 6 items or 6 million. We write this as **O(1)**, read “order one” or **constant time**: the work does not grow with the size of the list.' },
    { caption: 'Searching is different. `9 in xs` has no position to jump to, so Python checks the slots one by one. Slot 0 holds 7: no.' },
    { caption: 'Slot 1 holds 3: no.' },
    { caption: 'Slot 2 holds 9: found, after three checks.' },
    {
      caption: 'Now search for something that isn’t there.',
      checkpoint: {
        prompt: 'For a list of a million numbers, how many slots might `100 in xs` have to check?',
        options: ['About 1', 'About 20', 'All million of them'],
        answer: 2,
        explanation: 'If 100 isn’t there, Python must check every slot before answering `False`.',
      },
    },
    { caption: 'In the worst case, every slot. We call that **O(n)**, or **linear time**: double the list and the search takes twice as long. If you need fast “is it in there?” checks, use a `set`, which you will meet in the dict lesson.' },
  ],
  Scene,
});
