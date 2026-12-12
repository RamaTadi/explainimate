'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   heap nodes and cells ink · the node being explained accent · its children info
 *   a satisfied parent-child rule success · "not sorted" examples warning
 */

const HEAP = [2, 5, 3, 9, 6, 8, 4];
const CX = 500;
const TOP = 200;
const TW = 520;
const GAP = 100;
const R = 30;
const AX = CX - (HEAP.length * 78 - 6) / 2; // array left edge
const AY = 590;

// fixed position of array index i in a drawn complete binary tree
function pos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [CX - TW / 2 + span * (k + 0.5), TOP + d * GAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);

const CODE = 'import heapq\nh = [5, 9, 2, 6]\nheapq.heapify(h)   # now a min-heap: [2, 6, 5, 9]\nprint(h[0])        # 2, the smallest\n# max-heap: push -x, negate on the way out';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;

  const tones: Record<number, Tone> = {};
  if (s === 2) {
    tones[0] = 'accent';
    tones[3] = 'warning';
    tones[6] = 'warning';
  }
  if (s === 4) {
    tones[1] = 'accent';
    tones[3] = 'info';
    tones[4] = 'info';
  }
  if (s === 5) tones[6] = 'accent';
  if (s === 6) {
    tones[6] = 'accent';
    tones[2] = 'info';
  }
  const okEdges = s === 1;
  const showArr = s >= 3 && s <= 6;
  const showIdx = s >= 3 && s <= 6;

  return (
    <>
      <SceneTitle sub="a complete binary tree, stored level by level in an array">Heap: a tree inside an array</SceneTitle>

      {!card && s !== 7 && (
        <>
          {HEAP.map((_, i) =>
            i === 0 ? null : (
              <Arrow key={`e${i}`} from={pos(parent(i))} to={pos(i)} head="none" trim={R} draw={false} tone={okEdges ? 'success' : 'faint'} width={okEdges ? 'bold' : 'base'} />
            ),
          )}
          {HEAP.map((v, i) => (
            <Box key={`n${v}`} x={pos(i)[0]} y={pos(i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={tones[i] ?? 'ink'} fill={tones[i] ? 'soft' : 'surface'} glow={tones[i] === 'accent'} />
          ))}
          {HEAP.map((_, i) => (
            <Label key={`t${i}`} x={pos(i)[0] - R - 8} y={pos(i)[1] - R + 2} anchor="end" size="xs" mono tone="muted" show={showIdx} delay={s === 3 ? 0.3 + i * 0.25 : 0}>
              {`[${i}]`}
            </Label>
          ))}

          <Label x={CX} y={TOP + 3 * GAP - 20} size="sm" tone="success" show={s === 1} delay={0.5}>
            every parent ≤ its children
          </Label>
          <Label x={CX} y={TOP + 3 * GAP - 20} size="sm" tone="warning" wrap={760} show={s === 2} delay={0.4}>
            smallest on top, but not sorted: 9 sits higher than 4
          </Label>

          {s === 3 && HEAP.map((v, i) => <Travel key={`go${i}`} path={[pos(i), [cellX(AX, i), AY]]} label={String(v)} tone="accent" duration={0.9} delay={0.3 + i * 0.25} absorb />)}
          <Cells values={HEAP} keys={HEAP.map((v) => `c${v}`)} x={AX} y={AY} label="the same heap as an array" highlight={tones} show={showArr} delay={s === 3 ? 2.3 : 0} />

          {s === 4 && (
            <>
              <Arrow from={[cellX(AX, 1), AY + 72]} to={[cellX(AX, 3), AY + 72]} bend={0.3} tone="info" delay={0.4} />
              <Arrow from={[cellX(AX, 1), AY + 72]} to={[cellX(AX, 4), AY + 72]} bend={0.4} tone="info" delay={0.9} />
              <Label x={CX} y={AY + 135} size="sm" mono tone="info" delay={1.2}>{'left 2·1+1 = 3, right 2·1+2 = 4'}</Label>
              <Label x={40} y={400} size="sm" mono tone="accent" anchor="start" delay={0.2}>{'left  = 2i + 1'}</Label>
              <Label x={40} y={440} size="sm" mono tone="accent" anchor="start" delay={0.2}>{'right = 2i + 2'}</Label>
            </>
          )}
          {s === 6 && (
            <>
              <Arrow from={[cellX(AX, 6), AY + 72]} to={[cellX(AX, 2), AY + 72]} bend={-0.3} tone="info" delay={0.4} />
              <Label x={CX} y={AY + 135} size="sm" mono tone="info" delay={1}>{'(6 - 1) // 2 = 2'}</Label>
              <Label x={40} y={420} size="sm" mono tone="accent" anchor="start" delay={0.2}>{'parent = (i-1) // 2'}</Label>
            </>
          )}
        </>
      )}

      {s === 7 && (
        <>
          <CodeBlock x={60} y={170} w={880} code={CODE} highlight={[3, 4]} />
          <Label x={500} y={480} size="sm" tone="ink" wrap={860} delay={0.5}>
            Python's heapq keeps a min-heap in a plain list: h[0] is always the smallest.
          </Label>
          <Label x={500} y={560} size="sm" tone="muted" wrap={860} delay={1}>
            A max-heap flips the rule: every parent ≥ its children, so the largest is on top.
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>heap = complete tree + heap rule</Label>
          <Label x={500} y={320} size="sm" tone="success">min-heap: parent ≤ children, smallest at index 0</Label>
          <Label x={500} y={380} size="sm" mono tone="accent">children 2i+1, 2i+2 · parent (i-1)//2</Label>
          <Label x={500} y={440} size="sm" tone="warning">not sorted: only each parent vs its children</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>no gaps, so no pointers needed · height about log n</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A tree inside an array',
  steps: [
    { caption: 'A priority queue must hand out the smallest item fast. A **heap** does it with a **complete binary tree**: every level is full except maybe the last, which fills from the left.', duration: 9500 },
    { caption: 'The **heap rule** for a **min-heap**: every parent is smaller than or equal to its children. Check each link: 2 ≤ 5 and 3, 5 ≤ 9 and 6, 3 ≤ 8 and 4.', duration: 9500 },
    { caption: 'So the smallest value is always the root: reading it costs O(1). But a heap is **not sorted**. 9 sits above the bottom row while 4 is down there; the rule only compares a parent with its own children.', duration: 11000 },
    { caption: 'Because the tree has no gaps, number the nodes level by level, left to right: 0, 1, 2, … and store them in that order in a plain **array**. The tree is just a way to draw the array.', duration: 11000 },
    { caption: 'Now arithmetic replaces pointers. The children of index i sit at **2i + 1** and **2i + 2**. Index 1 holds 5; its children are at 3 and 4: values 9 and 6.', duration: 10500 },
    {
      caption: 'Going up works too. Value 4 sits at index 6.',
      checkpoint: {
        prompt: 'Value 4 sits at index 6. At which index is its parent?',
        options: ['2', '3', '5'],
        answer: 0,
        explanation: 'Parent = (i - 1) // 2 = (6 - 1) // 2 = 2, which holds 3. Check: 2·2 + 2 = 6.',
      },
      duration: 5500,
    },
    { caption: 'The parent of index i is at **(i - 1) // 2**, using whole-number division. (6 - 1) // 2 = 2, and index 2 holds 3, which is indeed ≤ 4.', duration: 10000 },
    { caption: 'In Python, `heapq` keeps a min-heap inside an ordinary list, so `h[0]` is the smallest. A **max-heap** flips the rule, parent ≥ children, so the largest is on top; with `heapq` you store negated numbers to get one.', duration: 12000 },
    { caption: 'Interview answer: a heap is a complete binary tree where each parent is ≤ its children (min-heap) or ≥ them (max-heap). It is stored in an array: children at 2i+1 and 2i+2, parent at (i-1)//2. The top is O(1); it is not sorted.', duration: 12500 },
  ],
  Scene,
});
