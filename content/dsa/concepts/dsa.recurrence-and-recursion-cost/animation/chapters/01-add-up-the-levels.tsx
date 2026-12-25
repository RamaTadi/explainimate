'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a piece of work (node) ink · base cases warning
 *   work per level info · the total (the answer) accent
 *   merge sort's good growth success · Fibonacci's explosion danger
 */

const N = 8;
const LEVELS = Math.log2(N); // 3 merging levels
const ROW_Y = [220, 320, 420, 520];
const TREE_X = 70;
const TREE_W = 620;
const WORK_X = 840;

const FIB_ROWS = [1, 2, 4, 8, 16];
const FIB_Y = (k: number) => 220 + k * 92;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const merge = s <= 4;
  const fib = s === 5;
  const shownLevels = c.pick<number>({ 0: 1, 1: 4 });

  return (
    <>
      <SceneTitle sub="write the cost in terms of smaller calls, then sum the tree level by level">Cost of recursive functions</SceneTitle>

      {/* merge sort: T(n) = 2T(n/2) + n */}
      <Label x={TREE_X} y={160} anchor="start" size="md" mono tone="ink" show={merge}>T(n) = 2T(n/2) + n</Label>
      <Label x={TREE_X + 380} y={160} anchor="start" size="sm" tone="muted" show={merge && s <= 1}>two halves, then merge n items</Label>
      <Label x={WORK_X} y={160} size="sm" tone="info" show={merge && s >= 2}>work on this level</Label>

      {merge &&
        ROW_Y.slice(0, shownLevels).map((y, lvl) => {
          const pieces = 1 << lvl;
          const size = N / pieces;
          const w = TREE_W / pieces;
          const leaf = lvl === LEVELS;
          return Array.from({ length: pieces }, (_, j) => (
            <Box key={`m${lvl}-${j}`} x={TREE_X + w * j + w / 2} y={y} w={w - 10} h={60} label={String(size)} labelSize="sm" mono tone={leaf ? 'warning' : 'ink'} fill={leaf ? 'soft' : 'surface'} from="down" delay={s === 1 ? lvl * 0.5 + j * 0.05 : 0} />
          ));
        })}

      {merge &&
        ROW_Y.map((y, lvl) => {
          const pieces = 1 << lvl;
          const leaf = lvl === LEVELS;
          const tone: Tone = leaf ? 'warning' : 'info';
          return (
            <Label key={`w${lvl}`} x={WORK_X} y={y} size="md" mono tone={tone} show={s >= 2} delay={0.3 + lvl * 0.5}>
              {leaf ? 'base cases' : `${pieces} × ${N / pieces} = ${N}`}
            </Label>
          );
        })}

      <Box x={WORK_X} y={640} w={260} h={80} label={`${LEVELS} × ${N} = ${LEVELS * N}`} labelSize="md" mono tone="accent" fill="soft" show={merge && s >= 3} glow />
      <Label x={380} y={630} size="sm" tone="muted" show={merge && s >= 3}>{`${LEVELS} merging levels: 8 → 4 → 2 → 1 halves log₂ 8 = 3 times`}</Label>
      <Label x={380} y={680} size="md" tone="success" show={merge && s >= 4} delay={0.3}>n per level × log₂ n levels = O(n log n)</Label>

      {/* naive Fibonacci: T(n) = T(n-1) + T(n-2) + 1 */}
      <Label x={TREE_X} y={160} anchor="start" size="md" mono show={fib}>T(n) = T(n-1) + T(n-2) + 1</Label>
      {fib &&
        FIB_ROWS.map((count, k) =>
          Array.from({ length: count }, (_, j) => (
            <Box key={`f${k}-${j}`} x={TREE_X + ((j + 0.5) * TREE_W) / count} y={FIB_Y(k)} w={26} h={26} radius={13} tone="danger" fill="soft" from="down" delay={0.3 + k * 0.6} />
          )),
        )}
      {fib &&
        FIB_ROWS.map((count, k) => (
          <Label key={`fc${k}`} x={WORK_X} y={FIB_Y(k)} size="md" mono tone="danger" delay={0.3 + k * 0.6}>{count === 1 ? '1 call' : `${count} calls`}</Label>
        ))}
      <Label x={380} y={690} size="sm" tone="danger" show={fib} delay={3.4}>about n levels, doubling each time: O(2ⁿ)</Label>

      {/* the recipe as a table */}
      <Table
        x={60}
        y={190}
        colW={[230, 330, 320]}
        rowH={64}
        columns={['function', 'recurrence', 'Big-O']}
        rows={[
          ['merge sort', 'T(n) = 2T(n/2) + n', 'O(n log n)'],
          ['binary search', 'T(n) = T(n/2) + 1', 'O(log n)'],
          ['naive fib', 'T(n-1) + T(n-2) + 1', 'O(2ⁿ)'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'danger' }}
        show={s >= 6}
        stagger={0.3}
      />
      <Label x={500} y={520} size="sm" tone="accent" show={s >= 6} delay={1} wrap={860}>halving the input gives log n levels; shrinking it by 1 gives about n levels</Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s >= 7} wrap={860}>total = (work per level) × (number of levels)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Add up the levels',
  steps: [
    { caption: 'How do you get the Big-O of a recursive function? Start with a **recurrence**: the cost written in terms of smaller calls. Merge sort sorts two halves, then merges all n items: T(n) = 2T(n/2) + n.', duration: 11000 },
    { caption: 'Draw its recursion tree for 8 items: one piece of 8, then two pieces of 4, four of 2, and eight single items, which are base cases.', duration: 9000 },
    { caption: 'Now add the work **level by level**. The top merges 8 items. The next level merges two pieces of 4: still 8. Then four pieces of 2: still 8. The pieces always add up to all n items.', duration: 11500 },
    {
      caption: 'The pieces halve each level, so there are log₂ 8 = **3** merging levels. Total work: 3 levels × 8 = **24**, which is n × log₂ n.',
      duration: 10000,
      checkpoint: { prompt: 'Each merging level does 8 work. How many merging levels are there for 8 items, and what is the total?', options: ['8 levels, 64', '3 levels, 24', '4 levels, 8'], answer: 1, explanation: '8 → 4 → 2 → 1 halves three times, so log₂ 8 = 3 levels, each doing 8 work: 24.' },
    },
    { caption: 'In general: **n work per level × log n levels = O(n log n)**. That is why merge sort is O(n log n).', duration: 8500 },
    { caption: 'Naive Fibonacci: T(n) = T(n-1) + T(n-2) + 1. Each call does almost nothing, but makes **two** calls, so the calls double every level: 1, 2, 4, 8, 16. The input shrinks by only 1 or 2, so the tree is about n levels deep: roughly **2ⁿ** calls, exponential.', duration: 13000 },
    { caption: 'The same recipe covers all three. Binary search makes one call on half the input: 1 work on each of log n levels, O(log n). The shape of the tree decides: halving gives few levels, shrinking by 1 gives many.', duration: 11500 },
    { caption: 'Interview answer: I draw the recursion tree and multiply the work per level by the number of levels. Merge sort does n work on log n levels, O(n log n); naive Fibonacci doubles its calls for about n levels, O(2ⁿ).', duration: 11000 },
  ],
  Scene,
});
