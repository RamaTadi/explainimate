'use client';
import { Arrow, Box, Brace, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the query range info · a node split into its children warning
 *   a node used whole success · a node skipped faint · the update path accent
 */

const X0 = 40;
const W = 920;
const Y0 = 200;
const GAP = 115;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

const A = [5, 2, 6, 1, 3, 4, 7, 2];
interface SNode {
  slot: number;
  l: number;
  r: number;
}
const NODES: SNode[] = [];
const fill = (slot: number, l: number, r: number) => {
  NODES.push({ slot, l, r });
  if (l === r) return;
  const m = Math.floor((l + r) / 2);
  fill(2 * slot, l, m);
  fill(2 * slot + 1, m + 1, r);
};
fill(1, 0, 7);
const level = (slot: number) => Math.floor(Math.log2(slot));
const sumOf = (arr: number[], n: SNode) => arr.slice(n.l, n.r + 1).reduce((x, y) => x + y, 0);
const A2 = A.map((v, i) => (i === 3 ? 6 : v));

// query a[1..5]: split (partial), used whole, skipped
const SPLIT = [1, 2, 3, 4];
const USED = [9, 5, 6];
const SKIP = [8, 7];
const UPDATE_PATH = [11, 5, 2, 1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const arr = s >= 5 ? A2 : A;
  const showNode = (n: SNode) => s >= 1 || n.l === n.r;

  const tone = (slot: number): Tone => {
    if (s === 3) return slot === 1 ? 'warning' : 'ink';
    if (s === 4) return SPLIT.includes(slot) ? 'warning' : USED.includes(slot) ? 'success' : SKIP.includes(slot) ? 'faint' : 'ink';
    if (s === 5) return UPDATE_PATH.includes(slot) ? 'accent' : 'ink';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="each node stores the sum of one block of the array">Segment tree</SceneTitle>

      {!card && s <= 5 && (
        <>
          {NODES.filter((n) => n.slot > 1 && s >= 1).map((n) => {
            const on = (s === 5 && UPDATE_PATH.includes(n.slot) && n.slot !== 1) || (s === 4 && (SPLIT.includes(n.slot) || USED.includes(n.slot)));
            return <Arrow key={`e${n.slot}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone={on ? (s === 5 ? 'accent' : 'warning') : 'faint'} trim={[32, 32]} draw={false} delay={s === 1 ? (3 - level(n.slot)) * 0.5 : 0} />;
          })}
          {NODES.filter(showNode).map((n) => {
            const t = tone(n.slot);
            const leaf = n.l === n.r;
            const changed = s === 5 && UPDATE_PATH.includes(n.slot);
            return (
              <Box
                key={`n${n.slot}`}
                x={pos(n.slot)[0]}
                y={pos(n.slot)[1]}
                w={leaf ? 76 : 96}
                h={62}
                radius={14}
                label={String(sumOf(arr, n))}
                sub={leaf ? `a[${n.l}]` : `${n.l}–${n.r}`}
                mono
                labelSize="sm"
                tone={t}
                fill={t === 'ink' || t === 'faint' ? 'surface' : 'soft'}
                glow={changed || (s === 4 && USED.includes(n.slot))}
                glowTone={changed ? 'accent' : 'success'}
                delay={s === 1 && !leaf ? (3 - level(n.slot)) * 0.5 : changed ? (UPDATE_PATH.indexOf(n.slot) * 0.7) : 0}
              />
            );
          })}

          {/* query range a[1..5] */}
          <Brace x1={pos(9)[0] - 36} x2={pos(13)[0] + 36} y={pos(9)[1] + 44} label="sum of a[1..5]?" tone="info" show={s === 3 || s === 4} />

          {/* the used blocks travel to the answer */}
          {s === 4 &&
            USED.map((sl, k) => <Travel key={`q${sl}`} path={[pos(sl), [500, 680]]} duration={1.1} delay={0.6 + k * 0.3} w={22} h={22} tone="success" absorb />)}
          <Label x={500} y={692} size="sm" mono tone="success" weight={650} show={s === 4} delay={2}>
            2 + 7 + 7 = 16
          </Label>

          {/* the update walks up one path */}
          {s === 5 && <Travel key="up" path={UPDATE_PATH.map(pos)} duration={2.2} delay={0.2} w={22} h={22} tone="accent" absorb />}

          <Label x={500} y={692} size="sm" tone="muted" wrap={900} show={s === 0} delay={0.4}>
            many range sums and many updates, mixed together
          </Label>
          <Label x={500} y={692} size="sm" tone="ink" wrap={900} show={s === 1} delay={1.8}>
            each parent = sum of its two children
          </Label>
          <Label x={500} y={692} size="sm" tone="ink" wrap={900} show={s === 2} delay={0.4}>
            4 levels for 8 items: about log n levels
          </Label>
          <Label x={500} y={692} size="sm" tone="muted" wrap={900} show={s === 3} delay={0.6}>
            inside: use whole · outside: skip · partly: ask both children
          </Label>
          <Label x={500} y={692} size="sm" tone="accent" wrap={900} show={s === 5} delay={0.4}>
            a[3]: 1 → 6, so add 5 to each block that contains index 3
          </Label>
        </>
      )}

      {s === 6 && (
        <>
          <Table
            x={150}
            y={250}
            colW={240}
            rowH={64}
            columns={['', 'update', 'range sum']}
            rows={[
              ['plain array', 'O(1)', 'O(n)'],
              ['prefix sums', 'O(n)', 'O(1)'],
              ['segment tree', 'O(log n)', 'O(log n)'],
            ]}
            highlightRows={{ 2: 'success' }}
          />
          <Label x={500} y={560} size="sm" tone="muted" wrap={860} delay={0.8}>
            build once in O(n) · about 2n nodes, so O(n) space
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>a tree of block sums</Label>
          <Label x={500} y={330} size="sm" tone="success" wrap={860}>query: combine the few blocks that fit inside the range</Label>
          <Label x={500} y={390} size="sm" tone="accent" wrap={860}>update: fix one path from the leaf to the root</Label>
          <Label x={500} y={450} size="sm" tone="ink" wrap={860}>both O(log n) · build O(n)</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>use it when range queries and updates are mixed</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Sums of blocks',
  steps: [
    { caption: 'An array of 8 numbers keeps changing, and we keep asking for the sum of a range. Prefix sums need O(n) to fix after each change; looping over the range is O(n) per question. A **segment tree** makes both fast.', duration: 11500 },
    { caption: 'Build it bottom-up. The leaves are the array items. Each parent stores the **sum of its two children**, so it covers a **block** of neighbouring items: 0–1, then 0–3, then the whole array.', duration: 11000 },
    { caption: 'The root holds the total, 30, for indexes 0 to 7. Each level halves the block size, so a tree over n items has about **log n** levels: 4 here.', duration: 9500 },
    { caption: 'Query: the sum of a[1..5]. Start at the root. A block fully **inside** the range is used whole. A block fully **outside** is skipped. A block that only **partly** overlaps asks both of its children.', duration: 12000 },
    {
      caption: 'Only three blocks are used whole: a[1] = 2, block 2–3 = 7 and block 4–5 = 7. The answer is **16**, without touching every item. At most a few blocks per level are visited: **O(log n)**.',
      duration: 12500,
      checkpoint: {
        prompt: 'Which blocks does the query for a[1..5] use whole?',
        options: ['a[1], 2–3 and 4–5', 'Every leaf from a[1] to a[5]', '0–3 and 4–7'],
        answer: 0,
        explanation: 'Blocks 0–3 and 4–7 stick out of the range, so they split. Their children 2–3 and 4–5 fit entirely inside, and on the left only the single leaf a[1] fits. 2 + 7 + 7 = 16.',
      },
    },
    { caption: 'Update: a[3] changes from 1 to 6. Only the blocks that **contain index 3** are wrong: the leaf, 2–3, 0–3 and the root. That is **one path** from the leaf to the root, one node per level: O(log n).', duration: 12000 },
    { caption: 'Compared with the simpler tools: a plain array has fast updates but slow sums, prefix sums the reverse. The segment tree pays **O(log n)** for both, after an O(n) build, using O(n) space.', duration: 11000 },
    { caption: 'Interview answer: a segment tree stores sums of blocks in a binary tree. A range query combines the few blocks that fit inside the range, and a point update fixes one leaf-to-root path. Both are O(log n), so it suits mixed updates and queries.', duration: 11500 },
  ],
  Scene,
});
