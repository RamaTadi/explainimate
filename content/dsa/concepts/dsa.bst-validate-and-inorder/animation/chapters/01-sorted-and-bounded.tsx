'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the inorder walk marker warning · the sorted output success
 *   allowed (low, high) ranges info · the node that breaks the rule danger
 */

const R = 32;
const X0 = 180;
const W = 640;
const Y0 = 200;
const GAP = 120;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

interface TNode {
  v: number;
  slot: number;
  range?: string;
}
// a valid BST
const GOOD: TNode[] = [
  { v: 8, slot: 1 },
  { v: 3, slot: 2 },
  { v: 10, slot: 3 },
  { v: 1, slot: 4 },
  { v: 6, slot: 5 },
  { v: 14, slot: 7 },
];
const INORDER = [1, 3, 6, 8, 10, 14];
// looks fine pair by pair, but 9 sits left of 8
const TRAP: TNode[] = [
  { v: 8, slot: 1, range: '(−∞, ∞)' },
  { v: 3, slot: 2, range: '(−∞, 8)' },
  { v: 10, slot: 3, range: '(8, ∞)' },
  { v: 1, slot: 4, range: '(−∞, 3)' },
  { v: 9, slot: 5, range: '(3, 8)' },
];
const RANGE_ORDER = [1, 2, 3, 4, 5];
const HOP = 0.6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const trap = s >= 3 && s <= 6;
  const nodes = trap ? TRAP : GOOD;
  const P = (v: number) => pos(nodes.find((n) => n.v === v)?.slot ?? 1);
  const showOut = s >= 1 && s <= 2;

  const tone = (n: TNode): Tone => {
    if (s === 2 && n.v === 6) return 'success';
    if (trap && n.v === 9 && (s === 4 || s === 6)) return 'danger';
    if (s === 6 && n.v !== 9) return 'info';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="inorder is sorted; every node lives inside a range set by its ancestors">BST: inorder and validation</SceneTitle>

      {!card && s <= 6 && (
        <>
          {nodes
            .filter((n) => n.slot > 1)
            .map((n) => (
              <Arrow key={`e${trap ? 't' : 'g'}${n.v}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone={trap && n.v === 9 && s >= 4 ? 'danger' : 'faint'} dashed={trap && n.v === 9 && s >= 4} trim={R} draw={false} />
            ))}
          {nodes.map((n) => {
            const t = tone(n);
            return <Box key={`${trap ? 't' : 'g'}${n.v}`} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.v)} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={trap && n.v === 9 && (s === 4 || s === 6)} glowTone="danger" />;
          })}

          {/* step 1: the inorder walk emits sorted values */}
          {s === 1 && <Travel key="walk" path={INORDER.map(P)} duration={HOP * (INORDER.length - 1)} delay={0.4} w={22} h={22} tone="warning" absorb />}
          <Cells values={INORDER} keys={INORDER.map((v) => `o${v}`)} x={260} y={640} cell={64} gap={8} indices={false} label="inorder" highlight={s === 2 ? { 2: 'success' } : Object.fromEntries(INORDER.map((_, i) => [i, 'success' as Tone]))} show={showOut} delay={s === 1 ? 0.4 : 0} stagger={s === 1 ? HOP : 0} />
          <Label x={500} y={524} size="sm" tone="success" show={s === 2} delay={0.4}>
            3rd smallest = 3rd value visited = 6
          </Label>

          {/* steps 3-6: the trap tree */}
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 3} delay={0.4}>
            each parent and child look fine: 3 &lt; 8 · 1 &lt; 3 · 9 &gt; 3 · 10 &gt; 8
          </Label>
          <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 4} delay={0.4}>
            9 is in 8's left subtree, so it must be smaller than 8
          </Label>

          {/* allowed ranges flow down from the root */}
          {s >= 5 &&
            s <= 6 &&
            TRAP.map((n) => {
              const [x, y] = pos(n.slot);
              const leftSide = n.slot % 2 === 0;
              return (
                <Label key={`r${n.v}`} x={n.slot === 1 ? x + R + 14 : leftSide ? x - R - 12 : x + R + 12} y={n.slot === 1 ? y : y} anchor={n.slot === 1 || !leftSide ? 'start' : 'end'} size="sm" mono tone={s === 6 && n.v === 9 ? 'danger' : 'info'} delay={s === 5 ? RANGE_ORDER.indexOf(n.slot) * 0.6 : 0}>
                  {n.range ?? ''}
                </Label>
              );
            })}
          <Label x={500} y={600} size="sm" tone="info" wrap={860} show={s === 5} delay={3.2}>
            go left: the node's value becomes the upper limit · go right: it becomes the lower limit
          </Label>
          <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 6} delay={0.4}>
            9 must be between 3 and 8 → not a valid BST
          </Label>
        </>
      )}

      {s === 7 && (
        <>
          <Label x={500} y={230} size="sm" tone="muted">another check: inorder must keep increasing</Label>
          <Cells values={[1, 3, 9, 8, 10]} keys={['a', 'b', 'c', 'd', 'e']} x={320} y={330} cell={64} gap={8} indices={false} highlight={{ 2: 'danger', 3: 'danger' }} />
          <Label x={500} y={420} size="sm" tone="danger" delay={0.6}>8 comes after 9: not sorted, so not a BST</Label>
          <Label x={500} y={520} size="sm" tone="ink" wrap={860} delay={1.4}>either check visits each node once: O(n) time, O(h) stack space</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>sorted inorder, bounded nodes</Label>
          <Label x={500} y={330} size="sm" tone="success" wrap={860}>inorder of a BST is sorted · kth smallest = kth visited</Label>
          <Label x={500} y={390} size="sm" tone="info" wrap={860}>validate: pass (low, high) down and tighten it at each step</Label>
          <Label x={500} y={450} size="sm" tone="danger" wrap={860}>checking only parent and child misses deeper violations</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>O(n) time · O(h) space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Sorted and bounded',
  steps: [
    { caption: 'In a binary search tree (BST), every left subtree holds smaller values and every right subtree larger ones. What happens if we walk it **inorder**: left subtree, then the node, then the right subtree?', duration: 10000 },
    { caption: 'The values come out **sorted**: 1, 3, 6, 8, 10, 14. At every node, everything smaller is on its left and printed first; everything larger is on its right and printed after.', duration: 11000 },
    { caption: 'That gives **kth smallest** for free: walk inorder and stop at the kth value visited. The 3rd smallest here is 6, found without sorting anything.', duration: 9500 },
    { caption: 'Now validation: is this tree a BST? Check each parent with its children: 3 < 8, 1 < 3, 9 > 3 and 10 > 8. Every pair looks fine.', duration: 10000 },
    {
      caption: 'It is **not** a BST. 9 sits in 8\'s left subtree, so it must be smaller than 8. Checking only a parent and its children misses rules set by **ancestors** higher up.',
      duration: 11000,
      checkpoint: {
        prompt: 'Every parent-child pair in this tree is in the right order. Is it a valid BST?',
        options: ['Yes, every pair is in order', 'No, 9 is in the left subtree of 8 but larger than 8', 'No, 1 should be the right child of 3'],
        answer: 1,
        explanation: 'The rule covers whole subtrees, not just children. 9 is below 8 on the left, so it must be smaller than 8.',
      },
    },
    { caption: 'The fix: pass each node an allowed **range** (low, high). The root allows anything. Going **left**, the parent\'s value becomes the new upper limit; going **right**, it becomes the new lower limit.', duration: 12000 },
    { caption: '9 arrives with the range (3, 8): it must be larger than 3 **and** smaller than 8. It is not, so the check returns False. Each node is checked against all its ancestors at once.', duration: 10500 },
    { caption: 'Another way: walk inorder and check that each value is larger than the one before. Here 8 comes after 9, so it fails. Both checks visit each node once: **O(n)** time, **O(h)** stack space.', duration: 11000 },
    { caption: 'Interview answer: inorder of a BST is sorted, so kth smallest is the kth node visited. To validate, pass (low, high) bounds down, tightening high when going left and low when going right; or check that the inorder sequence strictly increases. O(n).', duration: 12000 },
  ],
  Scene,
});
