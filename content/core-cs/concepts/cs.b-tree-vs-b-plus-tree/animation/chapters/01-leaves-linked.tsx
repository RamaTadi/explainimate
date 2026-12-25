'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Swimlane, Travel, Tree, defineChapter, layoutTree, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   B-tree lane info · B+ tree lane accent
 *   the search path / scan accent highlight · travelling search warning
 *   "found" success · extra climbing danger
 */

const B: TreeNode = {
  id: 'r',
  keys: [20, 40],
  children: [
    { id: 'a', keys: [5, 10] },
    { id: 'b', keys: [25, 30] },
    { id: 'c', keys: [45, 50] },
  ],
};
const BP: TreeNode = {
  id: 'R',
  keys: [20, 40],
  children: [
    { id: 'A', keys: [5, 10] },
    { id: 'B', keys: [20, 25, 30] },
    { id: 'C', keys: [40, 45, 50] },
  ],
};
const TB = { x: 255, y: 300, levelGap: 150, nodeGap: 26, keyW: 44, nodeR: 30 };
const TP = { x: 745, y: 300, levelGap: 150, nodeGap: 26, keyW: 44, nodeR: 30 };
const LB = layoutTree(B, TB);
const LP = layoutTree(BP, TP);
const at = (laid: typeof LB, id: string): [number, number] => {
  const l = laid.find((n) => n.node.id === id)!;
  return [l.x, l.y];
};
const edgeOf = (laid: typeof LP, id: string) => laid.find((n) => n.node.id === id)!;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trees = s <= 3;

  const hb = c.pick<string[]>({ 0: [], 1: ['r'], 2: ['a', 'r', 'b'], 3: [] });
  const hp = c.pick<string[]>({ 0: [], 1: ['R', 'C'], 2: [], 3: ['R', 'A', 'B'], 4: [] });
  const eb = c.pick<[string, string][]>({ 0: [], 2: [['r', 'a'], ['r', 'b']], 3: [] });
  const ep = c.pick<[string, string][]>({ 0: [], 1: [['R', 'C']], 2: [], 3: [['R', 'A']], 4: [] });

  const A = edgeOf(LP, 'A');
  const Bn = edgeOf(LP, 'B');
  const C = edgeOf(LP, 'C');

  return (
    <>
      <SceneTitle sub="same keys, different place for the data">B-tree vs B+ tree</SceneTitle>

      <Swimlane x={20} y={150} w={470} h={470} title="B-tree" sub="keys + rows in every node" tone="info" active={s === 2} show={trees} />
      <Swimlane x={510} y={150} w={470} h={470} title="B+ tree" sub="rows only in linked leaves" tone="accent" active={s === 3} show={trees} />

      <Tree root={B} {...TB} highlight={hb} highlightEdges={eb} show={trees} />
      <Tree root={BP} {...TP} highlight={hp} highlightEdges={ep} show={trees} />

      {/* leaf links in the B+ tree */}
      <Arrow from={[A.x + A.w / 2 + 2, A.y]} to={[Bn.x - Bn.w / 2 - 2, Bn.y]} tone={s === 3 ? 'accent' : 'muted'} width={s === 3 ? 'bold' : 'base'} draw={false} show={trees} />
      <Arrow from={[Bn.x + Bn.w / 2 + 2, Bn.y]} to={[C.x - C.w / 2 - 2, C.y]} tone="muted" draw={false} show={trees} />
      <Label x={745} y={545} size="sm" tone="muted" wrap={420} show={s === 0} delay={0.8}>
        inner node: signposts only · leaves: every key, in order
      </Label>
      <Label x={255} y={545} size="sm" tone="muted" wrap={420} show={s === 0} delay={0.8}>
        20 and 40 live in the root, with their rows
      </Label>

      {/* step 1: point lookup for 40 */}
      <Label x={500} y={680} size="md" mono show={s === 1}>
        WHERE id = 40
      </Label>
      {s === 1 && <Travel key="p1" path={[[at(LB, 'r')[0], 230], at(LB, 'r')]} label="40" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      {s === 1 && <Travel key="p2" path={[[at(LP, 'R')[0], 230], at(LP, 'R'), at(LP, 'C')]} label="40" size="xs" tone="warning" absorb duration={1.8} delay={0.3} />}
      <Label x={255} y={545} size="sm" tone="success" show={s === 1} delay={1.4}>
        found in the root: stop
      </Label>
      <Label x={745} y={545} size="sm" tone="muted" show={s === 1} delay={2.2}>
        always root → leaf
      </Label>

      {/* step 2: range scan on the B-tree */}
      <Label x={500} y={680} size="md" mono show={s === 2 || s === 3}>
        WHERE id BETWEEN 10 AND 30
      </Label>
      {s === 2 && <Travel key="rb" path={[at(LB, 'a'), at(LB, 'r'), at(LB, 'b')]} label="scan" size="xs" tone="danger" duration={3} delay={0.4} />}
      <Label x={255} y={545} size="sm" tone="danger" wrap={420} show={s === 2} delay={2}>
        10 in a leaf, 20 up in the root, 25 and 30 down again
      </Label>

      {/* step 3: range scan on the B+ tree */}
      {s === 3 && <Travel key="rp" path={[[at(LP, 'R')[0], 230], at(LP, 'R'), at(LP, 'A'), at(LP, 'B')]} label="scan" size="xs" tone="warning" duration={3} delay={0.4} />}
      <Label x={745} y={545} size="sm" tone="success" wrap={420} show={s === 3} delay={2.6}>
        descend once, then walk the leaf links until a key passes 30
      </Label>

      {/* step 4: fan-out */}
      <Box x={260} y={300} w={400} h={120} label="B-tree inner page" sub="keys + row data: few keys fit" labelSize="sm" tone="info" fill="soft" show={s === 4} delay={0.3} />
      <Box x={740} y={300} w={400} h={120} label="B+ tree inner page" sub="keys only: many more fit" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={0.8} glow />
      <Label x={500} y={470} size="sm" wrap={820} show={s === 4} delay={1.6}>
        more keys per page → more children per node (higher fan-out) → fewer levels
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 4} delay={2.4}>
        each level is roughly one disk read
      </Label>

      {/* step 5: binary tree vs B+ tree */}
      <Label x={500} y={220} size="sm" tone="muted" show={s === 5}>
        levels to reach 1,000,000 keys (≈ disk reads per lookup)
      </Label>
      <Meter x={220} y={320} w={560} h={26} value={1} tone="danger" label="binary search tree" valueLabel="≈ 20" show={s === 5} delay={0.4} duration={1.6} />
      <Meter x={220} y={420} w={560} h={26} value={0.15} tone="success" label="B+ tree, ~300 keys/node" valueLabel="3" show={s === 5} delay={1.2} duration={1.2} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 5} delay={2.2}>
        two children per node vs hundreds; 300 keys per node is illustrative
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        B-tree: data in every node. B+ tree: data only in linked leaves, inner nodes are signposts. Higher fan-out, a shallower tree and fast range scans: that is why databases use B+ trees.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Data in the leaves, leaves linked',
  steps: [
    { caption: 'Two trees with the same keys. In the **B-tree**, every node stores keys **with their rows**. In the **B+ tree**, inner nodes are only **signposts**; every key and row sits in a **leaf**, and the leaves are **linked** in order.', duration: 13000 },
    { caption: 'Look up `id = 40`. The B-tree finds 40 in the root and **stops early**. The B+ tree always goes **root to leaf**, because the root only holds a copy of 40 as a signpost.', duration: 11500 },
    { caption: 'Now a **range**, 10 to 30, on the B-tree. 10 is in a leaf, 20 is up in the root, 25 and 30 are in another leaf: the scan keeps **climbing up and down** the tree.', duration: 11500 },
    {
      caption: 'The B+ tree descends **once** to the leaf holding 10, then just follows the **leaf links** to the right, reading 20, 25, 30, and stops at the first key past 30.',
      duration: 11500,
      checkpoint: {
        prompt: 'After finding 10 in the B+ tree\'s first leaf, how does it reach 20, 25 and 30?',
        options: ['Climb back to the root and search again', 'Follow the link to the next leaf', 'Scan every leaf from the start'],
        answer: 1,
        explanation: 'Leaves are linked in key order, so a range scan walks sideways along them without going back up.',
      },
    },
    { caption: 'There is a second win. Inner nodes hold **no row data**, so far more keys fit in one disk **page**. More children per node, called higher **fan-out**, means fewer levels, and each level is roughly one disk read.', duration: 13000 },
    { caption: '**Why not a binary tree?** Two children per node means about **20 levels** for a million keys, so about 20 disk reads. A B+ tree with a few hundred keys per node needs **3**.', duration: 11000 },
    { caption: 'The interview answer: a B-tree stores data in every node; a B+ tree stores it only in linked leaves. That gives higher fan-out, a shallower tree, equal-length lookups and fast range scans, which is why databases use B+ trees.', duration: 12000 },
  ],
  Scene,
});
