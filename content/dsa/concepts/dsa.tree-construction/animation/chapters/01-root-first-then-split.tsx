'use client';
import { Arrow, Box, Brace, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the root of the current sub-problem accent
 *   its left-subtree part info · its right-subtree part warning · None markers faint
 */

const R = 30;
const X0 = 520;
const W = 440;
const Y0 = 210;
const GAP = 130;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

const PRE = [3, 9, 20, 15, 7];
const INO = [9, 3, 15, 20, 7];
const CELL = 64;
const GAPC = 6;
const AX = 40;
const PRE_Y = 220;
const IN_Y = 370;

// heap-style slots: children of slot k are 2k (left) and 2k+1 (right); step it appears on
const NODES: { v: number; slot: number; at: number }[] = [
  { v: 3, slot: 1, at: 1 },
  { v: 9, slot: 2, at: 4 },
  { v: 20, slot: 3, at: 5 },
  { v: 15, slot: 6, at: 5 },
  { v: 7, slot: 7, at: 5 },
];

const TOKENS = ['3', '9', '#', '#', '20', '15', '#', '#', '7', '#', '#'];

const CODE = 'def build(pre, ino):\n    if not pre:\n        return None\n    root = Node(pre[0])\n    k = ino.index(pre[0])\n    root.left = build(pre[1:k+1], ino[:k])\n    root.right = build(pre[k+1:], ino[k+1:])\n    return root';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const arrays = s <= 5;
  const tree = s <= 5 || s === 7;

  const preHi = c.pick<Record<number, Tone>>({ 0: {}, 1: { 0: 'accent' }, 3: { 0: 'accent', 1: 'info', 2: 'warning', 3: 'warning', 4: 'warning' }, 4: { 1: 'accent' }, 5: { 2: 'accent', 3: 'info', 4: 'warning' } });
  const preDim = c.pick<number[]>({ 0: [], 4: [0, 2, 3, 4], 5: [0, 1] });
  const inHi = c.pick<Record<number, Tone>>({ 0: {}, 2: { 1: 'accent', 0: 'info', 2: 'warning', 3: 'warning', 4: 'warning' }, 4: { 0: 'accent' }, 5: { 3: 'accent', 2: 'info', 4: 'warning' } });
  const inDim = c.pick<number[]>({ 0: [], 4: [1, 2, 3, 4], 5: [0, 1] });
  const cx = (i: number) => cellX(AX, i, CELL, GAPC);
  const nodeTone = (v: number): Tone => (s === 1 && v === 3) || (s === 4 && v === 9) || (s === 5 && v === 20) ? 'accent' : s === 5 && v === 15 ? 'info' : s === 5 && v === 7 ? 'warning' : 'ink';

  return (
    <>
      <SceneTitle sub="preorder names the root, inorder splits left from right">Rebuild a tree from two traversals</SceneTitle>

      {!card && (
        <>
          {arrays && (
            <>
              <Cells values={PRE} x={AX} y={PRE_Y} cell={CELL} gap={GAPC} indices={false} label="preorder" highlight={preHi} dim={preDim} />
              <Cells values={INO} x={AX} y={IN_Y} cell={CELL} gap={GAPC} indices={false} label="inorder" highlight={inHi} dim={inDim} />
              <Brace x1={cx(0) - 28} x2={cx(0) + 28} y={IN_Y + 40} label="left" tone="info" show={s >= 2 && s <= 3} />
              <Brace x1={cx(2) - 28} x2={cx(4) + 28} y={IN_Y + 40} label="right" tone="warning" show={s >= 2 && s <= 3} delay={0.3} />
              <Brace x1={cx(2) - 28} x2={cx(4) + 28} y={PRE_Y - 52} tone="warning" flip show={s === 3} delay={0.6} />
            </>
          )}

          {tree && (
            <>
              {NODES.filter((n) => n.slot > 1 && n.at <= s).map((n) => (
                <Arrow key={`e${n.v}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone="faint" trim={R} draw={false} />
              ))}
              {NODES.filter((n) => n.at <= s).map((n) => {
                const t = s === 7 ? 'ink' : nodeTone(n.v);
                return <Box key={`n${n.v}`} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.v)} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={s === 5 && n.v === 20} delay={s === n.at ? 1.1 : 0} />;
              })}
            </>
          )}

          {/* the root value flies from preorder into the tree */}
          {s === 1 && <Travel key="fly3" path={[[cx(0), PRE_Y], pos(1)]} duration={1} delay={0.2} w={24} h={24} tone="accent" absorb />}
          {s === 4 && <Travel key="fly9" path={[[cx(1), PRE_Y], pos(2)]} duration={1} delay={0.2} w={24} h={24} tone="accent" absorb />}
          {s === 5 && <Travel key="fly20" path={[[cx(2), PRE_Y], pos(3)]} duration={1} delay={0.2} w={24} h={24} tone="accent" absorb />}

          <Label x={40} y={520} anchor="start" size="sm" tone="muted" wrap={430} show={s === 0} delay={0.4}>
            values are unique, so each one names exactly one node
          </Label>
          <Label x={40} y={520} anchor="start" size="sm" tone="accent" wrap={430} show={s === 1} delay={0.4}>
            preorder visits the root first: 3 is the root
          </Label>
          <Label x={40} y={540} anchor="start" size="sm" tone="ink" wrap={430} show={s === 2} delay={0.8}>
            left of 3 in inorder: 1 value · right of 3: 3 values
          </Label>
          <Label x={40} y={540} anchor="start" size="sm" tone="ink" wrap={430} show={s === 3} delay={0.8}>
            so in preorder, the next 1 value is the left subtree and the last 3 are the right
          </Label>
          <Label x={40} y={540} anchor="start" size="sm" tone="ink" wrap={430} show={s === 4} delay={0.4}>
            left: preorder [9], inorder [9] → a single leaf
          </Label>
          <Label x={40} y={540} anchor="start" size="sm" tone="ink" wrap={430} show={s === 5} delay={1.4}>
            right: root 20, then 15 on its left and 7 on its right
          </Label>

          {/* step 6: the code and its cost */}
          {s === 6 && (
            <>
              <CodeBlock x={60} y={150} w={880} lineH={40} code={CODE} highlight={[4, 5]} />
              <Label x={500} y={540} size="sm" tone="ink" wrap={860} delay={0.6}>
                searching inorder each time costs O(n) per node: O(n²) in the worst case
              </Label>
              <Label x={500} y={600} size="sm" tone="success" wrap={860} delay={1.4}>
                store value → inorder position in a hash map first: O(n) total
              </Label>
            </>
          )}

          {/* step 7: serialise with None markers */}
          {s === 7 && (
            <>
              <Cells values={TOKENS} keys={TOKENS.map((t, i) => `${t}${i}`)} x={30} y={620} cell={52} gap={8} indices={false} label="preorder with # for None" highlight={Object.fromEntries(TOKENS.map((t, i) => [i, t === '#' ? 'faint' : 'accent'] as [number, Tone]))} stagger={0.12} />
              <Label x={40} y={300} anchor="start" size="sm" tone="ink" wrap={420} delay={0.4}>
                to save a tree as text, write its preorder and mark every empty child with #
              </Label>
              <Label x={40} y={420} anchor="start" size="sm" tone="muted" wrap={420} delay={1.8}>
                to load it, read tokens in the same order: a number makes a node, # means None
              </Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>root from preorder, split by inorder</Label>
          <Label x={500} y={330} size="sm" tone="accent" wrap={860}>pre[0] is the root</Label>
          <Label x={500} y={390} size="sm" tone="info" wrap={860}>its position in inorder gives the left subtree's size</Label>
          <Label x={500} y={450} size="sm" tone="warning" wrap={860}>recurse on both halves · hash map of positions: O(n)</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>serialise: preorder with # for None, read back in the same order</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Root first, then split',
  steps: [
    { caption: 'One traversal alone cannot rebuild a tree: many different trees share the same preorder. But **preorder plus inorder** pins down exactly one tree, as long as the values are unique.', duration: 10500 },
    { caption: 'Preorder visits a node before its children, so the **first** value is the root: 3.', duration: 7500 },
    { caption: 'Inorder visits the left subtree, then the node, then the right subtree. So find 3 in inorder: everything **before** it (9) is the left subtree, everything **after** it (15, 20, 7) is the right.', duration: 11500 },
    { caption: 'The left subtree has 1 value, so in preorder the next 1 value belongs to the left subtree and the remaining 3 to the right. Now each side has its own preorder and inorder: the same problem, smaller.', duration: 11500 },
    { caption: 'Recurse on the left: preorder [9], inorder [9]. The root is 9 and nothing is left over on either side, so 9 is a leaf under 3.', duration: 9000 },
    {
      caption: 'Recurse on the right: preorder [20, 15, 7], inorder [15, 20, 7]. The root is **20**; 15 sits before it in inorder, so it goes left, and 7 goes right. The tree is rebuilt.',
      duration: 11500,
      checkpoint: {
        prompt: 'The right side has preorder [20, 15, 7] and inorder [15, 20, 7]. Which value is the root of the right subtree, and where does 15 go?',
        options: ['20 is the root; 15 is its left child', '15 is the root; 20 is its right child', '7 is the root; 15 and 20 are its children'],
        answer: 0,
        explanation: 'Preorder starts with 20, so 20 is the root. In inorder, 15 comes before 20, so it is in 20\'s left subtree; 7 comes after, so it is on the right.',
      },
    },
    { caption: 'In code, each call takes `pre[0]`, finds it in inorder and recurses on the two slices. Searching inorder every time costs O(n) per node, up to **O(n²)**. A hash map from value to inorder position makes the whole build **O(n)**.', duration: 12500 },
    { caption: '**Serialising** a tree means turning it into text, then back. Write its preorder and put **#** for every empty child. Reading the tokens back in the same order rebuilds exactly the same tree, because the # marks say where each branch ends.', duration: 12500 },
    { caption: 'Interview answer: preorder\'s first value is the root. Its position in inorder splits the values into the left and right subtrees, which tells me how to slice preorder too. Recurse on both halves; with a hash map of inorder positions it is O(n).', duration: 12000 },
  ],
  Scene,
});
