'use client';
import { Box, Graph, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes and edges ink/muted · DFS walker and discovery times accent
 *   back edges and low values info · the bridge danger · articulation points warning
 */

const POS: Record<string, Point> = { A: [120, 230], B: [120, 470], C: [290, 350], D: [470, 350], E: [640, 230], F: [640, 470] };
const ADJ: Record<string, string[]> = { A: ['B', 'C'], B: ['A', 'C'], C: ['B', 'A', 'D'], D: ['C', 'E', 'F'], E: ['D', 'F'], F: ['E', 'D'] };
const NODES = Object.keys(POS);

// one DFS from A computes everything the lesson shows
const disc: Record<string, number> = {};
const low: Record<string, number> = {};
const treeEdges: [string, string][] = [];
const backEdges: [string, string][] = [];
const bridges: [string, string][] = [];
const cut = new Set<string>();
(() => {
  let t = 1;
  const dfs = (u: string, parent: string | null) => {
    disc[u] = low[u] = t++;
    let kids = 0;
    for (const v of ADJ[u]!) {
      if (v === parent) continue;
      if (v in disc) {
        if (disc[v]! < disc[u]!) backEdges.push([u, v]);
        low[u] = Math.min(low[u]!, disc[v]!);
      } else {
        kids++;
        treeEdges.push([u, v]);
        dfs(v, u);
        low[u] = Math.min(low[u]!, low[v]!);
        if (low[v]! > disc[u]!) bridges.push([u, v]);
        if (parent !== null && low[v]! >= disc[u]!) cut.add(u);
      }
    }
    if (parent === null && kids > 1) cut.add(u);
  };
  dfs('A', null);
})();
const ORDER = [...NODES].sort((a, b) => disc[a]! - disc[b]!);
const same = (e: [string, string], a: string, b: string) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a);
const isBridge = (a: string, b: string) => bridges.some((e) => same(e, a, b));
const isBack = (a: string, b: string) => backEdges.some((e) => same(e, a, b));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // low values are revealed bottom-up: step 3 the deep half (D, E, F), step 4 the rest
  const lowShown = (id: string) => s >= 4 || (s === 3 && disc[id]! >= 4);

  const all: [string, string][] = [...treeEdges, ...backEdges];
  const edges: GraphEdge[] = all.map(([a, b]) => {
    let tone: Tone = 'muted';
    if (s >= 2 && isBack(a, b)) tone = 'info';
    if (s === 1 && !isBack(a, b)) tone = 'accent';
    if (s >= 6 && isBridge(a, b)) tone = 'danger';
    if (s === 5 && isBridge(a, b)) tone = 'accent';
    return { from: a, to: b, tone, dashed: isBack(a, b) && s >= 2, bend: isBack(a, b) && s >= 2 ? 0.18 : 0 };
  });
  const nodes: GraphNode[] = NODES.map((id) => ({
    id,
    x: POS[id]![0],
    y: POS[id]![1],
    tone: s >= 7 && cut.has(id) ? 'warning' : s === 1 ? 'accent' : undefined,
  }));

  const rows = ORDER.map((id) => [id, s >= 1 ? disc[id]! : '', lowShown(id) ? low[id]! : '']);
  const hl: Record<number, Tone> = {};
  if (s === 3) ORDER.forEach((id, i) => disc[id]! >= 4 && (hl[i] = 'info'));
  if (s === 4) ORDER.forEach((id, i) => disc[id]! < 4 && (hl[i] = 'info'));
  if (s === 5 || s === 6) {
    hl[ORDER.indexOf('C')] = 'accent';
    hl[ORDER.indexOf('D')] = 'danger';
  }
  if (s >= 7) ORDER.forEach((id, i) => cut.has(id) && (hl[i] = 'warning'));

  const walk: Point[] = ORDER.map((id) => [POS[id]![0] - 46, POS[id]![1] - 34]);

  return (
    <>
      <SceneTitle sub="one DFS finds every single point of failure">Bridges and articulation points</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} />
      {s === 1 && <Travel key="walk" path={walk} duration={3.4} delay={0.3} w={22} h={22} tone="accent" glow />}

      {/* discovery numbers next to nodes */}
      {NODES.map((id) => (
        <Label key={`d-${id}`} x={POS[id]![0] + (POS[id]![0] < 200 ? -62 : POS[id]![0] > 600 ? 66 : 0)} y={POS[id]![1] + (POS[id]![0] < 200 || POS[id]![0] > 600 ? 0 : 56)} size="xs" mono tone={lowShown(id) ? 'info' : 'accent'} show={s >= 1}>
          {lowShown(id) ? `${disc[id]}/${low[id]}` : `${disc[id]}`}
        </Label>
      ))}

      <Label x={380} y={170} size="xs" mono tone="info" show={s >= 3}>labels: disc/low</Label>

      <Table x={745} y={150} colW={[80, 80, 80]} rowH={44} columns={['node', 'disc', 'low']} rows={rows} rowKeys={ORDER} highlightRows={hl} show={s >= 1} />

      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 0}>Which one cable, or one router, could fail and split this network in two?</Label>
      <Label x={500} y={600} size="sm" tone="info" wrap={860} show={s === 2}>curved: back edges, extra routes to a node visited earlier</Label>
      <Label x={500} y={600} size="sm" tone="info" wrap={860} show={s === 3 || s === 4}>low = earliest disc the subtree can reach with one back edge</Label>
      <Box x={500} y={610} w={760} h={84} label="bridge u–v if low[v] > disc[u]" sub="C–D: low[D] = 4 > disc[C] = 3 → D's side cannot get back without it" labelSize="sm" tone="danger" fill="soft" show={s === 5 || s === 6} />
      <Box x={500} y={610} w={760} h={84} label="articulation point u if low[v] ≥ disc[u]" sub="C (4 ≥ 3) and D (4 ≥ 4); the root counts only with 2+ DFS children" labelSize="sm" tone="warning" fill="soft" show={s === 7} />
      <Box x={500} y={610} w={760} h={84} label="one DFS: O(V + E)" sub="instead of removing each edge and re-checking: O(E · (V + E))" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Discovery time and low',
  steps: [
    { caption: 'A **bridge** is an edge whose removal splits the graph; an **articulation point** is a node whose removal does. Here, two triangles hang together by a single link.', duration: 9500 },
    { caption: 'Run one depth-first search (DFS) from A. Each node gets a **discovery time** `disc`, the order in which the search first reaches it: A1, B2, C3, D4, E5, F6.', duration: 10500 },
    { caption: 'Edges the DFS did not walk along are **back edges**: C–A and F–D. Each one is an extra route from a node to one visited earlier.', duration: 9000 },
    { caption: 'Now `low`: the earliest `disc` a node\'s **subtree** can reach using one back edge. It is filled in as the search returns. F jumps to D (4), so F, E and D all get low 4.', duration: 12000 },
    { caption: 'C has the back edge to A (1), so C, B and A get low 1. Each low value is the minimum of the node\'s own disc, its back edges and its children\'s lows.', duration: 10500 },
    {
      caption: 'Test the tree edge C–D. D\'s subtree can only climb back to time 4, which is **later** than C (3). Without C–D it is cut off: **C–D is a bridge**.',
      duration: 11000,
      checkpoint: { prompt: 'low[D] = 4 and disc[C] = 3. Is C–D a bridge?', options: ['Yes: 4 > 3', 'No: there is a back edge F–D'], answer: 0, explanation: 'The F–D back edge only reaches D itself. Nothing below D can reach C or earlier, so removing C–D disconnects it.' },
    },
    { caption: 'Every other tree edge fails the test. D–E: low[E] = 4 is **not** greater than disc[D] = 4, because F–D offers a way around. Only C–D is a bridge.', duration: 10000 },
    { caption: 'Nodes use `>=`: u is an **articulation point** if a child\'s subtree cannot get **above** u. That gives C and D. The DFS root A is a special case: it counts only with two or more DFS children.', duration: 12000 },
    { caption: 'One DFS answers both questions in **O(V + E)**. Interview line: record disc and low; edge u–v is a bridge if low[v] > disc[u]; u is an articulation point if low[v] ≥ disc[u].', duration: 11500 },
  ],
  Scene,
});
