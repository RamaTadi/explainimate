'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values ink · values the operation touches accent · a whole scan warning
 *   a cheap cost success · an expensive cost danger · the newly inserted value info
 */

const PX = [175, 500, 825]; // panel centers
const TOP = 245;
const TW = 290;
const GAP = 78;
const R = 22;
const AY = 300;
const CELL = 30;
const CG = 6;

function pos(cx: number, i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [cx - TW / 2 + span * (k + 0.5), TOP + d * GAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);

// index -> value, positions follow array-style numbering (children 2i+1, 2i+2)
const HEAP0: Record<number, number> = { 0: 2, 1: 5, 2: 3, 3: 9, 4: 6, 5: 8, 6: 4 };
const HEAP1: Record<number, number> = { 0: 2, 1: 5, 2: 3, 3: 7, 4: 6, 5: 8, 6: 4, 7: 9 };
const BST0: Record<number, number> = { 0: 5, 1: 3, 2: 8, 3: 2, 4: 4, 5: 6, 6: 9 };
const BST1: Record<number, number> = { ...BST0, 12: 7 };
const SORT0 = [2, 3, 4, 5, 6, 8, 9];
const SORT1 = [2, 3, 4, 5, 6, 7, 8, 9];

interface Op {
  name: string;
  heap: number[]; // touched values
  bst: number[];
  arr: number[];
  scan?: boolean;
  cost: [string, string, string];
  good: [boolean, boolean, boolean];
}
const OPS: Record<number, Op> = {
  1: { name: 'find the minimum', heap: [2], bst: [5, 3, 2], arr: [2], cost: ['O(1): the root', 'O(log n): go left', 'O(1): index 0'], good: [true, true, true] },
  2: { name: 'find the value 6', heap: [2, 5, 3, 9, 6, 8, 4], bst: [5, 8, 6], arr: [5, 8, 6], scan: true, cost: ['O(n): check all', 'O(log n): one path', 'O(log n): binary search'], good: [false, true, true] },
  3: { name: 'insert 7', heap: [7], bst: [5, 8, 6, 7], arr: [7, 8, 9], cost: ['O(log n): sift up', 'O(log n): one path', 'O(n): shift right'], good: [true, true, false] },
  4: { name: 'list all in order', heap: [], bst: [], arr: [], cost: ['O(n log n): pop all', 'O(n): inorder walk', 'O(n): already sorted'], good: [false, true, true] },
};

function MiniTree({ cx, nodes, touched, scan, fresh }: { cx: number; nodes: Record<number, number>; touched: number[]; scan?: boolean; fresh?: number }) {
  const idx = Object.keys(nodes).map(Number);
  return (
    <>
      {idx.map((i) => (i === 0 ? null : <Arrow key={`e${cx}-${i}`} from={pos(cx, parent(i))} to={pos(cx, i)} head="none" trim={R} draw={false} tone={touched.includes(nodes[i]!) && touched.includes(nodes[parent(i)]!) && !scan ? 'accent' : 'faint'} />))}
      {idx.map((i) => {
        const v = nodes[i]!;
        const on = touched.includes(v);
        const tone: Tone | undefined = v === fresh ? 'info' : on ? (scan ? 'warning' : 'accent') : undefined;
        return <Box key={`n${cx}-${v}`} x={pos(cx, i)[0]} y={pos(cx, i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={tone ?? 'ink'} fill={tone ? 'soft' : 'surface'} delay={on && !scan ? touched.indexOf(v) * 0.35 : 0} />;
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const op = OPS[s];
  const ins = s === 3;
  const sorted = ins ? SORT1 : SORT0;
  const ax = PX[2]! - (8 * (CELL + CG) - CG) / 2;
  const arrHl: Record<number, Tone> = {};
  if (op) sorted.forEach((v, i) => {
    if (op.arr.includes(v)) arrHl[i] = v === 7 ? 'info' : 'accent';
  });
  if (s === 4) sorted.forEach((_, i) => (arrHl[i] = 'success'));

  return (
    <>
      <SceneTitle sub="the same seven values, three structures, four operations">Heap vs BST vs sorted array</SceneTitle>

      {s <= 4 && (
        <>
          {['min-heap', 'BST (balanced)', 'sorted array'].map((t, k) => (
            <Label key={t} x={PX[k]!} y={175} size="sm" weight={650} tone="muted">
              {t}
            </Label>
          ))}
          <MiniTree cx={PX[0]!} nodes={ins ? HEAP1 : HEAP0} touched={op?.heap ?? []} scan={op?.scan} fresh={ins ? 7 : undefined} />
          <MiniTree cx={PX[1]!} nodes={ins ? BST1 : BST0} touched={op?.bst ?? []} fresh={ins ? 7 : undefined} />
          <Cells values={sorted} keys={sorted.map((v) => `s${v}`)} x={ax} y={AY} cell={CELL} gap={CG} highlight={arrHl} />
          {s === 2 && [3, 5, 4].map((i, k) => <Label key={`m${i}`} x={PX[2]!} y={AY + 70 + k * 34} size="xs" mono tone="accent" delay={k * 0.4}>{['mid 5 < 6: go right', 'mid 8 > 6: go left', 'found 6'][k]!}</Label>)}

          <Label x={500} y={565} size="md" weight={650} tone="accent" show={!!op}>
            {op?.name ?? ''}
          </Label>
          {op?.cost.map((txt, k) => (
            <Label key={`c${s}-${k}`} x={PX[k]!} y={635} size="sm" tone={op.good[k] ? 'success' : 'danger'} wrap={300} delay={0.8}>
              {txt}
            </Label>
          ))}
          <Label x={500} y={600} size="sm" tone="muted" show={s === 0} wrap={860}>
            values 2, 3, 4, 5, 6, 8, 9
          </Label>
        </>
      )}

      {s === 5 && (
        <Table
          columns={['operation', 'heap', 'BST', 'sorted array']}
          rows={[
            ['find min', 'O(1)', 'O(log n)', 'O(1)'],
            ['find any value', 'O(n)', 'O(log n)', 'O(log n)'],
            ['insert', 'O(log n)', 'O(log n)', 'O(n)'],
            ['remove min', 'O(log n)', 'O(log n)', 'O(n)'],
            ['all in order', 'O(n log n)', 'O(n)', 'O(n)'],
          ]}
          colW={[250, 210, 210, 230]}
          rowH={60}
          x={50}
          y={190}
          highlightCols={{ 1: 'accent' }}
        />
      )}

      {s === 6 && (
        <>
          <Label x={500} y={260} size="sm" tone="accent" wrap={860}>heap: you only ever need the min (or max), again and again</Label>
          <Label x={500} y={350} size="sm" tone="ink" wrap={860}>balanced BST: search, order and frequent inserts together</Label>
          <Label x={500} y={440} size="sm" tone="ink" wrap={860}>sorted array: data rarely changes but is searched often</Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={860}>BST costs assume a balanced tree; a lopsided one degrades to O(n)</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>pick the structure by the operations you need</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={860}>heap: O(1) min, O(log n) insert and remove, but O(n) search</Label>
          <Label x={500} y={390} size="sm" tone="ink" wrap={860}>BST: O(log n) for everything, and in-order output</Label>
          <Label x={500} y={460} size="sm" tone="ink" wrap={860}>sorted array: O(log n) search, but O(n) insert</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>a heap is only partly ordered, which is why it is cheap</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Same data, three structures',
  steps: [
    { caption: 'The same seven values stored three ways: a **min-heap**, a balanced **binary search tree** (BST: left smaller, right larger) and a **sorted array**. Which one is best depends on the operations you need.', duration: 11000 },
    { caption: '**Find the minimum.** The heap has it at the root and the sorted array at index 0: O(1). The BST walks left to the bottom: O(log n). All three are fine.', duration: 10000 },
    {
      caption: '**Find the value 6.** The BST follows one path, 5 → 8 → 6, and binary search on the array halves it twice. The heap\'s rule says nothing about left or right, so it must **check every node**: O(n).',
      checkpoint: {
        prompt: 'Which structure has to look at every value to find 6?',
        options: ['The heap', 'The BST', 'The sorted array'],
        answer: 0,
        explanation: 'A heap only orders each parent above its children; 6 could be in either subtree. The BST and the sorted array both rule out half the values at each step.',
      },
      duration: 12000,
    },
    { caption: '**Insert 7.** The heap appends it and sifts up one level; the BST follows one path to an empty spot: both O(log n). The sorted array must **shift** 8 and 9 to make room: O(n).', duration: 11000 },
    { caption: '**List everything in order.** The sorted array already is; the BST gives it with an inorder walk (left, node, right): O(n). The heap is not sorted: you must pop n times, O(n log n).', duration: 11000 },
    { caption: 'The scorecard. The heap wins only at the minimum, which it reads in O(1) and removes in O(log n). It loses at searching and at order.', duration: 9000 },
    { caption: 'So: use a **heap** when you repeatedly need just the smallest or largest (a priority queue). Use a **balanced BST** when you need search and order together with frequent updates. Use a **sorted array** when data rarely changes.', duration: 12000 },
    { caption: 'Interview answer: a heap gives O(1) min and O(log n) insert and remove, but O(n) search and no order. A balanced BST gives O(log n) search, insert, delete and min plus sorted iteration. A sorted array searches in O(log n) but inserts in O(n).', duration: 12500 },
  ],
  Scene,
});
