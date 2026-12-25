'use client';
import { Box, Cells, Counter, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old block ink (then dimmed) · new bigger block info · items being copied warning (in flight)
 *   the item just appended accent · "block is full" danger · cheap append success
 */

const X = 60;
const CELL = 80;
const GAP = 8;
const OLD_Y = 320;
const NEW_Y = 530;

const opFor: Record<number, string> = {
  0: 'nums = []',
  1: 'append(1), append(2), append(3)',
  2: 'append(4)',
  3: 'append(5)',
  6: 'append(6), append(7), append(8)',
  7: 'append(9)',
  8: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const op = c.pick(opFor);

  const oldVals: (number | null)[] = [null, null, null, null];
  const oldCount = c.pick({ 0: 0, 1: 3, 2: 4 });
  for (let i = 0; i < oldCount; i++) oldVals[i] = i + 1;

  const newCount = c.pick({ 0: 0, 5: 5, 6: 8 });
  const newVals: (number | null)[] = Array.from({ length: 8 }, (_, i) => (i < newCount ? i + 1 : null));

  const size = c.pick({ 0: 0, 1: 3, 2: 4, 5: 5, 6: 8 });
  const cap = c.pick({ 0: 4, 3: 8 });
  const full = s === 2 || s === 3;
  const oldGone = s >= 5;
  const summary = s >= 8;

  const oldHl: Record<number, 'danger' | 'accent' | 'success'> = {};
  if (full) for (let i = 0; i < 4; i++) oldHl[i] = 'danger';
  else if (s === 1) [0, 1, 2].forEach((i) => (oldHl[i] = 'success'));

  const newHl: Record<number, 'accent' | 'success' | 'danger'> = {};
  if (s === 5) newHl[4] = 'accent';
  if (s === 6) [5, 6, 7].forEach((i) => (newHl[i] = 'success'));
  if (s === 7) for (let i = 0; i < 8; i++) newHl[i] = 'danger';

  return (
    <>
      <SceneTitle sub="a fixed block with spare room that moves when it fills up">Growing an array</SceneTitle>

      {!summary && (
        <>
          <Label x={X} y={165} anchor="start" size="md" mono weight={650} tone="accent" show={op !== ''}>
            {op}
          </Label>

          <Counter x={700} y={160} value={size} size="lg" label="SIZE" anchor="start" />
          <Counter x={830} y={160} value={cap} size="lg" label="CAPACITY" anchor="start" tone={s >= 3 ? 'info' : 'ink'} />

          <Cells values={oldVals} keys={['o0', 'o1', 'o2', 'o3']} x={X} y={OLD_Y} cell={CELL} gap={GAP} highlight={oldHl} dim={oldGone ? [0, 1, 2, 3] : []} label={oldGone ? 'old block: released' : 'block, capacity 4'} />
          <Label x={cellX(X, 4, CELL, GAP) + 40} y={OLD_Y} anchor="start" size="sm" tone="danger" show={full}>
            no free slot
          </Label>

          {/* the new, bigger block */}
          <Cells values={newVals} keys={['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7']} x={X} y={NEW_Y} cell={CELL} gap={GAP} highlight={newHl} label="new block, capacity 8 (twice as big)" show={s >= 3} />

          {/* step 4: copy every item down, one by one */}
          {s === 4 &&
            [0, 1, 2, 3].map((i) => (
              <Travel key={`copy${i}`} path={[[cellX(X, i, CELL, GAP), OLD_Y], [cellX(X, i, CELL, GAP), NEW_Y]]} label={String(i + 1)} tone="warning" w={56} h={44} duration={0.8} delay={0.4 + i * 0.55} absorb />
            ))}
          {s === 4 && <Cells values={[1, 2, 3, 4]} keys={['c0', 'c1', 'c2', 'c3']} x={X} y={NEW_Y} cell={CELL} gap={GAP} indices={false} delay={1.2} stagger={0.55} highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info' }} />}
          <Label x={720} y={OLD_Y + 110} anchor="start" size="sm" tone="warning" show={s === 4} delay={2.8}>
            4 items copied: O(n)
          </Label>

          <Label x={X} y={665} anchor="start" size="sm" tone="success" wrap={880} show={s === 6}>
            free slots, so each of these appends is one write: O(1)
          </Label>
          <Box x={500} y={670} w={880} h={90} tone="danger" fill="soft" show={s === 7} label="full again: new block of 16, copy 8 items, then write 9" labelSize="sm" sub="the next 7 appends are cheap again" />
        </>
      )}

      {summary && (
        <>
          <Label x={500} y={230} size="lg" weight={650}>
            Append on a dynamic array
          </Label>
          <Box x={500} y={340} w={760} h={84} tone="success" fill="soft" label="free slot: write it, size + 1" sub="O(1), almost every append" labelSize="sm" />
          <Box x={500} y={460} w={760} h={84} tone="danger" fill="soft" label="full: allocate 2x, copy all, free old, write" sub="O(n), but rarer as the array grows" labelSize="sm" />
          <Label x={500} y={580} size="sm" tone="muted" wrap={780}>
            items stay side by side, so nums[i] is still O(1)
          </Label>
          <Label x={500} y={630} size="sm" tone="info" wrap={780}>
            Python list and Java ArrayList are dynamic arrays
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Grow by doubling',
  steps: [
    { caption: 'A plain array has a fixed size. A **dynamic array** starts with an ordinary block of slots, here 4, and tracks two numbers: **size**, the items it holds, and **capacity**, the slots in its block.', duration: 9500 },
    { caption: 'Each `append` writes the item into the next free slot and adds one to size. One write each: **O(1)**.', duration: 7000 },
    { caption: 'After `append(4)` size equals capacity. The block is **full**. It cannot simply stretch, because the memory right after it may belong to something else.', duration: 8500 },
    {
      caption: '`append(5)` needs a slot that does not exist. So the array asks for a **new block twice as big**: capacity 8.',
      checkpoint: {
        prompt: 'The block is full and you call append(5). What does a dynamic array do?',
        options: ['Writes 5 just past the end of the block', 'Gets a bigger block and copies the items over', 'Raises an error: the array is full'],
        answer: 1,
        explanation: 'Writing past the end would overwrite memory it does not own. Instead it allocates a larger block (classically twice the size) and moves everything there.',
      },
      duration: 7500,
    },
    { caption: 'It **copies** every existing item into the new block, in order. Four items, four copies. This append costs **O(n)**: it touches everything already stored.', duration: 9000 },
    { caption: 'The old block is released, and 5 is written into slot 4. Size 5, capacity 8.', duration: 6500 },
    { caption: 'Now there are free slots again, so `append(6)`, `append(7)` and `append(8)` are each one cheap write.', duration: 7000 },
    { caption: '`append(9)` finds the block full again: allocate 16, copy 8, write. Because capacity **doubles**, each resize buys a longer run of cheap appends, so on average an append stays O(1).', duration: 10000 },
    { caption: 'Interview answer: a dynamic array keeps spare capacity. Appending writes the next free slot in O(1); when full it allocates a block about twice as big and copies everything in O(n). Doubling keeps resizes rare, so append is O(1) amortized.', duration: 11000 },
  ],
  Scene,
});
