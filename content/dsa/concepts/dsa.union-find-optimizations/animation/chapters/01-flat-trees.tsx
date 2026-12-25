'use client';
import { Box, CodeBlock, Counter, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes and parent arrows ink/muted · the find walk and its path accent
 *   arrows re-pointed by path compression success · ranks info
 *   the slow chain (the problem) danger
 */

const FIND = `def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])
    return parent[x]`;

const UNION = `def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb: return
    if rank[ra] < rank[rb]: ra, rb = rb, ra
    parent[rb] = ra
    if rank[ra] == rank[rb]: rank[ra] += 1`;

type Pos = Record<string, Point>;
// phase A: the chain built by careless unions, then flattened by one find(1)
const CHAIN: Pos = { '1': [140, 470], '2': [260, 400], '3': [380, 330], '4': [500, 260], '5': [620, 190] };
const FLAT: Pos = { '5': [380, 200], '1': [170, 380], '2': [310, 380], '3': [450, 380], '4': [590, 380] };
// phase B: the same four unions replayed with union by rank
const RANK4: Pos = { '1': [380, 190], '2': [170, 370], '3': [560, 190], '4': [690, 190], '5': [820, 190] };
const RANK5: Pos = { ...RANK4, '3': [310, 370] };
const RANK6: Pos = { ...RANK5, '4': [450, 370], '5': [590, 370] };

const WALK = 2.6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const phaseA = s <= 3;

  const pos = c.pick<Pos>({ 0: CHAIN, 2: FLAT, 4: RANK4, 5: RANK5, 6: RANK6 });
  const parent = c.pick<Record<string, string>>({
    0: { '1': '2', '2': '3', '3': '4', '4': '5' },
    2: { '1': '5', '2': '5', '3': '5', '4': '5' },
    4: { '2': '1' },
    5: { '2': '1', '3': '1' },
    6: { '2': '1', '3': '1', '4': '1', '5': '1' },
  });
  const root = phaseA ? '5' : '1';
  const nodeTone = (id: string): Tone | undefined => {
    if (s === 1 && id !== '5') return 'accent';
    if (s === 3 && id === '1') return 'accent';
    if (id === root && (s === 1 || s === 3 || s >= 5)) return 'success';
    return undefined;
  };
  const nodes: GraphNode[] = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y, tone: nodeTone(id) }));
  const edgeTone = (from: string): Tone => {
    if (s === 0) return 'danger';
    if (s === 1) return 'accent';
    if (s === 2 && from !== '4') return 'success';
    if (s === 3 && from === '1') return 'accent';
    return 'muted';
  };
  const edges: GraphEdge[] = Object.entries(parent).map(([from, to]) => ({ from, to, directed: true, tone: edgeTone(from) }));

  const hops = c.pick<number>({ 0: 4, 3: 1 });
  const walkPath: Point[] = (s === 1 ? ['1', '2', '3', '4', '5'] : ['1', '5']).map((id) => [pos[id]![0] - 44, pos[id]![1]]);
  const rankOf: Record<string, number> = s >= 4 ? { '1': 1, '2': 0, '3': 0, '4': 0, '5': 0 } : {};

  return (
    <>
      <SceneTitle sub="two small rules keep union-find trees flat">Path compression and union by rank</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={30} />
      <Label x={pos[root]![0]} y={pos[root]![1] - 52} size="xs" tone="success">root (its own parent)</Label>

      {(s === 1 || s === 3) && <Travel key={`walk-${s}`} path={walkPath} duration={s === 1 ? WALK : 0.9} delay={0.4} w={22} h={22} tone="accent" glow />}

      {/* rank badges */}
      {Object.entries(rankOf).map(([id, r]) => {
        const p = pos[id]!;
        const attached = id !== '1' && parent[id];
        return (
          <Label key={`rank-${id}`} x={p[0] + (id === '1' ? 92 : 0)} y={p[1] + (id === '1' ? 0 : 52)} size="xs" mono tone={attached ? 'faint' : 'info'}>
            {`rank ${r}`}
          </Label>
        );
      })}

      {/* phase A: the cost of one find */}
      {phaseA && (
        <>
          <Counter x={840} y={300} value={hops} size="xl" tone={s >= 3 ? 'success' : 'danger'} label="hops for find(1)" />
          <Label x={840} y={480} size="sm" tone="muted" wrap={260} show={s === 0}>careless unions built a chain</Label>
          <Label x={840} y={480} size="sm" tone="success" wrap={260} show={s >= 2} delay={0.6}>every node it passed now points at the root</Label>
          <CodeBlock x={40} y={575} w={620} lineH={34} code={FIND} highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 3: [4] })} focus={s >= 1} />
        </>
      )}

      {/* phase B: replay the same unions with ranks */}
      {s >= 4 && s <= 6 && (
        <>
          <Label x={870} y={370} size="sm" tone="muted" wrap={220}>{c.pick<string>({ 4: 'union(1, 2): equal ranks, rank of 1 goes up', 5: 'union(2, 3): rank 0 goes under rank 1', 6: 'union(3, 4), union(4, 5): same rule' })}</Label>
          <Label x={870} y={470} size="sm" mono tone="success" show={s === 6} delay={0.8}>height 1, not 4</Label>
          <CodeBlock x={30} y={500} w={720} lineH={34} code={UNION} highlight={c.pick<number[]>({ 4: [5, 6], 5: [4, 5], 6: [5] })} focus />
        </>
      )}

      {s >= 7 && (
        <>
          <Box x={500} y={530} w={860} h={92} label="height grows only when two equal ranks merge" sub="so a tree of height h holds at least 2^h nodes: height ≤ log₂ n" labelSize="sm" tone="info" fill="soft" />
          <Box x={500} y={660} w={860} h={92} label="both together: O(α(n)) amortized, effectively O(1)" sub="α, the inverse Ackermann function, stays ≤ 4 for any real input" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Keeping the trees flat',
  steps: [
    { caption: 'Union-find stores each group as a tree of **parent arrows**; the **root** points to itself and names the group. Careless unions, `union(1, 2)` then `(2, 3)`, `(3, 4)`, `(4, 5)`, each hung one root under the next and built a **chain**.', duration: 11000 },
    { caption: '`find(1)` must follow every arrow up to the root: **4 hops**. On a chain of n items a single find costs O(n).', duration: 8000 },
    { caption: '**Path compression**: as `find` returns from the root, line 3 sets each node it passed to point **straight at the root**. One walk flattens the whole path.', duration: 10000 },
    {
      caption: 'The next `find(1)` takes **one hop**. Every node on the old path now sits right under the root, so the cost of the first long walk is paid back on later calls.',
      duration: 9000,
      checkpoint: { prompt: 'After that one compressed find, how many hops does the next find(1) take?', options: ['4', '2', '1'], answer: 2, explanation: 'Node 1 now points directly at the root 5, so one hop.' },
    },
    { caption: '**Union by rank** stops chains from forming at all. Each root keeps a **rank**, an upper bound on its tree height. Replay the same unions: `union(1, 2)` meets two rank-0 roots, hangs 2 under 1 and raises 1 to rank 1.', duration: 11500 },
    {
      caption: '`union(2, 3)`: the roots are 1 (rank 1) and 3 (rank 0). The smaller rank goes **under** the larger, so the tall tree does not get taller.',
      duration: 9000,
      checkpoint: { prompt: 'union(2, 3): root 1 has rank 1, root 3 has rank 0. Which one becomes the parent?', options: ['1', '3', 'whichever was named first'], answer: 0, explanation: 'Lower rank goes under higher rank, so 3 hangs under 1 and the height stays 1.' },
    },
    { caption: 'The last two unions follow the same rule. The same four unions now give **height 1** instead of a chain of height 4.', duration: 8000 },
    { caption: 'Rank rises only when two **equal** ranks merge, so doubling the height needs doubling the nodes: a tree of height h has at least 2^h nodes, and height stays at most **log₂ n**.', duration: 10500 },
    { caption: 'With both rules, any long run of operations costs **O(α(n)) amortized** each, meaning averaged over the run. α grows so slowly it is at most 4 for any input you could store. Interview line: compression flattens find paths, rank keeps trees short, together nearly constant.', duration: 14000 },
  ],
  Scene,
});
