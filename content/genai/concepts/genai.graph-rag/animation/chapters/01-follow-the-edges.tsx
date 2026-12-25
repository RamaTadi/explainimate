'use client';
import { Fragment } from 'react';
import { Box, Graph, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · document chunks info · the LLM extractor warning
 *   graph entities ink · the path that answers the question success · what vector search misses danger
 * Similarity scores are illustrative.
 */

const CHUNKS = [
  { id: 'c1', text: 'Project Atlas is led by Meera Rao.', sim: 0.82 },
  { id: 'c2', text: 'Meera Rao works in the Pune office.', sim: 0.31 },
  { id: 'c3', text: 'Project Atlas launched in March.', sim: 0.74 },
];
const TRIPLES = [
  ['Project Atlas', 'led_by', 'Meera Rao', 'c1'],
  ['Meera Rao', 'works_in', 'Pune office', 'c2'],
  ['Project Atlas', 'launched_in', 'March', 'c3'],
];
const POS: Record<string, [number, number]> = { atlas: [200, 400], meera: [500, 400], pune: [800, 400], march: [200, 600] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chunks = s <= 1;
  const graph = c.during(3, 5);
  const walk = s >= 4;

  const nodeTone = (id: string): Tone | undefined => {
    if (!walk) return undefined;
    if (id === 'atlas') return 'accent';
    if (id === 'meera' || id === 'pune') return 'success';
    return undefined;
  };
  const nodes: GraphNode[] = [
    { id: 'atlas', x: POS.atlas![0], y: POS.atlas![1], label: 'Atlas', r: 62, tone: nodeTone('atlas') },
    { id: 'meera', x: POS.meera![0], y: POS.meera![1], label: 'Meera', r: 62, tone: nodeTone('meera') },
    { id: 'pune', x: POS.pune![0], y: POS.pune![1], label: 'Pune', r: 62, tone: nodeTone('pune') },
    { id: 'march', x: POS.march![0], y: POS.march![1], label: 'March', r: 62 },
  ];
  const edges: GraphEdge[] = [
    { from: 'atlas', to: 'meera', label: 'led by', directed: true, tone: walk ? 'success' : 'muted' },
    { from: 'meera', to: 'pune', label: 'works in', directed: true, tone: walk ? 'success' : 'muted' },
    { from: 'atlas', to: 'march', label: 'launched in', directed: true },
  ];

  return (
    <>
      <SceneTitle sub="extract entities and relations, then follow the edges">Graph RAG</SceneTitle>

      <Box x={500} y={175} w={760} h={56} label={'"Which office does the lead of Project Atlas work in?"'} labelSize="sm" tone="accent" fill="soft" show={s <= 1 || s === 4} />

      {/* chunks and vector scores */}
      {CHUNKS.map((ch, i) => {
        const missed = s === 1 && ch.id === 'c2';
        const hit = s === 1 && ch.id !== 'c2';
        return (
          <Fragment key={ch.id}>
            <Box x={400} y={285 + i * 105} w={620} h={64} label={ch.text} labelSize="sm" tone={missed ? 'danger' : hit ? 'success' : 'info'} fill="soft" tag={ch.id} show={chunks} delay={i * 0.2} glow={missed} glowTone="danger" />
            <Label x={790} y={285 + i * 105} anchor="start" size="sm" mono weight={650} tone={missed ? 'danger' : 'ink'} show={s === 1} delay={0.5 + i * 0.2}>{`sim ${ch.sim.toFixed(2)}`}</Label>
          </Fragment>
        );
      })}
      <Label x={500} y={610} size="sm" tone="muted" wrap={880} show={s === 0} delay={0.8}>the answer needs two facts from two chunks: a multi-hop question</Label>
      <Label x={500} y={625} size="sm" weight={650} tone="danger" wrap={880} show={s === 1} delay={1.2}>top-2 = c1 and c3. c2 never mentions Atlas, so it is missed: half the chain</Label>
      <Label x={960} y={700} anchor="end" size="xs" tone="faint" show={s === 1}>scores illustrative</Label>

      {/* extraction */}
      <Box x={500} y={185} w={420} h={60} label="LLM extracts triples" sub="(entity, relation, entity) from every chunk" labelSize="sm" tone="warning" fill="soft" glow={s === 2} glowTone="warning" show={s === 2} />
      <Table
        columns={['entity', 'relation', 'entity', 'source']}
        rows={TRIPLES}
        x={60}
        y={290}
        colW={[260, 210, 260, 150]}
        rowH={62}
        show={s === 2}
        delay={0.6}
        stagger={0.3}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 2} delay={1.8}>each fact remembers which chunk it came from</Label>

      {/* the graph */}
      <Graph nodes={nodes} edges={edges} show={graph} />
      <Label x={500} y={715} size="sm" tone="muted" wrap={880} show={s === 3} delay={0.6}>entities become nodes; relations become labelled edges</Label>
      {s === 4 && <Travel key="hop1" path={[[262, 400], [438, 400]]} tone="success" w={26} h={26} duration={1} delay={0.6} glow absorb />}
      {s === 4 && <Travel key="hop2" path={[[562, 400], [738, 400]]} tone="success" w={26} h={26} duration={1} delay={1.8} glow absorb />}
      <Label x={200} y={300} size="xs" weight={650} tone="accent" show={s === 4}>start: entity in the question</Label>
      <Label x={800} y={300} size="xs" weight={650} tone="success" show={s === 4} delay={2.8}>answer: Pune</Label>

      {/* answer with sources */}
      <Box x={500} y={210} w={800} h={110} tone="success" fill="soft" show={s === 5} />
      <Label x={500} y={188} size="sm" show={s === 5} delay={0.3}>prompt gets: [1] Atlas is led by Meera Rao. [2] Meera Rao works in Pune.</Label>
      <Label x={500} y={232} size="sm" weight={650} tone="success" show={s === 5} delay={0.9}>{'"The lead, Meera Rao, works in the Pune office [1][2]."'}</Label>

      {/* trade-offs */}
      <Swimlane x={30} y={150} w={460} h={500} title="Graph helps with" tone="success" active show={s === 6} />
      <Swimlane x={510} y={150} w={460} h={500} title="It costs" tone="danger" active show={s === 6} delay={0.2} />
      {['multi-hop questions', 'relationships: who reports to whom', 'summaries across many documents'].map((t, i) => (
        <Label key={t} x={55} y={250 + i * 90} anchor="start" size="sm" wrap={410} show={s === 6} delay={0.4 + i * 0.3}>{t}</Label>
      ))}
      {['an LLM call over every document', 'wrong or missing edges break answers', 'merging names: "Meera Rao" = "M. Rao"', 'rebuilding as documents change'].map((t, i) => (
        <Label key={t} x={535} y={250 + i * 90} anchor="start" size="sm" wrap={410} show={s === 6} delay={0.6 + i * 0.3}>{t}</Label>
      ))}
      <Label x={500} y={690} size="sm" weight={650} wrap={900} show={s === 6} delay={2}>Usually added alongside vector search, not instead of it</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Follow edges for multi-hop questions</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        An LLM extracts entities and relations into a knowledge graph; answers follow its edges. It beats vector search when the facts sit in chunks that don't resemble the question, at the cost of expensive, error-prone extraction and upkeep.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Follow the edges',
  steps: [
    { caption: '"Which office does the lead of Project Atlas work in?" The answer needs **two** facts from **two** chunks: who leads Atlas, then where that person works. That is a **multi-hop** question.', duration: 12000 },
    {
      caption: 'Vector search ranks chunks by how much they resemble the question. c1 and c3 mention Project Atlas and score high. c2, "Meera Rao works in the Pune office", mentions neither Atlas nor leading, so it is missed. The model gets half the chain.',
      checkpoint: {
        prompt: 'Vector search keeps the top 2 chunks for this question. Which chunk is most likely to be missed?',
        options: ['c1: Project Atlas is led by Meera Rao.', 'c2: Meera Rao works in the Pune office.', 'c3: Project Atlas launched in March.'],
        answer: 1,
        explanation: 'c2 shares almost nothing with the question\'s wording; its relevance only appears after you know Meera leads Atlas.',
      },
      duration: 15000,
    },
    { caption: 'Graph RAG prepares differently. An LLM reads every chunk and extracts **triples**, (entity, relation, entity): Atlas led_by Meera Rao, Meera Rao works_in Pune office. Each triple remembers its source chunk.', duration: 13500 },
    { caption: 'The triples form a **knowledge graph**: entities are nodes, relations are labelled arrows between them.', duration: 8500 },
    { caption: 'To answer, find the entity named in the question, Project Atlas, and follow the edges the question needs: **led by** to Meera, then **works in** to Pune. Each hop reaches a fact that text similarity would not.', duration: 13000 },
    { caption: 'The facts on the path, with their source chunks, go into the prompt. The model answers "Meera Rao works in the Pune office" and cites both chunks.', duration: 10500 },
    { caption: 'Graphs help with multi-hop questions, relationships and summaries across many documents. They cost an LLM pass over every document, wrong or missing edges, merging duplicate names, and rebuilding as documents change. Most questions are single-hop, so the graph usually sits alongside vector search.', duration: 16000 },
    { caption: 'Interview answer: Graph RAG extracts entities and relations into a knowledge graph with an LLM, then answers by following edges. It beats vector search on multi-hop questions whose facts sit in chunks that don\'t resemble the question, at the cost of expensive, error-prone extraction and upkeep.', duration: 14500 },
  ],
  Scene,
});
