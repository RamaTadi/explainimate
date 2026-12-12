'use client';
import { Cells, CodeBlock, Graph, Label, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   element plain · root (names its group) info · the find walk accent
 *   parent entry just changed warning · connected yes success · would-be cycle danger
 */

type Pos = Record<string, [number, number]>;
const Y0 = 250;
const Y1 = 370;
const Y2 = 480;
const START: Pos = { '0': [90, Y0], '1': [180, Y0], '2': [270, Y0], '3': [360, Y0], '4': [450, Y0], '5': [540, Y0] };

interface Frame {
  parent: number[];
  pos: Pos;
  groups: number;
  line: number[];
  walk?: string[]; // nodes on a find walk, bottom to root
  changed?: number;
  msg?: { text: string; tone: Tone };
}
const P1 = [0, 0, 2, 3, 4, 5];
const P2 = [0, 0, 2, 2, 4, 5];
const P3 = [0, 0, 0, 2, 4, 5];
const P6 = [0, 0, 0, 2, 4, 4];
const POS1: Pos = { ...START, '0': [110, Y0], '1': [110, Y1] };
const POS2: Pos = { ...POS1, '2': [300, Y0], '3': [300, Y1] };
const POS3: Pos = { '0': [200, Y0], '1': [130, Y1], '2': [270, Y1], '3': [270, Y2], '4': [450, Y0], '5': [540, Y0] };
const POS6: Pos = { ...POS3, '4': [490, Y0], '5': [490, Y1] };

const F: Record<number, Frame> = {
  0: { parent: [0, 1, 2, 3, 4, 5], pos: START, groups: 6, line: [1] },
  1: { parent: [0, 1, 2, 3, 4, 5], pos: START, groups: 6, line: [3, 4, 5, 6] },
  2: { parent: P1, pos: POS1, groups: 5, line: [8, 9, 12], changed: 1, msg: { text: 'union(0, 1): parent[1] = 0', tone: 'warning' } },
  3: { parent: P2, pos: POS2, groups: 4, line: [8, 9, 12], changed: 3, msg: { text: 'union(2, 3): parent[3] = 2', tone: 'warning' } },
  4: { parent: P3, pos: POS3, groups: 3, line: [8, 9, 12], changed: 2, msg: { text: 'union(1, 3): roots 0 and 2, so parent[2] = 0', tone: 'warning' } },
  5: { parent: P3, pos: POS3, groups: 3, line: [3, 4, 5, 6], walk: ['3', '2', '0'], msg: { text: 'find(3): 3 → 2 → 0', tone: 'accent' } },
  6: { parent: P3, pos: POS3, groups: 3, line: [3, 4, 5, 6], walk: ['1', '0'], msg: { text: 'find(1) = 0 = find(3): connected', tone: 'success' } },
  7: { parent: P6, pos: POS6, groups: 2, line: [8, 9, 12], changed: 5, msg: { text: 'union(4, 5): parent[5] = 4', tone: 'warning' } },
  8: { parent: P6, pos: POS6, groups: 2, line: [8, 9, 10, 11], msg: { text: 'union(1, 2): same root 0, so an edge 1 – 2 would close a cycle', tone: 'danger' } },
  9: { parent: P6, pos: POS6, groups: 2, line: [] },
};

const CODE = 'parent = list(range(6))\n\ndef find(x):\n    while parent[x] != x:\n        x = parent[x]\n    return x\n\ndef union(a, b):\n    ra, rb = find(a), find(b)\n    if ra == rb:\n        return False\n    parent[rb] = ra\n    return True';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const isRoot = (i: number) => f.parent[i] === i;
  const nodes: GraphNode[] = Object.entries(f.pos).map(([id, [x, y]]) => {
    const i = Number(id);
    let tone: Tone | undefined = isRoot(i) ? 'info' : undefined;
    if (f.walk?.includes(id)) tone = s === 6 ? 'success' : 'accent';
    if (f.changed === i) tone = 'warning';
    if (s === 8 && (id === '1' || id === '2')) tone = 'danger';
    return { id, x: x - 20, y, tone };
  });
  const edges: GraphEdge[] = f.parent
    .map((p, i) => ({ i, p }))
    .filter(({ i, p }) => i !== p)
    .map(({ i, p }) => {
      const onWalk = f.walk && f.walk.includes(String(i)) && f.walk.includes(String(p));
      return { from: String(i), to: String(p), directed: true, tone: onWalk ? (s === 6 ? 'success' : 'accent') : f.changed === i ? 'warning' : 'muted' };
    });
  const cellTones: Record<number, Tone> = {};
  if (f.changed !== undefined) cellTones[f.changed] = 'warning';
  f.parent.forEach((p, i) => {
    if (p === i && cellTones[i] === undefined) cellTones[i] = 'info';
  });

  return (
    <>
      <SceneTitle sub="each element points to a parent; the root names the group">Union-find (disjoint set)</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={30} directed />
      <Label x={295} y={Y0 - 62} size="sm" tone="info" show={s <= 1}>every element starts as its own root</Label>

      <CodeBlock x={578} y={140} w={410} lineH={30} size="xs" code={CODE} highlight={f.line} focus={f.line.length > 0} />

      <Cells values={f.parent} x={60} y={610} cell={64} gap={8} label="parent[i]" highlight={cellTones} />
      <Label x={790} y={610} size="md" weight={650} tone="info" delay={0.6}>{`groups: ${f.groups}`}</Label>

      <Label x={785} y={690} size="sm" tone={f.msg?.tone ?? 'ink'} wrap={400} show={!!f.msg} delay={0.5}>{f.msg?.text ?? ''}</Label>
      <Label x={785} y={690} size="sm" tone="muted" wrap={400} show={s === 9}>
        cost = tree height; a long chain is O(n), fixed next with path compression
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Groups as parent-pointer trees',
  steps: [
    { caption: '**Union-find** tracks which elements are in the same group as connections arrive. It keeps one array, `parent`. At the start every element is its own parent: six separate groups.', duration: 9500 },
    { caption: 'An element that is its own parent is a **root**, and the root names its group. `find(x)` follows parent pointers up until it reaches a root.', duration: 8500 },
    { caption: '`union(0, 1)`: the roots are 0 and 1, so point one root at the other: `parent[1] = 0`. Five groups.', duration: 8000 },
    { caption: '`union(2, 3)` does the same: `parent[3] = 2`. Four groups: {0, 1}, {2, 3}, {4}, {5}.', duration: 7500 },
    {
      caption: '`union(1, 3)`: find(1) is 0 and find(3) is 2. Link the **roots**: `parent[2] = 0`. In one write, the whole group {2, 3} joins {0, 1}.',
      duration: 10500,
      checkpoint: {
        prompt: 'union(1, 3): find(1) returns 0 and find(3) returns 2. Which entry of parent changes?',
        options: ['parent[3] = 1', 'parent[2] = 0', 'parent[1] = 3'],
        answer: 1,
        explanation: 'Union links root to root. Setting parent[3] = 1 would cut 3 away from 2 instead of merging the groups.',
      },
    },
    { caption: '`find(3)` walks up: 3 → 2 → 0. It stops at 0, which is its own parent. So 3 belongs to the group named 0.', duration: 8000 },
    { caption: 'Are 1 and 3 connected? `find(1)` is 0 and `find(3)` is 0: the **same root**, so yes. Comparing 3\'s direct parent (2) with 1 would wrongly say no.', duration: 9500 },
    { caption: '`union(4, 5)`: `parent[5] = 4`. Two groups left. Each successful union lowers the count by one.', duration: 7000 },
    { caption: '`union(1, 2)`: both roots are 0, so they are already connected and nothing changes. In a graph, the edge 1 – 2 would **close a cycle**: this is how union-find spots redundant edges.', duration: 10500 },
    { caption: 'Interview answer: store a parent per element; find walks to the root, union links one root under the other, and a, b are connected when find(a) == find(b). The cost is the tree height, which path compression and union by rank keep tiny.', duration: 12000 },
  ],
  Scene,
});
