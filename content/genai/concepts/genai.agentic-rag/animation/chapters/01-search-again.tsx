'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · plain RAG pipeline ink · the agent info
 *   search queries in flight warning · retrieved facts success · missing or costly parts danger
 * The documents, facts and call counts are illustrative.
 */

const PY = 300;
const PLAIN = [
  { id: 'q', label: 'question', x: 120 },
  { id: 'r', label: 'retrieve once', x: 310 },
  { id: 'llm', label: 'LLM', x: 490 },
];
const AGENT: [number, number] = [160, 540];
const ROW_Y = (i: number) => 445 + i * 55;
const HOPS = [
  { q: 'search: “Berlin office manager”', r: '→ Ana Ruiz is the Berlin manager', step: 2 },
  { q: 'search: “leave days for managers”', r: '→ managers get 30 days', step: 3 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const lanes = s <= 4;
  const agentic = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="search is a tool the model decides to use, again and again">Agentic RAG</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={lanes}>
          <Label x={500} y={160} size="sm" tone="accent" weight={650}>
            “Who manages the Berlin office, and how many leave days do they get?”
          </Label>

          {/* plain RAG */}
          <Swimlane x={30} y={190} w={940} h={170} title="plain RAG: one search, the question as-is" tone="ink" active={s <= 1} dim={agentic} />
          {PLAIN.map((p, i) => (
            <Box key={p.id} x={p.x} y={PY} w={160} h={56} label={p.label} labelSize="sm" tone={p.id === 'q' ? 'accent' : 'ink'} fill="surface" opacity={agentic ? 0.35 : 1} />
          ))}
          <Arrow from={[200, PY]} to={[230, PY]} tone="faint" />
          <Arrow from={[390, PY]} to={[410, PY]} tone="faint" />
          <Arrow from={[570, PY]} to={[645, PY]} tone="faint" />
          <Box x={805} y={PY} w={300} h={56} label="Ana Ruiz; leave: ???" labelSize="sm" tone="danger" fill="soft" glow={s === 1} glowTone="danger" delay={s === 0 ? 1 : 0} opacity={agentic ? 0.35 : 1} />
          <Place show={s === 1}>
            <Label x={500} y={420} size="sm" tone="danger" wrap={900}>
              leave rule: another document; the question never said “managers”
            </Label>
            <Label x={500} y={475} size="sm" tone="muted" wrap={900} delay={0.6}>
              the second search needs the first answer: multi-hop
            </Label>
          </Place>

          {/* agentic RAG */}
          <Swimlane x={30} y={380} w={940} h={300} title="agentic RAG: search inside the agent loop" tone="info" active={agentic} show={agentic} />
          <Place show={agentic}>
            <Box x={AGENT[0]} y={AGENT[1]} w={220} h={100} label="agent" sub="think, search, read" labelSize="md" tone="info" fill="soft" />
            {HOPS.map((h, i) => (
              <Place key={h.q} show={s >= h.step}>
                <Travel key={`go${i}-${s === h.step}`} path={[[AGENT[0] + 110, AGENT[1]], [330, ROW_Y(i * 2)]]} tone="warning" w={22} h={22} delay={0.2} duration={s === h.step ? 0.8 : 0.01} absorb />
                <Label x={340} y={ROW_Y(i * 2)} anchor="start" size="sm" mono tone="warning" delay={s === h.step ? 0.9 : 0}>
                  {h.q}
                </Label>
                <Label x={380} y={ROW_Y(i * 2 + 1) - 8} anchor="start" size="sm" tone="success" delay={s === h.step ? 1.6 : 0}>
                  {h.r}
                </Label>
              </Place>
            ))}
            <Box x={640} y={652} w={520} h={40} label="enough → answer: Ana Ruiz; 30 days [1][2]" labelSize="sm" tone="success" fill="soft" glow glowTone="success" show={s === 4} delay={0.6} />
          </Place>
        </Place>

        {/* what the agent decides */}
        <Place show={s === 5}>
          {[
            ['whether', '“thanks!” → no search'],
            ['what', 'split or rephrase the question'],
            ['where', 'documents, database or web'],
            ['when to stop', 'every part is backed by evidence'],
          ].map(([k, v], i) => (
            <Place key={k} delay={0.2 + i * 0.3}>
              <Box x={250} y={230 + i * 105} w={260} h={74} label={k} labelSize="md" tone="info" fill="soft" />
              <Label x={420} y={230 + i * 105} anchor="start" size="sm">
                {v}
              </Label>
            </Place>
          ))}
        </Place>

        {/* the cost */}
        <Place show={s === 6}>
          <Box x={270} y={300} w={380} h={190} tone="ink" fill="surface" />
          <Label x={270} y={240} size="md" weight={650}>
            plain RAG
          </Label>
          <Label x={270} y={310} size="sm" wrap={340}>
            1 search, 1 model call: fast, cheap, predictable
          </Label>
          <Box x={730} y={300} w={380} h={190} tone="info" fill="soft" delay={0.3} />
          <Label x={730} y={240} size="md" weight={650} tone="info" delay={0.3}>
            agentic RAG
          </Label>
          <Label x={730} y={310} size="sm" wrap={340} delay={0.3}>
            several searches and calls: slower, costlier, can loop
          </Label>
          <Label x={500} y={480} size="sm" tone="danger" wrap={860} delay={0.9}>
            illustrative: 1 call becomes 3 or 4
          </Label>
          <Label x={500} y={560} size="sm" tone="accent" weight={650} wrap={860} delay={1.3}>
            route simple lookups to plain RAG · cap searches · log queries
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Agentic RAG = retrieval as a tool in the agent loop
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="ink">
          plain RAG: one search with the question as-is
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="info">
          agent decides whether, what, where, when to stop
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="success">
          wins on multi-hop, multi-part, vague questions
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="danger">
          more calls and latency: cap searches, route simple ones
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Search, read, search again',
  steps: [
    { caption: 'Plain RAG runs a fixed pipeline: embed the question as-is, **retrieve once**, answer. For this two-part question it finds the Berlin office chunk, names the manager, and cannot find the leave rule.', duration: 11000 },
    { caption: 'Why it fails: the leave rule sits in another document, and the question never said “managers”. Finding it needs a second search that depends on the first answer: a **multi-hop** question.', duration: 10500 },
    { caption: '**Agentic RAG** makes search a tool inside the agent loop. The agent thinks “first find the manager”, writes its own query, and reads the result: Ana Ruiz is the Berlin manager.', duration: 10500 },
    { caption: 'Now it knows Ana is a manager, so it writes a new query, “leave days for managers”, and finds the rule: 30 days.', duration: 9000 },
    {
      caption: 'Both parts are backed by retrieved evidence, so the agent **stops searching** and answers with citations to both chunks.',
      checkpoint: {
        prompt: 'The agent has found the manager and the leave rule for managers. What should it do next?',
        options: ['Search once more, just in case', 'Stop and answer, citing both results'],
        answer: 1,
        explanation: 'Every part of the question is now backed by evidence. Extra searches only add time and cost.',
      },
      duration: 9500,
    },
    { caption: 'The agent decides **whether** to search (“thanks!” needs none), **what** to search for, **where** (documents, a database, the web), and **when** it has enough.', duration: 10000 },
    { caption: 'The price: each round is another model call plus a search, so answers get slower and costlier, and the agent can loop. Route simple lookups to plain RAG, cap the searches, and log every query.', duration: 11000 },
    { caption: 'Interview answer: plain RAG retrieves once with the user’s question. Agentic RAG makes search a tool in the agent loop, so the model decides whether and what to search, reads, and searches again. It handles multi-hop questions but costs more calls and latency.', duration: 12500 },
  ],
  Scene,
});
