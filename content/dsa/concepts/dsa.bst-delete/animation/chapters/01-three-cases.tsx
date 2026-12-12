'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the node being deleted danger · the node that moves up or is copied success
 *   the walk to the successor warning · the current case label accent
 */

const R = 32;
const X0 = 120;
const W = 760;
const Y0 = 200;
const GAP = 115;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

interface TNode {
  key: string; // stable identity so moves animate
  v: number;
  slot: number;
}
const T0: TNode[] = [
  { key: 'n8', v: 8, slot: 1 },
  { key: 'n3', v: 3, slot: 2 },
  { key: 'n10', v: 10, slot: 3 },
  { key: 'n1', v: 1, slot: 4 },
  { key: 'n6', v: 6, slot: 5 },
  { key: 'n14', v: 14, slot: 7 },
  { key: 'n4', v: 4, slot: 10 },
  { key: 'n7', v: 7, slot: 11 },
  { key: 'n13', v: 13, slot: 14 },
];
const without = (t: TNode[], k: string) => t.filter((n) => n.key !== k);
const T2 = without(T0, 'n13');
const T4 = without(T2, 'n10').map((n) => (n.key === 'n14' ? { ...n, slot: 3 } : n));
const T6 = without(T4, 'n4').map((n) => (n.key === 'n3' ? { ...n, v: 4 } : n));
const TREES: Record<number, TNode[]> = { 0: T0, 2: T2, 4: T4, 6: T6 };

const CASES = ['1. leaf: just remove it', '2. one child: the child takes its place', '3. two children: copy in the successor'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const tree = c.pick(TREES);
  const at = (slot: number) => tree.find((n) => n.slot === slot);
  const target = c.pick<string | null>({ 0: null, 1: 'n13', 2: null, 3: 'n10', 4: null, 5: 'n3', 6: null });
  const mover = c.pick<string | null>({ 0: null, 3: 'n14', 4: 'n14', 5: 'n4', 6: 'n3', 7: null });
  const caseIdx = c.pick<number | null>({ 0: null, 1: 0, 3: 1, 5: 2, 7: null });

  const tone = (n: TNode): Tone => (n.key === target ? 'danger' : n.key === mover ? 'success' : 'ink');

  return (
    <>
      <SceneTitle sub="leaf, one child, or two children">BST deletion: three cases</SceneTitle>

      {!card && s <= 7 && (
        <>
          {tree
            .filter((n) => n.slot > 1)
            .map((n) => {
              const parent = at(Math.floor(n.slot / 2));
              return parent ? <Arrow key={`e${n.key}`} from={pos(parent.slot)} to={pos(n.slot)} head="none" tone="faint" trim={R} draw={false} /> : null;
            })}
          {tree.map((n) => {
            const t = tone(n);
            return <Box key={n.key} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.v)} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={(s === 4 && n.key === 'n14') || (s === 6 && n.key === 'n3')} glowTone="success" delay={s === 6 && n.key === 'n3' ? 1.6 : 0} />;
          })}

          {/* walk to the successor: right once, then left as far as possible */}
          {s === 5 && <Travel key="succ" path={[pos(2), pos(5), pos(10)]} duration={1.8} delay={0.6} w={22} h={22} tone="warning" absorb />}
          {s === 5 && (
            <Label x={pos(10)[0] - 46} y={pos(10)[1]} anchor="end" size="sm" tone="success" weight={650} delay={2.4}>
              successor
            </Label>
          )}
          {/* the successor's value is copied up */}
          {s === 6 && <Travel key="copy" path={[pos(10), pos(5), pos(2)]} duration={1.4} delay={0.2} label="4" w={40} h={40} tone="success" absorb />}

          {/* the three cases */}
          {CASES.map((txt, k) => (
            <Label key={`c${k}`} x={60} y={600 + k * 40} anchor="start" size="sm" tone={caseIdx === k ? 'accent' : 'faint'} weight={caseIdx === k ? 650 : 500} show={s >= 1 && caseIdx !== null ? k <= caseIdx : s === 0} delay={s === 0 ? k * 0.4 : 0}>
              {txt}
            </Label>
          ))}

          <Label x={940} y={640} anchor="end" size="sm" tone="success" wrap={420} show={s === 2} delay={0.3}>
            13 is gone; 14's left is now None
          </Label>
          <Label x={940} y={640} anchor="end" size="sm" tone="success" wrap={420} show={s === 4} delay={0.6}>
            8's right now points to 14
          </Label>
          <Label x={940} y={640} anchor="end" size="sm" tone="ink" wrap={400} show={s === 5} delay={0.3}>
            smallest value larger than 3
          </Label>
          <Label x={940} y={640} anchor="end" size="sm" tone="success" wrap={400} show={s === 6} delay={1.8}>
            copy 4 up, then delete the old 4 (a leaf)
          </Label>
          <Label x={500} y={640} size="sm" tone="ink" wrap={880} show={s === 7}>
            find the node + walk to the successor = one path down: O(h)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>delete by counting children</Label>
          <Label x={500} y={330} size="sm" tone="ink" wrap={860}>leaf: remove it</Label>
          <Label x={500} y={390} size="sm" tone="ink" wrap={860}>one child: the child takes its place</Label>
          <Label x={500} y={450} size="sm" tone="success" wrap={860}>two children: copy in the inorder successor, then delete that</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>O(h) · the BST rule holds after every case</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Three cases',
  steps: [
    { caption: 'Deleting from a BST must keep the rule: smaller on the left, larger on the right, at every node. First search for the node; then what you do depends on **how many children** it has.', duration: 10000 },
    { caption: 'Case 1: delete **13**, a **leaf** (a node with no children). Nothing hangs below it, so nothing else needs to move.', duration: 8500 },
    { caption: 'Just remove it: its parent\'s link becomes `None`. The rest of the tree is untouched.', duration: 7500 },
    { caption: 'Case 2: delete **10**, which has **one child**, 14. Every value under 10 is larger than 8, so the whole subtree can move up as a block.', duration: 9500 },
    { caption: 'The child takes the deleted node\'s place: 8\'s right link now points straight to 14. The rule still holds, because 14 and everything under it were already on 8\'s right.', duration: 10500 },
    {
      caption: 'Case 3: delete **3**, which has **two children**. We need a value that is larger than everything on its left and smaller than everything on its right: the **inorder successor**, the smallest value in its right subtree. Go right once, then left as far as possible: **4**.',
      duration: 13500,
      checkpoint: {
        prompt: 'Node 3 has two children: 1 on the left, and 6 (with children 4 and 7) on the right. Which value should replace 3?',
        options: ['4', '6', '1'],
        answer: 0,
        explanation: '4 is the smallest value in 3\'s right subtree, so it is larger than everything on the left (1) and smaller than everything that stays on the right (6 and 7). The rule holds.',
      },
    },
    {
      caption: 'Copy 4 into the node that held 3, then delete the old 4. The successor never has a left child, so removing it is always case 1 or case 2. The tree is still a valid BST.',
      duration: 12000,
    },
    { caption: 'Cost: finding the node and walking down to its successor follow one path from the root, so deletion is **O(h)**, like search and insert.', duration: 8500 },
    { caption: 'Interview answer: find the node. A leaf is removed; a node with one child is replaced by that child; a node with two children takes the value of its inorder successor, the smallest node in its right subtree, which is then deleted. O(h).', duration: 12000 },
  ],
  Scene,
});
