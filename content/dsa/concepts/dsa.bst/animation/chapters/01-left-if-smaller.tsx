'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the node being compared accent · the search marker warning
 *   smaller side info · found / inserted success · not found danger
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

// heap-style slots: children of slot k are 2k (left) and 2k+1 (right)
const NODES: { v: number; slot: number }[] = [
  { v: 8, slot: 1 },
  { v: 3, slot: 2 },
  { v: 10, slot: 3 },
  { v: 1, slot: 4 },
  { v: 6, slot: 5 },
  { v: 14, slot: 7 },
];
const NEW = { v: 7, slot: 11 };
const S = (v: number) => (v === 7 ? 11 : NODES.find((n) => n.v === v)?.slot ?? 1);
const P = (v: number) => pos(S(v));
const LEFT_OF_8 = [3, 1, 6];

interface Walk {
  path: Point[];
  lines: string[];
  end: { text: string; tone: Tone };
}
const WALKS: Record<number, Walk> = {
  2: { path: [P(8), P(3)], lines: ['6 < 8 → go left'], end: { text: '', tone: 'ink' } },
  3: { path: [P(8), P(3), P(6)], lines: ['6 < 8 → go left', '6 > 3 → go right', '6 = 6 → found'], end: { text: 'found in 3 comparisons', tone: 'success' } },
  4: { path: [P(8), P(10), pos(6)], lines: ['9 > 8 → go right', '9 < 10 → go left', 'empty spot → not here'], end: { text: '9 is not in the tree', tone: 'danger' } },
  5: { path: [P(8), P(3), P(6), pos(11)], lines: ['7 < 8 → go left', '7 > 3 → go right', '7 > 6 → go right', 'empty spot → put 7 here'], end: { text: '7 becomes the right child of 6', tone: 'success' } },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const inserted = s >= 5;
  const walk = WALKS[s];
  const nodes = inserted ? [...NODES, NEW] : NODES;
  const visited = c.pick<number[]>({ 0: [], 2: [8, 3], 3: [8, 3, 6], 4: [8, 10], 5: [8, 3, 6, 7], 6: [] });

  const tone = (v: number): Tone => {
    if (s <= 1) return v === 8 ? 'accent' : LEFT_OF_8.includes(v) ? 'info' : 'ink';
    if ((s === 3 && v === 6) || (s === 5 && v === 7)) return 'success';
    if (visited.includes(v)) return 'accent';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="smaller values to the left, larger to the right">Binary search tree</SceneTitle>

      {!card && (
        <>
          {nodes.filter((n) => n.slot > 1).map((n) => (
            <Arrow key={`e${n.v}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone="faint" trim={R} draw={false} delay={n.v === 7 ? 3 : 0} />
          ))}
          {s === 4 && <Arrow key="gap" from={P(10)} to={pos(6)} head="none" tone="danger" dashed trim={[R, 18]} draw={false} delay={1.6} />}
          {s === 4 && <Box key="emptyspot" x={pos(6)[0]} y={pos(6)[1]} w={56} h={40} label="None" mono labelSize="xs" tone="danger" dashed delay={1.6} />}

          {nodes.map((n) => {
            const t = tone(n.v);
            return <Box key={`n${n.v}`} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.v)} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={(s === 3 && n.v === 6) || (s === 5 && n.v === 7)} glowTone="success" delay={n.v === 7 && s === 5 ? 3 : 0} />;
          })}

          {walk && <Travel key={`w${s}`} path={walk.path} duration={walk.path.length * 0.8} delay={0.3} w={22} h={22} tone="warning" absorb />}

          {/* comparisons made on the way down */}
          {walk &&
            walk.lines.map((ln, k) => (
              <Label key={`l${s}${k}`} x={60} y={604 + k * 36} anchor="start" size="sm" mono tone={k === walk.lines.length - 1 && s > 2 ? walk.end.tone : 'ink'} delay={0.3 + (k + 1) * 0.8}>
                {ln}
              </Label>
            ))}
          {walk && walk.end.text && (
            <Label x={940} y={680} anchor="end" size="sm" tone={walk.end.tone} weight={650} delay={0.3 + walk.lines.length * 0.8 + 0.4}>
              {walk.end.text}
            </Label>
          )}

          <Label x={500} y={600} size="sm" tone="info" wrap={880} show={s === 0} delay={0.4}>
            everything left of 8 is smaller (3, 1, 6); everything right is larger (10, 14)
          </Label>
          <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 0} delay={1.2}>
            the same rule holds at every node, not just the root
          </Label>
          <Label x={500} y={620} size="sm" tone="ink" wrap={880} show={s === 1} delay={0.4}>
            one comparison throws away a whole side, like binary search on a sorted array
          </Label>

          {/* cost: one level per comparison */}
          {s === 6 &&
            [0, 1, 2, 3].map((d) => (
              <Label key={`d${d}`} x={60} y={Y0 + d * GAP} anchor="start" size="sm" tone="muted" delay={d * 0.25}>
                {`level ${d}`}
              </Label>
            ))}
          <Label x={500} y={640} size="sm" tone="ink" wrap={880} show={s === 6} delay={1.2}>
            one comparison per level: O(h) for search and insert, h = height
          </Label>
          <Label x={500} y={690} size="sm" tone="muted" wrap={880} show={s === 6} delay={2}>
            bushy tree: h ≈ log n · tree shaped like a chain: h = n
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>left if smaller, right if larger</Label>
          <Label x={500} y={330} size="sm" tone="info" wrap={860}>every left subtree smaller, every right subtree larger</Label>
          <Label x={500} y={390} size="sm" tone="warning" wrap={860}>search: walk one path down from the root</Label>
          <Label x={500} y={450} size="sm" tone="success" wrap={860}>insert: search, then hang the value at the empty spot</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>O(h): about log n if balanced, n if it becomes a chain</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Left if smaller',
  steps: [
    { caption: 'A **binary search tree** (BST) is a binary tree with one rule: for every node, all values in its **left** subtree are smaller and all values in its **right** subtree are larger.', duration: 10500 },
    { caption: 'That rule turns the tree into a sorted structure you can search. At each node, one comparison tells you which side the value must be on, so the whole other side is skipped, just like binary search.', duration: 10500 },
    { caption: 'Search for 6. Start at the root: 6 is smaller than 8, so it can only be in the left subtree. Go left to 3.', duration: 9000 },
    { caption: '6 is larger than 3, so go right. The next node is 6: **found**, after 3 comparisons. We never looked at 10, 14 or 1.', duration: 9500 },
    { caption: 'Search for 9. 9 > 8, go right to 10. 9 < 10, go left, but there is nothing there. Reaching an empty spot means **9 is not in the tree**.', duration: 10000 },
    {
      caption: 'Insert 7: search for it as if it were there. 7 < 8 left, 7 > 3 right, 7 > 6 right: an empty spot. That empty spot is exactly where 7 belongs, so it becomes the **right child of 6**.',
      duration: 12500,
      checkpoint: {
        prompt: 'To insert 7, we search for it: 7 < 8, 7 > 3, 7 > 6. Where does 7 go?',
        options: ['Right child of 6', 'Left child of 10', 'Right child of 3, replacing 6'],
        answer: 0,
        explanation: 'Insert follows the search path until it falls off the tree. The search ends at 6\'s empty right side, so 7 hangs there and the rule still holds.',
      },
    },
    { caption: 'Search and insert walk **one path** from the root, one level per comparison, so they cost **O(h)** for tree height h. A bushy tree has h ≈ log n. A tree shaped like a chain has h = n, no better than a list.', duration: 12000 },
    { caption: 'Interview answer: a BST keeps smaller values in the left subtree and larger in the right, at every node. Search compares and goes left or right; insert searches and hangs the value at the empty spot. Both are O(h): O(log n) if balanced, O(n) in the worst case.', duration: 12000 },
  ],
  Scene,
});
