'use client';
import { Arrow, Box, Cells, Label, Place, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the array's block of memory       info
 *   other memory (not the array)      faint, dashed
 *   the address calculation / jump    accent
 *   the item read                     success
 *   a scan by value (slow path)       warning
 */

const A = [5, 12, 7, 30, 18, 2];
const BASE = 200; // illustrative
const SIZE = 8; // illustrative slot width
const X0 = 160;
const Y = 330;
const CELL = 92;
const GAP = 8;
const cx = (i: number) => cellX(X0, i, CELL, GAP);
const addr = (i: number) => BASE + i * SIZE;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const target = c.pick<number>({ 0: -1, 2: 3, 4: 0, 5: -1 });
  const hl: Record<number, Tone> = target >= 0 && s >= 2 ? { [target]: 'success' } : {};
  const scan = s === 5;

  return (
    <>
      <SceneTitle sub="same-size slots, side by side">Arrays and O(1) indexing</SceneTitle>

      {/* the memory row: the array block plus neighbouring memory */}
      <Box x={cx(-1)} y={Y} w={CELL} h={CELL} tone="faint" fill="none" dashed label="…" labelSize="sm" />
      <Box x={cx(A.length)} y={Y} w={CELL} h={CELL} tone="faint" fill="none" dashed label="…" labelSize="sm" />
      <Label x={cx(-1)} y={Y + 72} size="xs" tone="faint">other data</Label>
      <Label x={cx(A.length)} y={Y + 72} size="xs" tone="faint">other data</Label>

      <Cells values={A} x={X0} y={Y} cell={CELL} gap={GAP} highlight={scan ? { 0: 'warning', 1: 'warning', 2: 'warning', 3: 'success' } : hl} />
      <Label x={(cx(0) + cx(A.length - 1)) / 2} y={Y - 120} size="sm" tone="info" weight={620}>array a: one contiguous block</Label>
      {A.map((_, i) => (
        <Label key={i} x={cx(i)} y={Y - 70} size="xs" mono tone={i === target && s >= 2 ? 'accent' : 'info'} delay={0.2 + i * 0.08}>
          {String(addr(i))}
        </Label>
      ))}
      <Label x={cx(-1)} y={Y - 70} size="xs" mono tone="faint">address</Label>
      <Box x={(cx(0) + cx(A.length - 1)) / 2} y={Y} w={A.length * (CELL + GAP) + 10} h={CELL + 22} tone="info" fill="none" show={s >= 0} />

      {/* step 1: the formula */}
      <Place show={s >= 1 && s <= 4}>
        <Box x={500} y={560} w={620} h={84} label="address of a[i] = base + i × size" mono labelSize="sm" tone="accent" fill="soft" />
        <Label x={500} y={630} size="xs" tone="faint">base = 200, size = 8 (illustrative numbers)</Label>
      </Place>

      {/* step 2: a[3] */}
      <Place show={s === 2}>
        <Label x={500} y={690} size="md" mono tone="accent">{`a[3] → 200 + 3 × 8 = ${addr(3)}`}</Label>
        <Travel key="j3" path={[[500, 518], [cx(3), Y + 60]]} label="224" tone="accent" delay={1} duration={1} absorb />
      </Place>

      {/* step 3: a huge index costs the same */}
      <Place show={s === 3}>
        <Label x={500} y={690} size="md" mono tone="accent">{'a[999999] → 200 + 999999 × 8'}</Label>
        <Label x={500} y={480} size="sm" tone="success" weight={620} delay={0.6}>still one multiply and one add: O(1)</Label>
      </Place>

      {/* step 4: index = distance from the start */}
      <Place show={s === 4}>
        <Label x={500} y={690} size="md" mono tone="accent">{'a[0] → 200 + 0 × 8 = 200'}</Label>
        <Arrow from={[cx(0), Y + 100]} to={[cx(3), Y + 100]} tone="accent" bend={0.25} label="index 3 = 3 slots from the start" labelSize="xs" labelOffset={-26} delay={0.5} />
      </Place>

      {/* step 5: by value is a scan */}
      <Place show={scan}>
        <Label x={500} y={560} size="md" mono tone="warning">{'30 in a  →  check 5, 12, 7, 30'}</Label>
        <Label x={500} y={630} size="sm" tone="muted">no formula for values: scan one by one, O(n)</Label>
        <Label x={500} y={690} size="sm" mono tone="success">a[3] by position: O(1)</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Jump straight to the slot',
  steps: [
    { caption: 'Memory is a long row of numbered locations; each number is an **address**. An **array** takes one **contiguous** block, an unbroken run of addresses, and puts its items side by side, every slot the same size.', duration: 10000 },
    { caption: 'The array only needs to remember where it starts, its **base** address (200 here, an illustrative number). Because every slot is the same size, the address of item i is **base + i × size**.', duration: 10000 },
    { caption: 'Read `a[3]`: 200 + 3 × 8 = **224**. The computer jumps straight there and reads 30. It never looks at `a[0]`, `a[1]` or `a[2]`.', duration: 9000 },
    {
      caption: 'No. `a[999999]` is still one multiplication and one addition. The cost does not depend on the index or the array\'s length: indexing is **O(1)**, constant time.',
      duration: 9000,
      checkpoint: {
        prompt: 'The array grows to a million items. Is reading a[999999] slower than reading a[3]?',
        options: ['Yes, it has to walk past more items', 'No, it is the same single calculation', 'Only a little slower'],
        answer: 1,
        explanation: 'The address comes from base + i × size. A bigger i is a bigger number, not more steps.',
      },
    },
    { caption: 'This is also why indices start at **0**: the index is the distance from the start, counted in slots. `a[0]` is zero slots away, at the base itself.', duration: 8500 },
    { caption: 'The formula works for **positions**, not values. To answer "is 30 in the array, and where?", there is no shortcut: check items one by one, **O(n)**. Interview answer: contiguous same-size slots make `a[i]` one calculation, so indexing is O(1); searching by value is O(n).', duration: 13000 },
  ],
  Scene,
});
