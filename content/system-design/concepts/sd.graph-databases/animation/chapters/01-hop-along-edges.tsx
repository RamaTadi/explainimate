'use client';
import { Box, CodeBlock, Graph, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   people (nodes) ink · the start person accent · hop-1 friends info · hop-2 friends success
 *   relational table / SQL muted panel · a traversal in flight warning · costly work danger
 * People and friendships are illustrative.
 */

const POS: Record<string, Point> = {
  Ana: [110, 430],
  Ben: [250, 300],
  Cara: [250, 560],
  Dev: [400, 220],
  Eli: [420, 400],
  Fay: [400, 600],
  Hal: [250, 700],
};
const EDGES: [string, string][] = [
  ['Ana', 'Ben'],
  ['Ana', 'Cara'],
  ['Ben', 'Dev'],
  ['Ben', 'Eli'],
  ['Dev', 'Eli'],
  ['Cara', 'Fay'],
  ['Fay', 'Hal'],
];
const HOP1 = ['Ben', 'Cara'];
const HOP2 = ['Dev', 'Eli', 'Fay'];

const SQL = "SELECT f2.friend\nFROM friendships f1\nJOIN friendships f2\n  ON f2.person = f1.friend\nWHERE f1.person = 'Ana';";

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hop1 = s >= 4 && s <= 6;
  const hop2 = s === 6;
  const graphSide = s <= 6;

  const toneOf = (id: string): Tone | undefined => {
    if (id === 'Ana' && (s === 2 || s >= 4)) return 'accent';
    if (HOP1.includes(id) && (s === 2 || hop1)) return 'info';
    if (HOP2.includes(id) && (s === 3 || hop2)) return 'success';
    return undefined;
  };
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => ({ id, x, y, tone: toneOf(id), r: 40 }));
  const edgeTone = (a: string, b: string): Tone => {
    if (hop1 && a === 'Ana') return 'info';
    if (hop2 && HOP1.includes(a) && HOP2.includes(b)) return 'success';
    return 'muted';
  };
  const edges: GraphEdge[] = EDGES.map(([a, b]) => ({ from: a, to: b, tone: edgeTone(a, b) }));

  return (
    <>
      <SceneTitle sub="relationships stored as direct links">Graph databases</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={40} show={graphSide} />
      <Label x={110} y={500} size="xs" tone="accent" show={s >= 4 && graphSide}>
        start
      </Label>

      {/* the relational version */}
      <Swimlane x={520} y={170} w={460} h={560} title="relational: friendships table" tone="ink" active show={s >= 1 && s <= 3} />
      <Table
        x={555}
        y={240}
        columns={['person', 'friend']}
        colW={[190, 190]}
        rowH={40}
        rows={[
          ['Ana', 'Ben'],
          ['Ana', 'Cara'],
          ['Ben', 'Dev'],
          ['Ben', 'Eli'],
          ['Cara', 'Fay'],
          ['Fay', 'Hal'],
        ]}
        highlightRows={s === 2 ? { 0: 'info', 1: 'info' } : s === 3 ? { 2: 'success', 3: 'success', 4: 'success' } : {}}
        show={s >= 1 && s <= 3}
        delay={0.3}
      />
      <Label x={750} y={545} size="sm" tone="muted" show={s >= 1 && s <= 2} delay={0.6}>
        … plus millions more rows
      </Label>
      <CodeBlock x={540} y={525} w={420} code={SQL} lang="sql" lineH={32} size="xs" highlight={[3, 4]} show={s === 3} delay={0.4} />

      {/* the traversal */}
      {s === 4 && HOP1.map((b, i) => <Travel key={`h1-${b}`} path={[POS.Ana!, POS[b]!]} tone="warning" label="hop 1" size="xs" delay={0.4 + i * 0.3} duration={1.1} absorb />)}
      {s === 6 &&
        [['Ben', 'Dev'], ['Ben', 'Eli'], ['Cara', 'Fay']].map(([a, b], i) => <Travel key={`h2-${b}`} path={[POS[a!]!, POS[b!]!]} tone="warning" label="hop 2" size="xs" delay={0.3 + i * 0.3} duration={1.1} absorb />)}
      <Box x={750} y={300} w={400} h={90} label="each person stores links" sub="straight to their friends" labelSize="sm" tone="info" fill="soft" show={s === 4 || s === 5} delay={0.4} />
      <Box x={750} y={430} w={400} h={70} label="friends of friends: what is read?" labelSize="sm" tone="warning" fill="soft" show={s === 5} />
      <Box x={750} y={330} w={400} h={110} label="read: Ben's and Cara's links only" sub="not the whole table" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={1.3} />
      <Label x={750} y={470} size="sm" tone="muted" show={s === 6} delay={1.8} wrap={380}>
        Work grows with the friends you touch, not with the number of users.
      </Label>

      {/* step 7: fit */}
      <Table
        x={80}
        y={190}
        columns={['good fit', 'poor fit']}
        colW={[520, 340]}
        rowH={64}
        rows={[
          ['friends of friends', 'totals over all rows'],
          ['fraud rings (shared cards)', 'lookup by id'],
          ['"also bought" suggestions', 'huge write streams'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={560} size="md" tone="ink" show={s === 7} delay={0.6} wrap={820}>
        Pick a graph database when queries follow many hops of relationships.
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        A graph database stores entities as nodes and relationships as direct links, so a multi-hop question just follows links. Its cost grows with the neighbours visited, while SQL adds a join per hop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hop along edges',
  steps: [
    { caption: 'A small social network. Each person is a **node**, and each friendship is an **edge**: a line linking two nodes. Together they form a **graph**.', duration: 9500 },
    { caption: 'A relational database stores the same friendships as rows in a `friendships` table: one row per (person, friend) pair. A real app has millions of rows.', duration: 10500 },
    { caption: '"Who are Ana\'s friends?" is easy in SQL: find the rows where person is Ana. An **index** (a sorted lookup structure) finds them quickly: Ben and Cara.', duration: 10500 },
    { caption: '"Friends of Ana\'s friends" needs the table **joined with itself**: a self-join. Each extra hop adds another JOIN, and each JOIN searches the big table again for every row found so far.', duration: 12500 },
    { caption: 'A **graph database** stores each person with direct links to their friends. To find Ana\'s friends it starts at Ana and follows her two links. That is one **hop**.', duration: 11000 },
    {
      caption: 'Next hop: friends of friends. Think about what the graph database must read.',
      duration: 8000,
      checkpoint: {
        prompt: 'To find Ana\'s friends of friends, what does the graph database read?',
        options: ['Only Ben\'s and Cara\'s links', 'The whole friendships table', 'Every person in the database'],
        answer: 0,
        explanation: 'It follows links from the friends it already found, so it reads only their neighbours.',
      },
    },
    { caption: 'It follows the links out of Ben and Cara and reaches Dev, Eli and Fay. It never looks at the rest of the network, so the work grows with **the neighbours touched**, not with the total number of users.', duration: 12500 },
    { caption: 'Use a graph database when the question **is** the relationships: friends of friends, fraud rings sharing cards or devices, recommendations. For totals over all records or simple lookups by id, a relational or key-value store is the better fit.', duration: 13000 },
    { caption: 'Interview answer: a graph database stores relationships as direct links between nodes, so multi-hop questions follow links and cost what they touch. Relational SQL needs one self-join per hop.', duration: 11000 },
  ],
  Scene,
});
