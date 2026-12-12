'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · balance factors muted · an unbalanced node danger
 *   the node that rises in a rotation success · the subtree that changes parent (B) accent
 */

const R = 30;
interface Layout {
  x0: number;
  w: number;
}
const posIn = (L: Layout, slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = L.w / 2 ** d;
  return [L.x0 + span * (slot - 2 ** d + 0.5), 220 + d * 120];
};
const CENTER: Layout = { x0: 280, w: 440 };
const RIGHT: Layout = { x0: 520, w: 440 };

interface Item {
  key: string;
  label: string;
  slot: number;
  bf?: string; // balance factor shown next to the node
  sub?: boolean; // a whole subtree (drawn as a dashed box)
}
const FRAMES: Record<number, Item[]> = {
  0: [
    { key: '10', label: '10', slot: 1, bf: '−1' },
    { key: '20', label: '20', slot: 3, bf: '0' },
  ],
  1: [
    { key: '10', label: '10', slot: 1, bf: '−2' },
    { key: '20', label: '20', slot: 3, bf: '−1' },
    { key: '30', label: '30', slot: 7, bf: '0' },
  ],
  2: [
    { key: '20', label: '20', slot: 1, bf: '0' },
    { key: '10', label: '10', slot: 2, bf: '0' },
    { key: '30', label: '30', slot: 3, bf: '0' },
  ],
  3: [
    { key: 'x', label: 'x', slot: 1 },
    { key: 'A', label: 'A', slot: 2, sub: true },
    { key: 'y', label: 'y', slot: 3 },
    { key: 'B', label: 'B', slot: 6, sub: true },
    { key: 'C', label: 'C', slot: 7, sub: true },
  ],
  4: [
    { key: 'y', label: 'y', slot: 1 },
    { key: 'x', label: 'x', slot: 2 },
    { key: 'C', label: 'C', slot: 3, sub: true },
    { key: 'A', label: 'A', slot: 4, sub: true },
    { key: 'B', label: 'B', slot: 5, sub: true },
  ],
  5: [
    { key: 'z10', label: '10', slot: 1, bf: '−2' },
    { key: 'z30', label: '30', slot: 3, bf: '+1' },
    { key: 'z20', label: '20', slot: 6, bf: '0' },
  ],
  6: [
    { key: 'z10', label: '10', slot: 1, bf: '−2' },
    { key: 'z20', label: '20', slot: 3, bf: '−1' },
    { key: 'z30', label: '30', slot: 7, bf: '0' },
  ],
  7: [
    { key: 'z20', label: '20', slot: 1, bf: '0' },
    { key: 'z10', label: '10', slot: 2, bf: '0' },
    { key: 'z30', label: '30', slot: 3, bf: '0' },
  ],
};

const CODE = 'def rotate_left(x):\n    y = x.right\n    x.right = y.left\n    y.left = x\n    update_height(x)\n    update_height(y)\n    return y';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 10;
  const items = FRAMES[s];
  const L = s === 3 || s === 4 ? RIGHT : CENTER;
  const P = (slot: number) => posIn(L, slot);
  const bySlot = (slot: number) => items?.find((n) => n.slot === slot);

  const tone = (n: Item): Tone => {
    if (n.key === 'B') return 'accent';
    if (n.bf === '−2') return 'danger';
    if ((s === 2 && n.key === '20') || (s === 4 && n.key === 'y') || (s === 6 && n.key === 'z20') || (s === 7 && n.key === 'z20')) return 'success';
    return n.sub ? 'muted' : 'ink';
  };

  return (
    <>
      <SceneTitle sub="a constant-time relink that keeps the order and lowers the height">AVL rotations</SceneTitle>

      {!card && items && (
        <>
          {items
            .filter((n) => n.slot > 1)
            .map((n) => {
              const parent = bySlot(Math.floor(n.slot / 2));
              if (!parent) return null;
              const moved = n.key === 'B' && s === 4;
              return <Arrow key={`e${n.key}`} from={P(parent.slot)} to={P(n.slot)} head="none" tone={moved ? 'accent' : 'faint'} width={moved ? 'bold' : 'base'} trim={[R, n.sub ? 32 : R]} draw={false} />;
            })}
          {items.map((n) => {
            const t = tone(n);
            const [x, y] = P(n.slot);
            return n.sub ? (
              <Box key={n.key} x={x} y={y} w={74} h={60} radius={12} label={n.label} mono labelSize="sm" tone={t} dashed fill={t === 'accent' ? 'soft' : 'surface'} glow={s === 4 && n.key === 'B'} />
            ) : (
              <Box key={n.key} x={x} y={y} w={R * 2} h={R * 2} radius={R} label={n.label} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={t === 'danger' || (t === 'success' && (s === 2 || s === 7))} glowTone={t === 'danger' ? 'danger' : 'success'} />
            );
          })}
          {items.map((n) =>
            n.bf !== undefined ? (
              <Label key={`bf${n.key}`} x={P(n.slot)[0] + R + 10} y={P(n.slot)[1] - R + 2} anchor="start" size="sm" mono tone={n.bf === '−2' ? 'danger' : 'muted'} delay={0.6}>
                {n.bf}
              </Label>
            ) : null,
          )}

          {(s === 3 || s === 4) && <CodeBlock x={20} y={170} w={440} lineH={38} code={CODE} highlight={s === 4 ? [3, 4] : [2]} focus />}
          <Label x={240} y={520} size="sm" mono tone="ink" show={s === 3 || s === 4}>
            inorder: A x B y C
          </Label>
          <Label x={240} y={560} size="sm" tone="success" show={s === 4} delay={0.8}>
            still the same order
          </Label>

          <Label x={500} y={620} size="sm" tone="muted" wrap={880} show={s === 0} delay={0.4}>
            balance factor = height(left) − height(right); AVL allows only −1, 0 or +1
          </Label>
          <Label x={500} y={620} size="sm" tone="danger" wrap={880} show={s === 1} delay={0.6}>
            10 is too heavy on the right (−2): right-right case
          </Label>
          <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 2} delay={0.6}>
            rotate left at 10: 20 rises · height 3 → 2
          </Label>
          <Label x={500} y={660} size="sm" tone="accent" wrap={880} show={s === 4} delay={0.6}>
            B changes parent: from y's left to x's right
          </Label>
          <Label x={500} y={620} size="sm" tone="danger" wrap={880} show={s === 5} delay={0.4}>
            insert 10, 30, 20: right then left, a zig-zag
          </Label>
          <Label x={500} y={620} size="sm" tone="ink" wrap={880} show={s === 6} delay={0.6}>
            first rotate right at 30: the zig-zag becomes a straight line
          </Label>
          <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 7} delay={0.6}>
            then rotate left at 10: balanced
          </Label>
        </>
      )}

      {s === 8 && (
        <>
          <Table
            x={90}
            y={220}
            colW={[260, 560]}
            rowH={64}
            columns={['heavy side', 'fix']}
            rows={[
              ['left-left', 'rotate right'],
              ['right-right', 'rotate left'],
              ['left-right', 'rotate left at child, then right'],
              ['right-left', 'rotate right at child, then left'],
            ]}
            highlightRows={{ 3: 'success' }}
          />
        </>
      )}

      {s === 9 && (
        <>
          <Label x={500} y={260} size="sm" tone="ink" wrap={860}>a rotation changes a few links: O(1)</Label>
          <Label x={500} y={340} size="sm" tone="success" wrap={860} delay={0.6}>the height stays about log n, so search, insert and delete are O(log n)</Label>
          <Label x={500} y={440} size="sm" tone="info" wrap={860} delay={1.2}>AVL: strict balance, shallower, faster lookups, more rotations</Label>
          <Label x={500} y={500} size="sm" tone="accent" wrap={860} delay={1.8}>red-black: looser balance, fewer rotations on insert and delete</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>fix a −2 or +2 with one or two rotations</Label>
          <Label x={500} y={330} size="sm" tone="success" wrap={860}>straight line: one rotation lifts the middle node</Label>
          <Label x={500} y={390} size="sm" tone="ink" wrap={860}>zig-zag: rotate the child first, then the node</Label>
          <Label x={500} y={450} size="sm" tone="accent" wrap={860}>the middle subtree changes parent; inorder order is kept</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>each rotation O(1) · height stays O(log n)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Rotate to rebalance',
  steps: [
    { caption: 'An **AVL tree** is a binary search tree that stays balanced. Each node has a **balance factor**: the height of its left subtree minus the height of its right subtree. AVL allows only −1, 0 or +1.', duration: 11000 },
    { caption: 'Insert 30. It goes right of 20, and now 10\'s left side has height 0 and its right side height 2: balance factor **−2**. The tree is too heavy on the right, along a straight right-right line.', duration: 11000 },
    { caption: 'Fix it with a **left rotation** at 10: its right child 20 moves up to take its place, and 10 becomes 20\'s left child. Every balance factor is back to 0, and the height drops from 3 to 2.', duration: 11500 },
    { caption: 'In general: node x has a right child y, and A, B and C are whole subtrees. Reading inorder gives A, x, B, y, C. A rotation must keep that order, because it is the sorted order of the BST.', duration: 11500 },
    { caption: 'After the left rotation, y is on top and x is its left child. A stays with x and C stays with y. Only **B** changes parent: from y\'s left to x\'s right. The order is still A, x, B, y, C, and only a few links changed: **O(1)**.', duration: 13000 },
    { caption: 'Now insert 10, 30, 20 instead. 30 is right of 10, and 20 is left of 30. 10 is again at −2, but the path bends: right, then left. This is a **zig-zag**.', duration: 10500 },
    {
      caption: 'One rotation is not enough for a zig-zag. First **rotate right at 30**: 20 moves up, and the bend becomes a straight right-right line.',
      duration: 10000,
      checkpoint: {
        prompt: 'The tree is 10 → right 30 → left 20 (a zig-zag). What fixes it?',
        options: ['One left rotation at 10', 'A right rotation at 30, then a left rotation at 10', 'A right rotation at 10'],
        answer: 1,
        explanation: 'A single left rotation at 10 would just make a zig-zag the other way. Rotating at 30 first straightens the line, then the usual left rotation at 10 balances it. This is a double rotation.',
      },
    },
    { caption: 'Then the usual **left rotation at 10**: 20 rises to the top with 10 and 30 as children. A rotation at the child followed by one at the node is called a **double rotation**.', duration: 10000 },
    { caption: 'So there are four cases, named by where the extra height is. A straight line, left-left or right-right, needs one rotation the other way. A zig-zag, left-right or right-left, needs two: first at the child, then at the node.', duration: 12500 },
    { caption: 'Each rotation changes a few links, so it is **O(1)**. Because the balance rule holds at every node, the height stays about log n, and search, insert and delete stay **O(log n)**. Red-black trees use a looser rule and rotate less often on updates.', duration: 12500 },
    { caption: 'Interview answer: after an insert or delete, an AVL tree finds a node whose balance factor is ±2. A straight imbalance is fixed by one rotation, a zig-zag by two. Rotations keep the inorder order, cost O(1), and keep the height O(log n).', duration: 12000 },
  ],
  Scene,
});
