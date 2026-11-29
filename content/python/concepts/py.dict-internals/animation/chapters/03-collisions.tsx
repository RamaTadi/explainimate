'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X0 = 120;
const CELL = 96;

function Scene() {
  const c = useLessonClock();
  const slots = c.pick<(string | null)[]>({
    0: [null, null, 'bob', null, null, 'ann', null, null],
    2: [null, null, 'bob', null, null, 'ann', 'cy', null],
  });
  const ptr = c.pick({ 0: 5, 2: 6, 3: 5, 4: 6, 5: -1 });
  const code = c.pick({
    0: "hash('cy') % 8   →  5   but slot 5 is taken!",
    2: "try the next slot: 6 is free → store 'cy' there",
    3: "ages['cy']: slot 5 holds 'ann', not 'cy'…",
    4: "…try slot 6: 'cy' → found 40",
  });
  return (
    <>
      <SceneTitle sub="when two keys want the same slot">Collisions</SceneTitle>
      <CodeBlock x={60} y={140} w={880} code={code} highlight={[1]} highlightTone={c.during(0, 1) ? 'warning' : 'accent'} />
      <Cells x={X0} y={380} cell={CELL} values={slots} highlight={ptr >= 0 ? { [ptr]: c.during(0, 1) || c.during(3, 3) ? 'warning' : 'success' } : {}} />
      {ptr >= 0 && <Pointer x={cellX(X0, ptr, CELL)} y={450} dir="up" label={`slot ${ptr}`} tone={c.during(0, 1) || c.during(3, 3) ? 'warning' : 'success'} />}
      <Label x={500} y={600} size="sm" tone="muted" show={c.at(5)} wrap={860}>
        Python’s real rule for “where to try next” is cleverer than “next slot”, but the idea is the same.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Collisions',
  steps: [
    { caption: 'Add `\'cy\': 40`. Its hash also points at slot 5, but `\'ann\'` is already there. Two keys wanting the same slot is called a **collision**.' },
    {
      caption: 'What should the dict do?',
      checkpoint: {
        prompt: 'Slot 5 is taken by `\'ann\'`. Where can `\'cy\'` go?',
        options: ['Replace `\'ann\'`', 'Try another slot, following a fixed rule', 'Raise an error'],
        answer: 1,
        explanation: 'The dict follows a fixed rule to pick another slot to try, so it can retrace the same path when looking the key up later.',
      },
    },
    { caption: 'It follows a fixed rule to try another slot. In our simplified picture, it takes the next one. Slot 6 is free, so `\'cy\'` is stored there.' },
    { caption: 'Looking up `\'cy\'` retraces the same path. Slot 5 holds a key, but not `\'cy\'`: the dict compares the keys with `==` and moves on…' },
    { caption: '…to slot 6, where the key matches. Found: 40. This is why a dict needs both: the hash, to pick where to start, and `==`, to confirm it found the right key.' },
    { caption: 'Collisions add a step or two, but as long as the table has plenty of empty slots they stay rare and short. Keeping it roomy is the next chapter.' },
  ],
  Scene,
});
