'use client';
import { Box, Cells, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the array a ink · prefix entries info
 *   the item that changes accent · work an update forces danger
 *   blocks used by a query success
 */

const BEFORE = [2, 5, 1, 4, 3, 6, 2, 7];
const AFTER = BEFORE.map((v, i) => (i === 1 ? 8 : v));
const prefix = (a: number[]) => a.reduce<number[]>((acc, x) => [...acc, acc[acc.length - 1]! + x], [0]);

// tree of block sums: level 0 = items, level L = blocks of 2^L items
function levels(a: number[]) {
  const out: number[][] = [a];
  while (out[out.length - 1]!.length > 1) {
    const prev = out[out.length - 1]!;
    out.push(prev.filter((_, i) => i % 2 === 0).map((v, i) => v + prev[2 * i + 1]!));
  }
  return out;
}

const STRIDE = 105;
const LX = (i: number) => 132 + i * STRIDE;
const LY = (lvl: number) => 640 - lvl * 120;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const updated = s >= 2;
  const a = updated ? AFTER : BEFORE;
  const P = prefix(a);
  const aHl: Record<number, Tone> = s >= 1 && s <= 2 ? { 1: 'accent' } : {};
  const pHl: Record<number, Tone> = {};
  if (s === 2) for (let i = 2; i <= 8; i++) pHl[i] = 'danger';
  const arrays = s <= 2;
  const table = s === 3 || s === 7;
  const tree = s >= 4 && s <= 6;
  const T = levels(s >= 5 ? AFTER : BEFORE);

  const nodeTone = (lvl: number, i: number): Tone => {
    const lo = i << lvl;
    const hi = lo + (1 << lvl) - 1;
    if (s === 5 && lo <= 1 && 1 <= hi) return lvl === 0 ? 'accent' : 'danger';
    if (s === 6 && ((lvl === 2 && i === 0) || (lvl === 1 && i === 2))) return 'success';
    if (s === 6) return 'faint';
    return lvl === 0 ? 'ink' : 'info';
  };

  return (
    <>
      <SceneTitle sub="when values change between range-sum queries">Why prefix sums are not enough</SceneTitle>

      {/* prefix sums and the cost of one update */}
      <Cells values={a} x={170} y={290} cell={72} gap={14} highlight={aHl} show={arrays} />
      <Label x={150} y={290} size="sm" mono tone="muted" anchor="end" show={arrays}>a</Label>
      <Cells values={P} x={127} y={470} cell={72} gap={14} highlight={pHl} show={arrays} />
      <Label x={107} y={470} size="sm" mono tone="info" anchor="end" show={arrays}>P</Label>
      <Label x={500} y={600} size="sm" tone="muted" show={s === 0}>a range sum is one subtraction: O(1)</Label>
      <Label x={500} y={600} size="sm" tone="accent" show={s === 1}>a[1] changes from 5 to 8</Label>
      <Label x={500} y={600} size="sm" tone="danger" weight={620} show={s === 2}>7 entries rewritten: O(n) per update</Label>

      {/* trade-off table */}
      <Table
        x={130}
        y={260}
        colW={[300, 240, 200]}
        rowH={64}
        columns={['approach', 'update one item', 'range sum']}
        rows={[['plain array', 'O(1)', 'O(n)'], ['prefix sums', 'O(n)', 'O(1)'], ...(s === 7 ? [['tree of block sums', 'O(log n)', 'O(log n)']] : [])]}
        highlightRows={s === 7 ? { 2: 'success' } : {}}
        show={table}
      />
      <Label x={500} y={560} size="sm" tone="danger" weight={620} wrap={820} show={s === 3}>updates and queries mixed: one side always costs O(n)</Label>
      <Label x={500} y={600} size="sm" tone="success" weight={620} wrap={760} show={s === 7}>segment tree or Fenwick tree: both operations O(log n)</Label>

      {/* tree of block sums */}
      {T.map((row, lvl) =>
        row.map((v, i) => {
          const span = 1 << lvl;
          const x = (LX(i * span) + LX(i * span + span - 1)) / 2;
          const lo = i * span;
          return (
            <Box key={`n${lvl}-${i}`} x={x} y={LY(lvl)} w={span * STRIDE - 25} h={64} label={String(v)} sub={lvl === 0 ? `a[${lo}]` : `[${lo}..${lo + span - 1}]`} mono labelSize="sm" tone={nodeTone(lvl, i)} fill="soft" show={tree} delay={tree && s === 4 ? lvl * 0.35 : 0} glow={s === 5 && lvl === 3} />
          );
        }),
      )}
      <Label x={500} y={190} size="sm" tone="danger" weight={620} show={s === 5}>only 4 blocks change: one per level, O(log n)</Label>
      <Label x={500} y={190} size="sm" tone="success" weight={620} show={s === 6}>sum of a[0..5] = 15 + 9 = 24: two blocks</Label>
    </>
  );
}

export default defineChapter({
  title: 'When values change',
  steps: [
    { caption: 'A prefix array `P` answers any range sum with one subtraction, O(1). That is perfect while the array `a` never changes.', duration: 7500 },
    { caption: 'But now the array changes between questions: `a[1]` goes from 5 to 8. Which entries of `P` are now wrong?', duration: 7500 },
    {
      caption: 'Every entry after index 1 includes `a[1]`, so all 7 of them are now 3 too small and must be rewritten. One update costs **O(n)**.',
      duration: 9500,
      checkpoint: { prompt: '`a[1]` changes. How many of the 9 prefix entries P[0..8] must be rewritten?', options: ['Just one, P[2]', 'Two, P[1] and P[2]', 'Seven: P[2] to P[8]'], answer: 2, explanation: 'P[i] is the sum of everything before index i, so every entry from P[2] onward includes a[1] and is now wrong.' },
    },
    { caption: 'A plain array has the opposite problem: updating is O(1), but a range sum loops over the range, O(n). When updates and questions are **mixed**, one of them always costs O(n).', duration: 10000 },
    { caption: 'The fix: also store sums of **blocks**. Each pair of neighbours, each block of four, then the whole array. Stacked, they form a tree: every parent holds the sum of its two children.', duration: 10500 },
    { caption: 'Update `a[1]` to 8: only the blocks that **contain** index 1 change, one per level, 4 boxes instead of 7. A tree over n items has about log n levels, so an update is **O(log n)**.', duration: 11000 },
    { caption: 'A query adds up a few whole blocks: `a[0..5]` is the block [0..3] plus the block [4..5], 15 + 9 = 24. At most a couple of blocks per level, so a query is O(log n) too.', duration: 10500 },
    { caption: 'Interview answer: prefix sums give O(1) range sums but O(n) updates. When updates and queries are mixed, use a **segment tree** or a **Fenwick tree**: they store block sums, so both take O(log n).', duration: 10500 },
  ],
  Scene,
});
