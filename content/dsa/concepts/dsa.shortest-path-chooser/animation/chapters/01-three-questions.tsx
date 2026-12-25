'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   questions ink · BFS info · Dijkstra success · Bellman-Ford warning · Floyd-Warshall muted
 *   the problem being routed accent
 */

type Algo = 'fw' | 'bfs' | 'bf' | 'dij';
const QX = 300;
const LX = 780;
const QW = 400;
const LW = 330;
const Q1: Point = [QX, 210];
const Q2: Point = [QX, 350];
const Q3: Point = [QX, 490];
const LEAF: Record<Algo, { at: Point; name: string; cost: string; tone: Tone }> = {
  fw: { at: [LX, 210], name: 'Floyd-Warshall', cost: 'O(V³)', tone: 'muted' },
  bfs: { at: [LX, 350], name: 'BFS', cost: 'O(V + E)', tone: 'info' },
  bf: { at: [LX, 490], name: 'Bellman-Ford', cost: 'O(V · E)', tone: 'warning' },
  dij: { at: [QX, 640], name: 'Dijkstra', cost: 'O((V + E) log V)', tone: 'success' },
};

/* each worked example: the route its token takes through the questions */
const TOP: Point = [QX, 150];
const ROUTE: Record<Algo, Point[]> = {
  fw: [TOP, Q1, LEAF.fw.at],
  bfs: [TOP, Q1, Q2, LEAF.bfs.at],
  bf: [TOP, Q1, Q2, Q3, LEAF.bf.at],
  dij: [TOP, Q1, Q2, Q3, LEAF.dij.at],
};
const EXAMPLE: Record<number, { algo: Algo; text: string }> = {
  4: { algo: 'bfs', text: 'fewest moves out of a maze (every move costs 1)' },
  5: { algo: 'dij', text: 'fastest drive between cities, road lengths in km' },
  6: { algo: 'bf', text: 'cheapest trip where some legs pay a refund (negative cost)' },
  7: { algo: 'fw', text: 'a distance table between 50 warehouses' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ex = EXAMPLE[s];
  const qShow = [s >= 1, s >= 2, s >= 3];
  const leafShow: Record<Algo, boolean> = { fw: true, bfs: s === 0 || s >= 2, bf: s === 0 || s >= 3, dij: s === 0 || s >= 3 };
  // on step 0 the four algorithms sit in a row before the questions arrive
  const intro: Record<Algo, Point> = { bfs: [150, 400], dij: [383, 400], bf: [617, 400], fw: [850, 400] };

  return (
    <>
      <SceneTitle sub="pick the fastest algorithm whose assumption holds">Which shortest-path algorithm?</SceneTitle>

      {/* questions */}
      <Box x={Q1[0]} y={Q1[1]} w={QW} h={64} label="all pairs, small graph?" labelSize="sm" show={qShow[0]} />
      <Box x={Q2[0]} y={Q2[1]} w={QW} h={64} label="every edge the same weight?" labelSize="sm" show={qShow[1]} />
      <Box x={Q3[0]} y={Q3[1]} w={QW} h={64} label="any negative edge?" labelSize="sm" show={qShow[2]} />

      <Arrow from={Q1} to={LEAF.fw.at} trim={[QW / 2 + 4, LW / 2 + 6]} label="yes" tone="muted" show={qShow[0]} delay={0.3} />
      <Arrow from={Q1} to={Q2} trim={[36, 36]} label="no" tone="muted" show={qShow[1]} delay={0.2} labelOffset={-30} />
      <Arrow from={Q2} to={LEAF.bfs.at} trim={[QW / 2 + 4, LW / 2 + 6]} label="yes" tone="muted" show={qShow[1]} delay={0.3} />
      <Arrow from={Q2} to={Q3} trim={[36, 36]} label="no" tone="muted" show={qShow[2]} delay={0.2} labelOffset={-30} />
      <Arrow from={Q3} to={LEAF.bf.at} trim={[QW / 2 + 4, LW / 2 + 6]} label="yes" tone="muted" show={qShow[2]} delay={0.3} />
      <Arrow from={Q3} to={LEAF.dij.at} trim={[36, 40]} label="no" tone="muted" show={qShow[2]} delay={0.5} labelOffset={-30} />

      {/* the four algorithms */}
      {(Object.keys(LEAF) as Algo[]).map((a) => {
        const L = LEAF[a];
        const [x, y] = s === 0 ? intro[a] : L.at;
        const hit = ex?.algo === a;
        return (
          <Box key={a} x={x} y={y} w={s === 0 ? 220 : LW} h={76} label={L.name} sub={L.cost} labelSize="sm" tone={L.tone} fill="soft" show={leafShow[a]} glow={hit} glowTone={L.tone} delay={hit ? 2.2 : 0} />
        );
      })}

      {/* the example problem travels down the questions */}
      {ex && <Travel key={`t${s}`} path={ROUTE[ex.algo]} tone="accent" w={28} h={28} duration={2} delay={0.5} absorb />}
      <Label x={500} y={712} size="sm" tone="accent" show={!!ex}>{ex?.text ?? ''}</Label>

      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.6}>
        each one is fastest only when its assumption about the edges holds
      </Label>
      <Label x={720} y={620} size="sm" tone="danger" wrap={500} show={s === 8}>
        BFS on weighted edges: wrong
      </Label>
      <Label x={720} y={680} size="sm" tone="danger" wrap={500} show={s === 8} delay={0.4}>
        Dijkstra with a negative edge: wrong
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three questions pick the algorithm',
  steps: [
    { caption: 'Four algorithms find shortest paths: breadth-first search (BFS), Dijkstra, Bellman-Ford and Floyd-Warshall. Each is the fastest choice only when its assumption about the graph holds.', duration: 9500 },
    { caption: 'Question 1: do you need the distance between **every pair** of nodes, on a small graph? Then **Floyd-Warshall** fills the whole V × V table in O(V³).', duration: 9500 },
    { caption: 'Otherwise there is one start. Question 2: does **every edge cost the same**? Then **BFS** is enough: the fewest edges is the shortest path, in O(V + E).', duration: 9500 },
    { caption: 'Question 3: is any edge **negative**? Yes: **Bellman-Ford**, O(V · E), which also detects negative cycles. No: **Dijkstra** with a min-heap, O((V + E) log V).', duration: 10000 },
    { caption: 'Example: the fewest moves out of a maze. One start, every move costs 1: **BFS**.', duration: 7500 },
    { caption: 'Example: the fastest drive between cities, with road lengths in km. Weighted, none negative: **Dijkstra**.', duration: 7500 },
    {
      caption: 'Example: the cheapest trip when some legs pay you a refund. A refund is a **negative** edge, so Dijkstra could finalise a node too early: **Bellman-Ford**.',
      duration: 9000,
      checkpoint: {
        prompt: 'One start city; flight costs are weights, and some legs give a refund, so their cost is negative. Which algorithm?',
        options: ['BFS', 'Dijkstra', 'Bellman-Ford', 'Floyd-Warshall'],
        answer: 2,
        explanation: 'Weights differ and some are negative. Dijkstra assumes no edge lowers a total, so Bellman-Ford is the safe choice.',
      },
    },
    { caption: 'Example: a distance table between 50 warehouses. Every pair, and 50³ is only 125,000 steps: **Floyd-Warshall**.', duration: 8000 },
    { caption: 'The wrong pick gives wrong answers, not just slow ones. Interview answer: unweighted, BFS; non-negative weights, Dijkstra; negative weights, Bellman-Ford; all pairs on a small graph, Floyd-Warshall. Pick the fastest one whose assumption holds.', duration: 12500 },
  ],
  Scene,
});
