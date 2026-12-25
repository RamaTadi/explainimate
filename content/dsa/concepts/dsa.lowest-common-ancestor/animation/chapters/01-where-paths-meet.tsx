'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the two target nodes p and q info · the call being explained accent
 *   values returned upward muted (found ones info) · the answer (the LCA) success
 */

const CX = 745;
const TOP = 190;
const TW = 460;
const GAP = 100;
const R = 26;

function pos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [CX - TW / 2 + span * (k + 0.5), TOP + d * GAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);

// array-style index -> value; the same shape is used for both trees
const TREE: Record<number, number> = { 0: 3, 1: 5, 2: 1, 3: 6, 4: 2, 5: 0, 6: 8, 9: 7, 10: 4 };
const BST: Record<number, number> = { 0: 6, 1: 2, 2: 8, 3: 0, 4: 4, 5: 7, 6: 9, 9: 3, 10: 5 };
const IDX = Object.keys(TREE).map(Number);
const idxOf = (v: number) => IDX.find((i) => TREE[i] === v)!;

const CODE = 'def lca(root, p, q):\n    if root is None:\n        return None\n    if root is p or root is q:\n        return root\n    left = lca(root.left, p, q)\n    right = lca(root.right, p, q)\n    if left and right:\n        return root\n    return left or right';

// value -> what that call returns, revealed step by step
const RET: Record<number, Record<number, string>> = {
  2: { 6: '6' },
  3: { 6: '6', 7: 'None', 4: '4' },
  4: { 6: '6', 7: 'None', 4: '4', 2: '4' },
  5: { 6: '6', 7: 'None', 4: '4', 2: '4', 5: '5' },
  6: { 6: '6', 7: 'None', 4: '4', 2: '4', 5: '5', 0: 'None', 8: 'None', 1: 'None', 3: '5' },
};
const CUR: Record<number, number[]> = { 2: [6], 3: [7, 4], 4: [2], 5: [5], 6: [1, 3] };
const LINES: Record<number, number[]> = { 1: [], 2: [4, 5], 3: [2, 3, 4, 5], 4: [10], 5: [8, 9], 6: [10], 7: [4, 5] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const bst = s === 8;
  const ret = c.pick({ 0: {}, ...RET, 7: RET[6]! } as Record<number, Record<number, string>>);
  const cur = CUR[s] ?? [];
  const pathUp = s === 1 ? [6, 5, 3, 4, 2] : [];

  const tone = (v: number): Tone | undefined => {
    if (s >= 5 && s <= 7 && v === 5) return 'success';
    if (cur.includes(v)) return 'accent';
    if (v === 6 || v === 4) return 'info';
    if (pathUp.includes(v)) return 'accent';
    return undefined;
  };
  const edgeOn = (i: number) => s === 1 && pathUp.includes(TREE[i]!) && pathUp.includes(TREE[parent(i)]!);
  const bstPath = [6, 2, 4];
  const bTone = (v: number): Tone | undefined => (v === 4 ? 'success' : v === 3 || v === 5 ? 'info' : bstPath.includes(v) ? 'accent' : undefined);

  return (
    <>
      <SceneTitle sub="the deepest node that has both p and q below it">Lowest common ancestor</SceneTitle>

      {!card && !bst && (
        <>
          <CodeBlock x={18} y={150} w={468} lineH={36} size="xs" code={CODE} highlight={LINES[s] ?? []} show={s >= 2} />
          <Label x={230} y={300} size="sm" tone="info" wrap={400} show={s <= 1}>
            p = 6, q = 4
          </Label>
          <Label x={230} y={380} size="sm" tone="muted" wrap={400} show={s <= 1} delay={0.5}>
            a node counts as its own descendant
          </Label>

          {IDX.map((i) =>
            i === 0 ? null : <Arrow key={`e${i}`} from={pos(parent(i))} to={pos(i)} head="none" trim={R} draw={false} tone={edgeOn(i) ? 'accent' : 'faint'} width={edgeOn(i) ? 'bold' : 'base'} />,
          )}
          {IDX.map((i) => {
            const v = TREE[i]!;
            const t = tone(v);
            return <Box key={`n${v}`} x={pos(i)[0]} y={pos(i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={t ?? 'ink'} fill={t ? 'soft' : 'surface'} glow={t === 'success'} glowTone="success" />;
          })}
          <Label x={pos(idxOf(6))[0] - 34} y={pos(idxOf(6))[1] - 30} anchor="end" size="sm" mono tone="info">p</Label>
          <Label x={pos(idxOf(4))[0] + 34} y={pos(idxOf(4))[1] - 30} anchor="start" size="sm" mono tone="info">q</Label>

          {Object.entries(ret).map(([vs, r]) => {
            const v = Number(vs);
            const i = idxOf(v);
            const leaf = !IDX.includes(2 * i + 1) && !IDX.includes(2 * i + 2);
            const left = i > 0 && i % 2 === 1; // a left child: label on its left, away from the parent edge
            const [x, y] = pos(i);
            return (
              <Label key={`r${v}`} x={leaf ? x + (left ? 14 : -14) : x + (left ? -34 : 34)} y={leaf ? y + 46 : y - 30} anchor={left ? 'end' : 'start'} size="xs" mono tone={r === 'None' ? 'muted' : r === '5' ? 'success' : 'info'} delay={cur.includes(v) ? 0.6 : 0}>
                {`↑ ${r}`}
              </Label>
            );
          })}

          <Label x={CX} y={650} size="sm" tone="success" wrap={520} show={s === 1} delay={1}>
            the two paths up first meet at 5
          </Label>
          <Label x={CX} y={650} size="sm" tone="success" wrap={520} show={s === 6} delay={1}>
            3 gets 5 and None, so it passes 5 up: LCA = 5
          </Label>
          <Label x={CX} y={650} size="sm" tone="muted" wrap={520} show={s === 7}>
            O(n) time: each node once · O(h) stack, h = height
          </Label>
        </>
      )}

      {bst && (
        <>
          {IDX.map((i) =>
            i === 0 ? null : <Arrow key={`be${i}`} from={pos(parent(i))} to={pos(i)} head="none" trim={R} draw={false} tone={bstPath.includes(BST[i]!) && bstPath.includes(BST[parent(i)]!) ? 'accent' : 'faint'} />,
          )}
          {IDX.map((i) => {
            const v = BST[i]!;
            const t = bTone(v);
            return <Box key={`b${v}`} x={pos(i)[0]} y={pos(i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={t ?? 'ink'} fill={t ? 'soft' : 'surface'} glow={v === 4} glowTone="success" delay={bstPath.includes(v) ? bstPath.indexOf(v) * 0.5 : 0} />;
          })}
          <Label x={40} anchor="start" y={230} size="sm" tone="info" wrap={400}>BST, p = 3, q = 5</Label>
          <Label x={40} anchor="start" y={310} size="sm" mono tone="accent" wrap={400} delay={0.4}>6: both smaller → left</Label>
          <Label x={40} anchor="start" y={370} size="sm" mono tone="accent" wrap={400} delay={0.9}>2: both bigger → right</Label>
          <Label x={40} anchor="start" y={430} size="sm" mono tone="success" wrap={400} delay={1.4}>4: 3 &lt; 4 &lt; 5 → split, LCA</Label>
          <Label x={40} anchor="start" y={520} size="sm" tone="muted" wrap={400} delay={1.8}>one path down: O(h)</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>LCA = where the paths up from p and q meet</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={860}>each call returns p or q if found below it, else None</Label>
          <Label x={500} y={380} size="sm" tone="success" wrap={860}>found on both sides: this node is the LCA</Label>
          <Label x={500} y={440} size="sm" tone="accent" wrap={860}>found on one side: pass it up</Label>
          <Label x={500} y={510} size="sm" tone="muted" wrap={860}>binary tree O(n) · BST: follow the split point, O(h)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Where the paths meet',
  steps: [
    { caption: 'The **lowest common ancestor** (LCA) of two nodes p and q is the deepest node that has both of them in its subtree. A node counts as its own descendant. Here p = 6 and q = 4.', duration: 10500 },
    { caption: 'Picture walking up from each: 6 → 5 → 3, and 4 → 2 → 5 → 3. The two paths first meet at **5**: that is the LCA. But nodes have no parent links, so we find it from the top with recursion.', duration: 11500 },
    { caption: 'Each call answers one question: "did I find p or q in my subtree?" It returns the node it found, or None. The call at 6 sees that 6 **is** p, so it returns 6 right away.', duration: 11000 },
    { caption: 'In 2\'s subtree: 7 has no children, so both its calls return None and 7 returns None. 4 **is** q, so it returns 4.', duration: 9000 },
    {
      caption: 'Node 2 got None from the left and 4 from the right. Only one side found something, so it **passes that up**: `return left or right` gives 4.',
      checkpoint: {
        prompt: 'Node 2 got None from its left call and 4 from its right call. What does node 2 return?',
        options: ['4', 'None', '2 itself'],
        answer: 0,
        explanation: 'Only one side found a target, so the LCA is not here; node 2 passes the found node, 4, up to its parent.',
      },
      duration: 9500,
    },
    { caption: 'Node 5 gets 6 from the left and 4 from the right. **Both sides** found one, so p and q are in different subtrees of 5: this is where the paths meet. 5 returns **itself**.', duration: 11000 },
    { caption: 'The right subtree (1, 0, 8) finds nothing and returns None. The root gets 5 and None, so it passes 5 up. The answer is **5**.', duration: 9500 },
    { caption: 'If q were inside p\'s subtree, the call at p would return p at once, which is correct because p is its own descendant. Every node is visited at most once: **O(n)** time, plus **O(h)** stack space for a tree of height h.', duration: 12000 },
    { caption: 'In a **BST** (left smaller, right larger) you do not need to search both sides. If p and q are both smaller, go left; both bigger, go right. The first node between them is the **split point**, the LCA: here 4 for p = 3, q = 5. One path: O(h).', duration: 13000 },
    { caption: 'Interview answer: recurse; each call returns p or q if found in its subtree, else None. A node that gets non-None from both sides is the LCA; otherwise pass up the non-None side. O(n) time, O(h) space. In a BST, walk down to the first node between p and q: O(h).', duration: 13000 },
  ],
  Scene,
});
