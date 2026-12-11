'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   points ink · the merge happening now accent · older merges muted
 *   clusters after a cut: ABC info, DE success, FG warning · the cut line accent
 * Merge heights computed in Python (average linkage on these 7 points).
 */

const P: Record<string, readonly [number, number]> = {
  A: [1.0, 6.0], B: [1.8, 6.8], C: [1.6, 5.2], D: [5.0, 6.2], E: [5.8, 6.6], F: [4.2, 1.8], G: [5.2, 2.4],
};
const LEAF_X: Record<string, number> = { A: 600, C: 655, B: 710, D: 765, E: 820, F: 875, G: 930 };

interface Merge { id: string; a: string; b: string; h: number; step: number }
const MERGES: readonly Merge[] = [
  { id: 'DE', a: 'D', b: 'E', h: 0.89, step: 1 },
  { id: 'AC', a: 'A', b: 'C', h: 1.0, step: 2 },
  { id: 'FG', a: 'F', b: 'G', h: 1.17, step: 2 },
  { id: 'ABC', a: 'B', b: 'AC', h: 1.37, step: 3 },
  { id: 'ABCDE', a: 'DE', b: 'ABC', h: 4.01, step: 4 },
  { id: 'ALL', a: 'FG', b: 'ABCDE', h: 4.83, step: 5 },
];
const BY = Object.fromEntries(MERGES.map((m) => [m.id, m]));
const nodeX = (id: string): number => (id in LEAF_X ? LEAF_X[id]! : (nodeX(BY[id]!.a) + nodeX(BY[id]!.b)) / 2);
const nodeH = (id: string): number => (id in LEAF_X ? 0 : BY[id]!.h);
const members = (id: string): string[] => (id in LEAF_X ? [id] : [...members(BY[id]!.a), ...members(BY[id]!.b)]);

const BASE = 660;
const hy = (h: number) => BASE - h * 88;
const sx = (x: number) => 70 + x * 66;
const sy = (y: number) => 690 - y * 62;

// top-level groups shown as boxes in the scatter, per step
const GROUPS: Record<number, readonly string[]> = { 0: [], 1: ['DE'], 2: ['DE', 'AC', 'FG'], 3: ['DE', 'ABC', 'FG'], 4: ['ABCDE', 'FG'], 5: ['ALL'], 6: ['ABC', 'DE', 'FG'], 7: ['ABCDE', 'FG'] };
const CUT: Record<number, number> = { 0: 0, 6: 2.5, 7: 4.4 };
const CLUSTER_TONE: Record<string, Tone> = { ABC: 'info', DE: 'success', FG: 'warning', ABCDE: 'info' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const cut = c.pick(CUT);
  const groups = c.pick(GROUPS);
  // which cluster (after a cut) each leaf/merge belongs to
  const toneOf = (id: string): Tone | null => {
    if (!cut) return null;
    for (const g of groups) if (members(g).every((m) => members(id).includes(m)) || members(g).includes(id) || members(id).every((m) => members(g).includes(m))) if (nodeH(id) <= nodeH(g)) return CLUSTER_TONE[g] ?? null;
    return null;
  };

  return (
    <>
      <SceneTitle sub="merge the two closest groups, again and again">Hierarchical clustering</SceneTitle>

      <Place opacity={card ? 0.15 : 1}>
        {/* scatter: group outlines */}
        {groups.map((g) => {
          const ms = members(g);
          const xs = ms.map((m) => sx(P[m]![0]));
          const ys = ms.map((m) => sy(P[m]![1]));
          const x0 = Math.min(...xs) - 48, x1 = Math.max(...xs) + 34, y0 = Math.min(...ys) - 48, y1 = Math.max(...ys) + 34;
          const latest = !cut && BY[g]?.step === s;
          const tone: Tone = cut ? (CLUSTER_TONE[g] ?? 'muted') : latest ? 'accent' : 'muted';
          return <Box key={`g-${g}`} x={(x0 + x1) / 2} y={(y0 + y1) / 2} w={x1 - x0} h={y1 - y0} radius={26} fill="soft" tone={tone} dashed={!cut} delay={0.3} />;
        })}
        {Object.entries(P).map(([n, [x, y]]) => (
          <Box key={n} x={sx(x)} y={sy(y)} w={22} h={22} radius={11} fill="solid" tone="ink" />
        ))}
        {Object.entries(P).map(([n, [x, y]]) => (
          <Label key={`l${n}`} x={sx(x) - 22} y={sy(y) - 22} anchor="end" size="sm" mono tone="muted">{n}</Label>
        ))}

        {/* dendrogram */}
        <Label x={590} y={165} anchor="start" size="sm" tone="faint">merge height (distance)</Label>
        {Object.keys(LEAF_X).map((n) => (
          <Label key={`leaf${n}`} x={LEAF_X[n]!} y={BASE + 30} size="sm" mono tone={toneOf(n) ?? 'muted'}>{n}</Label>
        ))}
        {MERGES.map((m) => {
          const ax = nodeX(m.a), bx = nodeX(m.b), y = hy(m.h);
          const latest = m.step === s && !cut;
          const tone: Tone = cut ? (toneOf(m.id) ?? 'faint') : latest ? 'accent' : 'muted';
          const show = s >= m.step;
          return (
            <g key={`d${m.id}`}>
              <Arrow from={[ax, hy(nodeH(m.a))]} to={[ax, y]} head="none" tone={tone} show={show} delay={0.5} draw width="bold" />
              <Arrow from={[bx, hy(nodeH(m.b))]} to={[bx, y]} head="none" tone={tone} show={show} delay={0.5} draw width="bold" />
              <Arrow from={[ax, y]} to={[bx, y]} head="none" tone={tone} show={show} delay={0.9} draw width="bold" />
              <Label x={(ax + bx) / 2} y={y - 22} size="sm" mono tone="accent" show={latest} delay={1.1}>{m.h.toFixed(2)}</Label>
            </g>
          );
        })}

        {/* the cut */}
        <Arrow from={[575, hy(cut)]} to={[960, hy(cut)]} head="none" dashed tone="accent" show={!!cut} delay={0.2} draw />
        <Label x={765} y={725} size="sm" tone="accent" weight={650} show={!!cut} delay={0.6}>{`cut at ${cut}: ${groups.length} clusters`}</Label>
      </Place>

      <Label x={300} y={190} size="sm" tone="muted" show={s === 0}>7 points: 7 groups of one</Label>
      <Label x={300} y={190} size="sm" tone="muted" show={s === 3}>B joins group AC</Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={295} anchor="start" size="md" weight={650}>vs k-means</Label>
        <Label x={130} y={355} anchor="start" size="sm" wrap={740} tone="success">no k up front: cut the tree where you like</Label>
        <Label x={130} y={415} anchor="start" size="sm" wrap={740} tone="success">same answer every run: no random start</Label>
        <Label x={130} y={475} anchor="start" size="sm" wrap={740} tone="success">the tree shows how groups nest</Label>
        <Label x={130} y={540} anchor="start" size="sm" wrap={740} tone="warning">compares every pair of points: slow on big data</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Merge, then cut',
  steps: [
    { caption: 'Seven points, A to G. **Hierarchical clustering** starts with every point as its own group. On the right, a tree will record every merge.', duration: 7500 },
    { caption: 'Find the two closest groups and merge them. D and E are closest, 0.89 apart. The tree joins them at height **0.89**: the height is the merge distance.', duration: 9000 },
    { caption: 'Keep going. A and C merge at 1.00, then F and G at 1.17.', duration: 6500 },
    { caption: 'B is nearest to group AC. To measure distance to a **group**, average linkage uses the average distance to every point in it. B joins at 1.37.', duration: 9500 },
    {
      caption: 'The next merge, DE with ABC, happens at **4.01**: a big jump. Those two were clearly separate groups.',
      checkpoint: {
        prompt: 'The groups left are ABC, DE and FG. Which two merge next, and will the merge height be small or large?',
        options: ['ABC and DE, at a much larger height', 'FG and DE, at about the same height as before', 'Nothing merges: three groups is final'],
        answer: 0,
        explanation: 'ABC and DE are the closest of the three groups, but they are far apart compared with the points inside each group, so the join is high.',
      },
      duration: 9000,
    },
    { caption: 'Finally FG joins everything at 4.83. The finished tree is a **dendrogram**: it holds every possible clustering at once.', duration: 8000 },
    { caption: 'To get clusters, **cut** the tree with a horizontal line. Each branch it crosses is a cluster. Cut at 2.5: three clusters, ABC, DE and FG. Cut inside a long gap, where groups are well separated.', duration: 11000 },
    { caption: 'Cut higher, at 4.4, and you get two clusters. You never had to choose the number of clusters before running.', duration: 7500 },
    { caption: 'Compared with k-means: no k up front, the same answer every run, and a tree that shows how groups nest. The cost: it compares every pair of points, so it gets slow on large datasets.', duration: 10000 },
    { caption: 'Interview answer: start with every point alone, repeatedly merge the two closest groups by a linkage rule, and record merges in a dendrogram; cut it at a height to get clusters.', duration: 9000 },
  ],
  Scene,
});
