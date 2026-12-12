'use client';
import { Arrow, Box, Cells, CodeBlock, Dim, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   array values ink · the index being scanned accent
 *   the reachable block 0..far info · reached the end success · unreachable danger
 */

const CODE = `def can_jump(nums):
    far = 0
    for i, step in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + step)
    return True`;

const A = [2, 3, 1, 1, 4];
const B = [3, 2, 1, 0, 4];
const CELL = 80;
const GAP = 6;
const X0 = 150;
const YA = 455;
const YB = 610;

/** far after processing indices 0..i (same rule as the code) */
function farAfter(nums: number[], i: number) {
  let far = 0;
  for (let j = 0; j <= i && j < nums.length; j++) {
    if (j > far) break;
    far = Math.max(far, j + nums[j]!);
  }
  return far;
}

interface Frame {
  arr: 'A' | 'B';
  i: number; // index just processed (-1 = none yet)
  hl: number[];
}
const FRAMES: Frame[] = [
  { arr: 'A', i: -1, hl: [] },
  { arr: 'A', i: 0, hl: [6] },
  { arr: 'A', i: 1, hl: [6] },
  { arr: 'A', i: 4, hl: [7] },
  { arr: 'B', i: 2, hl: [6] },
  { arr: 'B', i: 4, hl: [4, 5] },
];

function Row({ nums, y, i, active, verdict }: { nums: number[]; y: number; i: number; active: boolean; verdict: Tone | null }) {
  const last = nums.length - 1;
  const far = i < 0 ? 0 : Math.min(farAfter(nums, Math.min(i, last)), last);
  const left = X0 - 8;
  const right = X0 + (far + 1) * (CELL + GAP) - GAP + 8;
  const hl: Record<number, Tone> = {};
  if (active && i >= 0 && i <= last) hl[Math.min(i, last)] = verdict === 'danger' && i > far ? 'danger' : 'accent';
  const step = i >= 0 && i <= last && i <= far ? nums[i]! : 0;
  return (
    <>
      <Box x={(left + right) / 2} y={y} w={right - left} h={CELL + 22} radius={14} tone={verdict ?? 'info'} fill="soft" show={i >= 0} />
      <Cells x={X0} y={y} cell={CELL} gap={GAP} values={nums} highlight={hl} />
      {active && step > 0 && i < last && <Arrow key={`j${i}`} from={[cellX(X0, i, CELL, GAP), y - CELL / 2 - 4]} to={[cellX(X0, Math.min(i + step, last + 1), CELL, GAP), y - CELL / 2 - 4]} bend={-0.35} tone="accent" label={`+${step}`} labelSize="sm" />}
      <Label x={X0 + 5 * (CELL + GAP) + 30} y={y} anchor="start" size="md" mono tone={verdict ?? 'info'} weight={650} show={i >= 0}>{`far = ${far}`}</Label>
      {active && i >= 0 && <Pointer key={`p${i}`} x={cellX(X0, Math.min(i, last), CELL, GAP)} y={y + CELL / 2 + 38} label="i" dir="up" tone={hl[Math.min(i, last)] ?? 'accent'} length={22} />}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const aI = f.arr === 'A' ? f.i : 4;
  const bI = f.arr === 'B' ? f.i : -1;
  const aVerdict: Tone | null = s >= 3 ? 'success' : null;
  const bVerdict: Tone | null = s >= 5 ? 'danger' : null;

  return (
    <>
      <SceneTitle sub="each value is the longest jump from that index; can we reach the end?">Jump game</SceneTitle>

      <CodeBlock x={10} y={125} w={595} lineH={31} code={CODE} highlight={s >= 6 ? [6] : f.hl} focus={s >= 1} />
      <Label x={630} y={190} anchor="start" size="sm" tone="muted" wrap={350}>far = the furthest index reachable so far</Label>
      <Label x={630} y={270} anchor="start" size="sm" tone="success" weight={620} show={s >= 3}>[2, 3, 1, 1, 4] → True</Label>
      <Label x={630} y={315} anchor="start" size="sm" tone="danger" weight={620} show={s >= 5}>[3, 2, 1, 0, 4] → False</Label>

      <Dim when={f.arr === 'B' && s <= 5}>
        <Row nums={A} y={YA} i={aI} active={f.arr === 'A' && s <= 5} verdict={aVerdict} />
      </Dim>
      {s >= 4 && <Row nums={B} y={YB} i={bI} active={f.arr === 'B' && s <= 5} verdict={bVerdict} />}

      <Label x={630} y={360} anchor="start" size="sm" tone="danger" show={s === 5}>i = 4 &gt; far = 3: unreachable</Label>
      <Box x={500} y={712} w={940} h={52} label="reachable indices are one block 0..far, so far alone is enough · O(n), O(1) space" labelSize="sm" tone="info" fill="soft" show={s === 6} />
      <Box x={500} y={712} w={940} h={52} label="scan once; i > far → False; else far = max(far, i + nums[i])" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Track the furthest reach',
  steps: [
    { caption: '**Jump game**: start at index 0. Each value is the **longest** jump allowed from that index; shorter jumps are fine too. Can we reach the last index? Instead of trying every jump, keep one number: `far`, the furthest index reachable so far.', duration: 12500 },
    { caption: 'Index 0 holds 2, so we can reach up to index 0 + 2 = **2**. The shaded block shows every index we can reach.', duration: 8500 },
    { caption: 'Index 1 is inside the block, and it holds 3: 1 + 3 = **4**, the last index. `far` jumps to 4.', duration: 8500 },
    { caption: 'Indices 2, 3 and 4 are all inside the block, so the loop finishes: **True**.', duration: 7000 },
    { caption: 'Second array, `[3, 2, 1, 0, 4]`. Index 0 gives far = 3. Index 1 gives 1 + 2 = 3, index 2 gives 2 + 1 = 3: no improvement.', duration: 10000 },
    {
      caption: 'Index 3 holds 0, so `far` stays 3. Index 4 is beyond `far`: nothing before it can jump that far, so the answer is **False**.',
      duration: 9500,
      checkpoint: { prompt: 'In [3, 2, 1, 0, 4], far is 3 after index 2, and nums[3] is 0. Can index 4 be reached?', options: ['Yes, index 0 can jump 3', 'No, far stays 3 and 4 > 3'], answer: 1, explanation: 'Every index up to 3 reaches at most index 3, and index 3 itself cannot move. Index 4 lies beyond far, so it is unreachable.' },
    },
    { caption: 'Why one number is enough: if you can reach `far`, you can reach every index before it, since shorter jumps are allowed. Reachable indices are one solid block, so no option is lost. One pass: O(n) time, O(1) space. Gas station uses the same running-total idea.', duration: 13500 },
    { caption: 'Interview line: scan once keeping the furthest reachable index. If the current index is beyond it, return False; otherwise extend it with i + nums[i]. O(n) time, O(1) space.', duration: 10000 },
  ],
  Scene,
});
