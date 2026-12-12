'use client';
import { Box, Cells, Graph, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes and arrows ink/muted · the DFS walker and nodes it is visiting accent
 *   SCC {A,B,C} success · SCC {D,E} info · SCC {F} warning
 */

const POS: Record<string, Point> = { A: [110, 370], B: [230, 200], C: [340, 370], D: [480, 230], E: [610, 380], F: [730, 220] };
const EDGES: [string, string][] = [
  ['A', 'B'],
  ['B', 'C'],
  ['C', 'A'],
  ['C', 'D'],
  ['D', 'E'],
  ['E', 'D'],
  ['E', 'F'],
];
// pass 1 (DFS from A, neighbours in list order) finishes nodes in this order
const FINISH = ['F', 'E', 'D', 'C', 'B', 'A'];
// pass 2 on the reversed graph, taking nodes from the end of FINISH
const SCCS: { nodes: string[]; tone: Tone; walk: string[] }[] = [
  { nodes: ['A', 'C', 'B'], tone: 'success', walk: ['A', 'C', 'B'] },
  { nodes: ['D', 'E'], tone: 'info', walk: ['D', 'E'] },
  { nodes: ['F'], tone: 'warning', walk: ['F'] },
];
const PASS1 = ['A', 'B', 'C', 'D', 'E', 'F'];

const CX = 60;
const CY = 580;
const CELL = 64;
const off = (ids: string[]): Point[] => ids.map((id) => [POS[id]![0], POS[id]![1] - 48]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const reversed = s >= 3;
  const found = s >= 4 ? Math.min(3, s - 3) : 0; // SCCs revealed so far
  const sccOf = (id: string) => SCCS.findIndex((g, i) => i < found && g.nodes.includes(id));

  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => {
    const k = sccOf(id);
    let tone: Tone | undefined = k >= 0 ? SCCS[k]!.tone : undefined;
    if (s === 1) tone = 'accent';
    return { id, x, y, tone };
  });
  const edges: GraphEdge[] = EDGES.map(([a, b]) => {
    const [from, to] = reversed ? [b, a] : [a, b];
    const pair = (a === 'D' && b === 'E') || (a === 'E' && b === 'D');
    const ka = sccOf(a);
    const inside = ka >= 0 && ka === sccOf(b);
    return { from, to, directed: true, bend: pair ? 0.25 : 0, tone: inside ? SCCS[ka]!.tone : s === 3 ? 'accent' : 'muted' };
  });

  const finishShown = s >= 2 ? FINISH : [];
  const cellTone: Record<number, Tone> = {};
  FINISH.forEach((id, i) => {
    const k = sccOf(id);
    if (k >= 0) cellTone[i] = SCCS[k]!.tone;
  });
  const startIdx = s >= 4 && s <= 6 ? FINISH.indexOf(SCCS[s - 4]!.walk[0]!) : -1;

  return (
    <>
      <SceneTitle sub="groups where every node can reach every other">Strongly connected components</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} />
      <Label x={830} y={450} size="sm" tone="muted" wrap={280} show={s === 0}>A reaches D, but nothing leads from D back to A</Label>
      <Label x={830} y={450} size="sm" tone="accent" wrap={280} show={s === 3}>pass 2 uses the graph with every arrow reversed</Label>

      {s === 1 && <Travel key="p1" path={off(PASS1)} duration={3.2} delay={0.3} w={22} h={22} tone="accent" glow />}
      {s >= 4 && s <= 6 && SCCS[s - 4]!.walk.length > 1 && <Travel key={`p2-${s}`} path={off(SCCS[s - 4]!.walk)} duration={1.6} delay={0.3} w={22} h={22} tone="accent" glow />}

      <Label x={CX} y={CY - 62} anchor="start" size="sm" tone="muted" show={s >= 2}>finish order (pass 1): first finished on the left</Label>
      <Cells x={CX} y={CY} cell={CELL} values={finishShown} keys={finishShown} highlight={cellTone} indices={false} stagger={0.35} />
      {startIdx >= 0 && <Pointer x={cellX(CX, startIdx, CELL)} y={CY + CELL / 2 + 6} label="start here" tone="accent" length={30} />}
      <Label x={CX + 6 * (CELL + 6) + 30} y={CY} anchor="start" size="sm" tone="accent" show={s === 3} wrap={160}>read right to left</Label>

      {SCCS.map((g, i) => (
        <Box key={g.nodes.join('')} x={860} y={440 + i * 80} w={230} h={60} label={`{${[...g.nodes].sort().join(', ')}}`} mono labelSize="sm" tone={g.tone} fill="soft" show={found > i} delay={1.4} />
      ))}
      <Label x={860} y={700} size="sm" mono tone="success" show={s >= 7}>O(V + E)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Two passes of DFS',
  steps: [
    { caption: 'In a directed graph, a **strongly connected component** (SCC) is a largest group where every node can reach every other by following arrows. A reaches D, but D can never get back to A, so they are in different groups.', duration: 12000 },
    { caption: "**Kosaraju's algorithm**, pass 1: run a depth-first search (DFS) from A. It goes A, B, C, then D, E, F. One search reaches everything, so it cannot tell the groups apart by itself.", duration: 10500 },
    { caption: 'Record each node when it **finishes**, meaning all its outgoing arrows are explored. F finishes first and A, where the search started, finishes **last**.', duration: 10000 },
    { caption: '**Reverse every arrow.** A group stays a group, since its cycles still work backwards. But arrows that used to lead *into* a group now lead *out* of it.', duration: 10500 },
    {
      caption: 'Pass 2: start from the node that finished **last**, A, and run DFS on the reversed graph. It reaches C and B and then gets stuck: {A, B, C} is one SCC.',
      duration: 11000,
      checkpoint: { prompt: 'DFS from A on the reversed graph. Which nodes does it reach?', options: ['A, B, C', 'all six', 'A only'], answer: 0, explanation: 'The reversed arrows give A→C→B→A, and the only arrow touching D now points from D into C, so the search cannot leave the group.' },
    },
    { caption: 'Move left along the finish list to the next unassigned node, D. Its search reaches E; C is already taken. Second SCC: {D, E}.', duration: 9500 },
    { caption: 'F is left, and nothing new is reachable from it: {F} is an SCC on its own.', duration: 7000 },
    { caption: 'Why it works: the last-finished node sits in a group **nothing else points into**; reversed, that group has no way out, so each search stays inside one group. Two DFS passes: **O(V + E)**. Tarjan\'s algorithm does it in one pass.', duration: 14000 },
  ],
  Scene,
});
