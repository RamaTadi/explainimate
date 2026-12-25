'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pieces being divided ink · trivial pieces (base case) warning
 *   values travelling up to be combined info · combined answers success
 *   the current phase accent
 */

const A = [3, 8, 2, 7, 5, 1, 9, 4];
const LEVELS = 4; // 8 → 4 → 2 → 1 items per piece
const CELL = 52;
const GAP = 4;
const ROW_Y = [210, 310, 410, 510];

const leafX = (i: number) => 115 + i * 110;
const size = (lvl: number) => A.length >> lvl;
const groupCenter = (lvl: number, j: number) => {
  const xs = Array.from({ length: size(lvl) }, (_, k) => leafX(j * size(lvl) + k));
  return xs.reduce((a, b) => a + b, 0) / xs.length;
};
const groupVals = (lvl: number, j: number) => A.slice(j * size(lvl), (j + 1) * size(lvl));
const groupMax = (lvl: number, j: number) => Math.max(...groupVals(lvl, j));

const PHASES = [
  { label: '1. divide', sub: 'split into halves', x: 170 },
  { label: '2. conquer', sub: 'solve each piece recursively', x: 500 },
  { label: '3. combine', sub: 'max(left, right)', x: 830 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const divided = c.pick<number>({ 0: 0, 1: 2, 2: 3 });
  const combined = c.pick<number>({ 0: 9, 3: 2, 4: 1, 5: 0 }); // levels >= this show their answer
  const phase = c.pick<number>({ 0: -1, 1: 0, 2: 1, 3: 2, 6: -1 });
  const comps = c.pick<number>({ 0: 0, 3: 4, 4: 6, 5: 7 });
  const tree = s <= 5;

  return (
    <>
      <SceneTitle sub="split into smaller copies, solve them, combine the answers">Divide and conquer</SceneTitle>
      <Label x={940} y={150} anchor="end" size="sm" mono tone="info" show={s >= 3 && tree}>{`comparisons: ${comps}`}</Label>

      {/* edges of the split tree */}
      {Array.from({ length: LEVELS - 1 }, (_, lvl) =>
        Array.from({ length: 1 << (lvl + 1) }, (_, j) => (
          <Arrow key={`e${lvl}-${j}`} from={[groupCenter(lvl, j >> 1), ROW_Y[lvl]! + 30]} to={[groupCenter(lvl + 1, j), ROW_Y[lvl + 1]! - 30]} head="none" tone="faint" width="hair" show={tree && lvl + 1 <= divided} />
        )),
      )}

      {/* the pieces, or their combined answers */}
      {Array.from({ length: LEVELS }, (_, lvl) =>
        Array.from({ length: 1 << lvl }, (_, j) => {
          if (!tree || lvl > divided) return null;
          const cx = groupCenter(lvl, j);
          const w = size(lvl) * (CELL + GAP) - GAP;
          const isLeaf = lvl === LEVELS - 1;
          const answered = lvl >= combined && !isLeaf;
          if (answered) {
            const final = lvl === 0;
            return <Cells key={`r${lvl}-${j}`} values={[groupMax(lvl, j)]} x={cx - CELL / 2} y={ROW_Y[lvl]!} cell={CELL} indices={false} highlight={{ 0: final ? 'accent' : 'success' }} delay={lvl === combined ? 1.3 : 0} />;
          }
          const leafTone: Tone | undefined = isLeaf && s >= 2 ? 'warning' : undefined;
          return (
            <Cells
              key={`g${lvl}-${j}`}
              values={groupVals(lvl, j)}
              keys={groupVals(lvl, j).map((_, k) => `${lvl}-${j * size(lvl) + k}`)}
              x={cx - w / 2}
              y={ROW_Y[lvl]!}
              cell={CELL}
              gap={GAP}
              indices={false}
              highlight={leafTone ? { 0: leafTone } : {}}
              dim={lvl < divided ? groupVals(lvl, j).map((_, k) => k) : []}
              delay={lvl === divided && s <= 2 ? 0.3 + lvl * 0.1 : 0}
            />
          );
        }),
      )}

      {/* answers travel up to their parent, then the parent keeps the larger */}
      {s >= 3 &&
        s <= 5 &&
        Array.from({ length: 1 << combined }, (_, j) =>
          [0, 1].map((side) => {
            const child = 2 * j + side;
            const from: [number, number] = [groupCenter(combined + 1, child), ROW_Y[combined + 1]!];
            return <Travel key={`t${s}-${j}-${side}`} path={[from, [groupCenter(combined, j), ROW_Y[combined]!]]} label={String(groupMax(combined + 1, child))} tone="info" w={46} h={40} duration={1.1} delay={0.2} absorb />;
          }),
        )}

      <Label x={500} y={580} size="sm" tone="warning" show={s === 2} delay={0.8}>one item is its own max: the base case</Label>
      <Label x={500} y={580} size="sm" tone="accent" show={s === 5} delay={1.6}>{`answer 9 after ${comps} comparisons: n - 1, same as a loop`}</Label>

      {/* the three moves */}
      {PHASES.map((p, i) => (
        <Box key={p.label} x={p.x} y={672} w={310} h={84} label={p.label} sub={p.sub} labelSize="sm" tone={phase === i ? 'accent' : 'muted'} fill={phase === i ? 'soft' : 'surface'} glow={phase === i} show={tree} />
      ))}

      {/* where the pattern pays off */}
      <Box x={500} y={230} w={820} h={84} label="merge sort: sort each half, merge them in one pass" labelSize="sm" tone="success" fill="soft" show={s >= 6} />
      <Box x={500} y={340} w={820} h={84} label="quick sort: split around a pivot, sort each side" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.3} />
      <Box x={500} y={450} w={820} h={84} label="binary search: keep only ONE half each step" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.6} />
      <Box x={500} y={560} w={820} h={84} label="fast power: compute x^(n/2) once and square it" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.9} />
      <Label x={500} y={670} size="sm" tone="accent" show={s >= 7} wrap={820}>ask: how to split? the trivial case? how to combine?</Label>
    </>
  );
}

export default defineChapter({
  title: 'Split, solve, combine',
  steps: [
    { caption: 'Find the largest number in 8 items. **Divide and conquer** does it in three moves: **divide** the problem into smaller pieces of the same kind, **conquer** each piece recursively, then **combine** their answers.', duration: 11000 },
    { caption: '**Divide**: the 8 items split into two halves of 4, and each half splits again into pairs. Every piece is the same question, "what is the largest?", just smaller.', duration: 9500 },
    { caption: '**Conquer**: keep splitting until each piece is a single item. A single item is its own maximum, so no more work is needed. That is the base case.', duration: 9000 },
    { caption: '**Combine**: answers travel up the tree. Each pair keeps the larger of its two answers: max(3, 8) = 8, then 7, 5 and 9. That is 4 comparisons.', duration: 10000 },
    { caption: 'One level higher: max(8, 7) = 8 and max(5, 9) = 9. Two more comparisons.', duration: 7500 },
    {
      caption: 'The last combine gives **9**. Count the comparisons: 4 + 2 + 1 = **7**, which is n - 1, exactly what a simple loop needs. Divide and conquer is a way to **organise** the work; on its own it does not make max faster.',
      duration: 12000,
      checkpoint: { prompt: 'How many comparisons does the whole search take for these 8 items?', options: ['3, one per level', '7, the same as a loop', '16'], answer: 1, explanation: 'Every combine is one comparison, and there are 4 + 2 + 1 = 7 combines: n - 1, the same as scanning with a loop.' },
    },
    { caption: 'The pattern pays off when the combine step is cheap compared with the work it saves, or when whole pieces can be skipped. **Merge sort** merges two sorted halves in one pass; **binary search** keeps only one half; **fast power** computes one half and reuses it.', duration: 12500 },
    { caption: 'Interview answer: divide and conquer splits a problem into smaller copies of itself, solves them recursively down to a trivial case, and combines the answers. Merge sort, quick sort, binary search and fast power all use it.', duration: 11000 },
  ],
  Scene,
});
