'use client';
import { Box, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: number being moved and read position accent · write position info · finished part success · trap danger · zeros muted
 */

const CODE = 'def move_zeros(nums):\n    w = 0\n    for r in range(len(nums)):\n        if nums[r] != 0:\n            nums[w], nums[r] = nums[r], nums[w]\n            w += 1';
const BAD = 'def move_zeros_wrong(nums):\n    nums = ([x for x in nums if x != 0]\n            + [0] * nums.count(0))';
const X = 150;
const Y = 528;
const CELL = 104;
const cx = (i: number) => cellX(X, i, CELL, 10);
/** Items have fixed names, so each one can be followed when it moves. */
const VALUE: Record<string, number> = { a: 4, z1: 0, z2: 0, b: 7, c: 3, z3: 0 };
const LIST: Record<number, string[]> = {
  0: ['a', 'z1', 'z2', 'b', 'c', 'z3'],
  4: ['a', 'b', 'z2', 'z1', 'c', 'z3'],
  5: ['a', 'b', 'c', 'z1', 'z2', 'z3'],
  7: ['a', 'z1', 'z2', 'b', 'c', 'z3'],
  8: ['a', 'b', 'c', 'z1', 'z2', 'z3'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = c.pick(LIST);
  const r = c.pick({ 0: 0, 3: 2, 4: 3, 5: 4, 6: 5 });
  /** Where w stands while this step runs, and how many places are finished when the step ends. */
  const w = c.pick({ 0: 0, 3: 1, 5: 2, 6: 3 });
  const finished = c.pick({ 0: 0, 2: 1, 4: 2, 5: 3, 7: 0, 8: 3 });
  const running = c.during(1, 6);
  const trap = s === 7;
  const swap = c.during(4, 5);

  return (
    <>
      <SceneTitle sub="change the list itself, keep the order">Move zeros to the end</SceneTitle>
      <CodeBlock x={40} y={125} w={760} lineH={40} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4, 5, 6], 3: [3, 4], 4: [4, 5, 6], 6: [3, 4], 8: [] })} show={!trap} />
      <CodeBlock x={40} y={125} w={760} lineH={40} code={BAD} focus highlight={[2, 3]} highlightTone="danger" show={trap} />

      <Label x={trap ? X : 60} y={trap ? Y - 80 : Y} from="none" anchor="start" size="sm" mono tone={trap ? 'danger' : 'muted'}>{trap ? 'scores (the caller\'s list): unchanged' : 'nums'}</Label>
      {list.map((id, i) => {
        const v = VALUE[id]!;
        const moving = running && i === (swap ? w : s === 2 ? 0 : -1) && v !== 0;
        const good = i < finished || s >= 8;
        const tone: Tone = trap ? 'muted' : moving ? 'accent' : good && (v !== 0 || s >= 8) ? 'success' : v === 0 ? 'muted' : 'ink';
        return <Box key={id} x={cx(i)} y={Y} w={CELL} h={84} label={String(v)} labelSize="lg" mono tone={tone} fill={tone === 'success' || tone === 'accent' ? 'soft' : 'surface'} delay={swap && (i === w || i === r) ? 1.1 : 0} />;
      })}
      <Pointer x={cx(r)} y={Y + 50} label="r" length={30} tone="accent" show={running} />
      <Pointer x={cx(w)} y={Y - 50} dir="down" label="w" length={26} tone="info" show={running} />

      <Label key={`n${s}`} x={X} y={665} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s >= 8 ? 'success' : 'muted'} wrap={760} show={s >= 1 && !running} delay={0.5}>
        {trap ? 'nums = ... only gives the function\'s own name a new list' : 'one pass: O(n) time, O(1) extra memory'}
      </Label>
      <Label key={`m${s}`} x={X} y={705} anchor="start" size="sm" weight={650} tone="muted" show={running} delay={swap ? 1.9 : 0.6}>
        {c.pick({ 1: 'r reads, w marks the next free place', 2: '4 is not zero: swap with itself, then w moves on', 3: 'two zeros: only r moves, w waits at index 1', 4: '7 went to w, and a zero took its place', 5: '3 went to w, and a zero took its place', 6: 'a zero again: nothing to do, r is at the end' })}
      </Label>
      <Label x={X} y={612} anchor="start" size="sm" mono tone="muted" show={trap} delay={1}>new list: [4, 7, 3, 0, 0, 0], then thrown away</Label>
    </>
  );
}

export default defineChapter({
  title: 'Move all zeros to the end of a list',
  steps: [
    { caption: 'All zeros must go to the end, and 4, 7, 3 must keep their order. The list has to be changed **in place**: no second list.', duration: 8000 },
    { caption: 'Use two positions. `r` **reads** every item. `w` marks where the next number that is not zero should be **written**.', duration: 8000 },
    { caption: '`r` reads 4, not a zero. `w` is at the same place, so 4 is swapped with itself. It is already right, and `w` moves on.', duration: 8500 },
    { caption: 'Next come two zeros. Nothing is swapped. `r` moves on, while `w` **stays** at the first zero.', duration: 7500 },
    { caption: '`r` finds 7. Swap it with the zero at `w`. The 7 moves forward, the zero moves back, and `w` will move on by one.', duration: 8500 },
    {
      caption: '`r` finds 3, and `w` is at index 2. After the swap, the three numbers stand together in their old order.',
      duration: 8000,
      checkpoint: {
        prompt: 'r reads 3 at index 4, and w is at index 2. What does the swap put at index 2?',
        options: ['0', '3', '7'],
        answer: 1,
        explanation: 'nums[2] and nums[4] change places, so 3 lands at index 2 and a zero at index 4.',
      },
    },
    { caption: 'The last item is a zero, so nothing happens. The list is finished: everything from `w` on is zero.', duration: 7000 },
    { caption: 'A trap: `nums = ...` builds a new list and gives it to the function\'s own name. The **caller\'s list stays as it was**.', duration: 8500 },
    { caption: 'In the interview: a read and a write position, and a swap for every number that is not zero. One pass, **O(n)** time and no second list.', duration: 8500 },
  ],
  Scene,
});
