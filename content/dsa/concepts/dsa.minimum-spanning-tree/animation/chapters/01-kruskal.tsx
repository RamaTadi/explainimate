'use client';
import { Box, Counter, Graph, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   graph nodes and unused edges ink/muted · the edge being checked accent (travels from the list)
 *   edges taken into the tree success · edges skipped because they close a cycle danger
 *   edges never needed faint
 */

const POS: Record<string, Point> = { A: [130, 300], B: [430, 190], C: [250, 520], D: [540, 430], E: [430, 670] };
// sorted by weight; verdict computed by running Kruskal below
const EDGES: [string, string, number][] = [
  ['A', 'C', 1],
  ['B', 'C', 2],
  ['A', 'B', 3],
  ['B', 'D', 4],
  ['C', 'D', 5],
  ['D', 'E', 6],
  ['C', 'E', 7],
];
type Verdict = 'take' | 'cycle' | 'unused';
const VERDICT: Verdict[] = (() => {
  const parent: Record<string, string> = { A: 'A', B: 'B', C: 'C', D: 'D', E: 'E' };
  const find = (x: string): string => (parent[x] === x ? x : find(parent[x]!));
  let taken = 0;
  return EDGES.map(([u, v]) => {
    if (taken === 4) return 'unused';
    const ru = find(u);
    const rv = find(v);
    if (ru === rv) return 'cycle';
    parent[ru] = rv;
    taken++;
    return 'take';
  });
})();
const TOTAL = EDGES.reduce((acc, e, i) => acc + (VERDICT[i] === 'take' ? e[2] : 0), 0); // 13

const TX = 610;
const TY = 160;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const WORD: Record<Verdict, string> = { take: 'take', cycle: 'cycle: skip', unused: 'not needed' };
const TONE: Record<Verdict, Tone> = { take: 'success', cycle: 'danger', unused: 'faint' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // step 2 checks edge 0, step 3 edge 1, … step 7 checks edge 5 (and marks edge 6 unused)
  const checking = s >= 2 && s <= 7 ? s - 2 : -1;
  const decided = (i: number) => (s >= 7 ? true : i < s - 1);
  const nowDecided = (i: number) => decided(i) || i === checking;

  const edges: GraphEdge[] = EDGES.map(([u, v, w], i) => {
    let tone: Tone = 'muted';
    let dashed = false;
    if (nowDecided(i)) {
      tone = TONE[VERDICT[i]!];
      dashed = VERDICT[i] !== 'take';
    }
    if (s === 0 || s === 1) tone = 'muted';
    return { from: u, to: v, label: String(w), tone, dashed };
  });
  const inTree = new Set<string>();
  EDGES.forEach(([u, v], i) => {
    if (VERDICT[i] === 'take' && nowDecided(i)) {
      inTree.add(u);
      inTree.add(v);
    }
  });
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => ({ id, x, y, tone: inTree.has(id) ? 'success' : undefined }));

  const rows = EDGES.map(([u, v, w], i) => [`${u}–${v}`, w, nowDecided(i) && s >= 2 ? WORD[VERDICT[i]!] : '']);
  const hl: Record<number, Tone> = {};
  EDGES.forEach((_, i) => {
    if (s >= 2 && nowDecided(i)) hl[i] = TONE[VERDICT[i]!];
  });
  if (checking >= 0) hl[checking] = 'accent';
  if (s >= 7) hl[6] = 'faint';

  const taken = EDGES.filter((_, i) => VERDICT[i] === 'take' && nowDecided(i));
  const sum = taken.reduce((a, e) => a + e[2], 0);
  const cur = checking >= 0 ? EDGES[checking]! : null;
  const mid: Point | null = cur ? [(POS[cur[0]]![0] + POS[cur[1]]![0]) / 2, (POS[cur[0]]![1] + POS[cur[1]]![1]) / 2] : null;

  return (
    <>
      <SceneTitle sub="connect every node, no cycles, least total weight">Minimum spanning tree: Kruskal</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} />

      <Table x={TX} y={TY} colW={[110, 70, 180]} rowH={RH} columns={['edge', 'w', 'result']} rows={rows} highlightRows={hl} show={s >= 1} label="edges, cheapest first" />

      {cur && mid && <Travel key={`chip-${s}`} path={[[TX - 10, rowY(checking)], mid]} duration={1} delay={0.3} label={String(cur[2])} tone="accent" absorb />}

      <Counter x={720} y={600} value={sum} size="lg" tone="success" label="total weight" show={s >= 2} />
      <Label x={890} y={600} size="sm" mono tone={taken.length === 4 ? 'success' : 'muted'} show={s >= 2}>{`${taken.length} / 4 edges`}</Label>

      <Label x={790} y={300} size="sm" tone="muted" wrap={330} show={s === 0}>5 nodes, 7 weighted edges. A spanning tree keeps all 5 connected with exactly 4 edges.</Label>

      <Box x={790} y={700} w={380} h={60} label={`MST weight ${TOTAL}, O(E log E)`} labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Cheapest edges first',
  steps: [
    { caption: 'Each edge has a **weight**, its cost. A **spanning tree** keeps every node connected with no cycle, so it always uses n - 1 edges: here 4. The **minimum** spanning tree is the one with the smallest total weight.', duration: 11500 },
    { caption: "**Kruskal's algorithm** first sorts all edges by weight, cheapest first. Then it walks down the list once.", duration: 7500 },
    { caption: 'A–C, weight 1: A and C are in different groups, so taking it cannot close a cycle. **Take it.** Union-find now puts A and C in one group.', duration: 9500 },
    { caption: 'B–C, weight 2: B is on its own, so B and C are in different groups. **Take it.** A, B and C now form one group.', duration: 8500 },
    {
      caption: 'A–B, weight 3: `find(A) == find(B)`. They are already connected through C, so this edge would close the cycle A–C–B–A. **Skip it.**',
      duration: 10000,
      checkpoint: { prompt: 'Next is A–B, weight 3. Take it or skip it?', options: ['Take it: it is the cheapest left', 'Skip it: A and B are already connected'], answer: 1, explanation: 'A–C and B–C already join A and B, so A–B would form a cycle.' },
    },
    { caption: 'B–D, weight 4: D is in its own group. **Take it.**', duration: 6000 },
    { caption: 'C–D, weight 5: C and D are now in the same group, so it would close a cycle. **Skip it.**', duration: 7500 },
    { caption: 'D–E, weight 6 joins E. That is **4 edges = n - 1**, so the tree is complete and Kruskal stops: C–E is never needed. Total weight **13**.', duration: 10000 },
    { caption: 'Sorting costs **O(E log E)** and each union-find check is nearly O(1), so sorting dominates. Interview line: sort edges, take each one unless its ends are already connected; stop at n - 1 edges.', duration: 11500 },
  ],
  Scene,
});
