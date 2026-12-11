'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values on the stack info · the recorded minimum beside each value warning
 *   the item being pushed or popped accent · the answer read in O(1) success
 *   the broken single-variable approach danger
 */

const PUSHES = [5, 3, 7, 2];
// stack size per step (how many of PUSHES are on the stack)
const SIZE: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 3 };
const mins = PUSHES.map((_, i) => Math.min(...PUSHES.slice(0, i + 1)));

const VX = 360;
const MX = 520;
const BASE = 620;
const ROW = 66;
const RX = 800;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const size = c.pick(SIZE);
  const topY = BASE - (size - 1) * ROW;
  const readMin = s === 5 || s >= 6;
  const minNow = size ? mins[size - 1]! : null;

  return (
    <>
      <SceneTitle sub="every entry remembers the minimum at the moment it was pushed">Min stack: the minimum in O(1)</SceneTitle>

      <Label x={VX} y={BASE - 4 * ROW - 20} size="sm" tone="info">value</Label>
      <Label x={MX} y={BASE - 4 * ROW - 20} size="sm" tone="warning">min so far</Label>
      <Box x={(VX + MX) / 2} y={BASE - 1.5 * ROW} w={330} h={4 * ROW + 24} tone="faint" fill="none" dashed radius={16} />

      {PUSHES.slice(0, size).map((v, i) => {
        const isTop = i === size - 1;
        const fresh = isTop && s >= 1 && s <= 4;
        const vTone: Tone = fresh ? 'accent' : 'info';
        const mTone: Tone = isTop && readMin ? 'success' : 'warning';
        return (
          <Fragment key={`e${i}`}>
            <Box x={VX} y={BASE - i * ROW} w={130} h={54} label={String(v)} mono tone={vTone} fill="soft" from="down" />
            <Box x={MX} y={BASE - i * ROW} w={130} h={54} label={String(mins[i])} mono tone={mTone} fill="soft" from="down" delay={0.35} glow={isTop && readMin} glowTone="success" />
          </Fragment>
        );
      })}

      {/* the popped entry leaves */}
      <Box key="gone" x={VX + 80} y={BASE - 3 * ROW} w={300} h={54} label="popped (2, 2)" labelSize="sm" mono tone="accent" fill="none" dashed show={s === 6} from="right" />
      <Label x={(VX + MX) / 2} y={BASE - 4 * ROW - 70} size="sm" tone="muted" show={s >= 1 && s <= 4} wrap={360}>
        {s === 3 ? 'push 7: min(7, 3) = 3' : s >= 1 ? `push ${PUSHES[s - 1]}: min so far = ${mins[s - 1]}` : ''}
      </Label>

      {/* O(1) read */}
      <Box x={RX} y={330} w={290} h={70} label={minNow === null ? 'get_min()' : `get_min() → ${minNow}`} labelSize="md" mono tone="success" fill="soft" show={readMin} glow={s === 5 || s === 6} />
      <Arrow from={[MX + 70, topY]} to={[RX - 148, 350]} tone="success" show={readMin && size > 0} bend={0.15} draw />
      <Label x={RX} y={395} size="xs" tone="faint" show={readMin}>reads the top entry only</Label>

      {/* the broken approach */}
      <Box x={RX} y={540} w={290} h={70} label="min = 2" labelSize="md" mono tone="danger" fill="soft" show={s === 7} />
      <Label x={RX} y={630} size="sm" tone="danger" show={s === 7} wrap={290}>one variable: still 2 after 2 is gone</Label>
    </>
  );
}

export default defineChapter({
  title: 'Carry the minimum',
  steps: [
    { caption: 'We want a stack whose `push`, `pop` and `get_min` (smallest value currently stored) all run in O(1). Scanning the stack for the minimum would cost O(n). The trick: store a **pair** for every entry.', duration: 10000 },
    { caption: '`push(5)`: store the value 5 and, beside it, the minimum so far: 5.', duration: 6000 },
    { caption: '`push(3)`: the new minimum so far is min(3, 5) = 3. Store the pair (3, 3).', duration: 6500 },
    { caption: '`push(7)`: min(7, 3) = 3, so store (7, 3). The minimum beside each value is the smallest value from the bottom up to that entry.', duration: 8500 },
    { caption: '`push(2)`: min(2, 3) = 2, store (2, 2).', duration: 5000 },
    { caption: '`get_min()` just reads the min column of the **top** entry: 2. No scan needed, so it is O(1).', duration: 7000 },
    {
      caption: '`pop()` removes the pair (2, 2). The new top is (7, 3), so `get_min()` now returns **3**: the old minimum comes back by itself.',
      duration: 9000,
      checkpoint: { prompt: 'The stack held (5,5) (3,3) (7,3) (2,2), top last. After pop(), what does get_min() return?', options: ['2, the old minimum', '3', '5'], answer: 1, explanation: 'The new top entry (7, 3) recorded that the minimum of everything below and including it was 3.' },
    },
    { caption: 'Compare the tempting shortcut: one variable `min = 2`. After 2 is popped it is wrong, and fixing it would mean scanning the whole stack. Each entry must remember its own minimum.', duration: 9500 },
    { caption: 'Interview answer: store (value, minimum so far) on every push, where minimum so far is min(value, the minimum stored in the current top entry). `get_min` reads the top pair, and `pop` restores the previous minimum automatically. All operations O(1), at the cost of O(n) extra space.', duration: 12000 },
  ],
  Scene,
});
