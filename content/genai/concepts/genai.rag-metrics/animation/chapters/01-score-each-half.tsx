'use client';
import { Arrow, Box, Dim, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   retriever and its chunks info · generator and its answer warning
 *   relevant / supported success · irrelevant / unsupported / missing danger
 *   the metric being scored accent
 * The example policy and scores are illustrative.
 */

const LX = 260; // chunk column centre
const RX = 735; // answer column centre
const CHUNKS = [
  { id: 'c1', text: 'Shoes can be returned within 30 days.', ok: true },
  { id: 'c2', text: 'Stores open at 9am.', ok: false },
  { id: 'c3', text: 'Returns must be unworn, in the box.', ok: true },
  { id: 'c4', text: 'Gift cards never expire.', ok: false },
];
const cy = (i: number) => 300 + i * 72;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const board = s === 5 || s === 6;
  const chunkTone = (ok: boolean) => (s === 1 ? (ok ? 'success' : 'danger') : 'info');

  return (
    <>
      <SceneTitle sub="score the retriever and the generator separately">RAG metrics</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={!board}>
          <Box x={500} y={185} w={920} h={58} tone="ink" fill="surface" label="Q: How long do I have to return shoes, and is return shipping free?" labelSize="sm" />

          {/* retriever side */}
          <Label x={LX - 210} y={252} anchor="start" size="sm" tone="info" weight={650}>retrieved chunks (retriever)</Label>
          {CHUNKS.map((ch, i) => (
            <Box key={ch.id} x={LX} y={cy(i)} w={420} h={58} tone={chunkTone(ch.ok)} fill="soft" label={ch.text} labelSize="xs" glow={s === 2 && i === 0} glowTone="success" delay={s === 0 ? 0.2 + i * 0.2 : 0} />
          ))}

          {/* generator side */}
          <Label x={RX - 220} y={252} anchor="start" size="sm" tone="warning" weight={650} show={s === 0 || s === 4}>answer (generator)</Label>
          <Box x={RX} y={340} w={440} h={110} tone="warning" fill="soft" show={s === 0 || s === 4} />
          <Label x={RX} y={340} size="sm" weight={560} show={s === 0 || s === 4}>{'You have 30 days, and return\nshipping costs $5.'}</Label>
          <Arrow from={[LX + 215, 400]} to={[RX - 225, 360]} tone="faint" dashed show={s === 0} delay={1} />
        </Place>

        {/* 1: context precision */}
        <Label x={LX + 230} y={cy(0)} anchor="start" size="xs" tone="success" show={s === 1} delay={0.4}>relevant</Label>
        <Label x={LX + 230} y={cy(1)} anchor="start" size="xs" tone="danger" show={s === 1} delay={0.7}>noise</Label>
        <Label x={LX + 230} y={cy(2)} anchor="start" size="xs" tone="success" show={s === 1} delay={1.0}>relevant</Label>
        <Label x={LX + 230} y={cy(3)} anchor="start" size="xs" tone="danger" show={s === 1} delay={1.3}>noise</Label>
        <Label x={RX + 20} y={420} size="sm" tone="accent" wrap={380} show={s === 1} delay={1.6}>context precision = relevant chunks ÷ chunks retrieved</Label>
        <Meter x={540} y={540} w={400} value={0.5} tone="accent" label="context precision" valueLabel="2 / 4 = 0.5" delay={1.8} show={s === 1} />

        {/* 2: context recall */}
        <Place show={s === 2}>
          <Label x={RX - 220} y={252} anchor="start" size="sm" tone="muted" weight={650}>facts needed (from a reference answer)</Label>
          <Box x={RX} y={300} w={440} h={58} tone="success" fill="soft" label="return window is 30 days" labelSize="sm" />
          <Box x={RX} y={380} w={440} h={58} tone="danger" fill="soft" dashed label="return shipping is free" labelSize="sm" delay={0.6} />
          <Arrow from={[RX - 222, 300]} to={[LX + 212, cy(0)]} tone="success" delay={0.4} />
          <Label x={RX} y={430} size="xs" tone="danger" delay={1}>in no retrieved chunk: never reached the model</Label>
          <Meter x={540} y={540} w={400} value={0.5} tone="accent" label="context recall" valueLabel="1 / 2 = 0.5" delay={1.4} />
        </Place>

        {/* 3: faithfulness */}
        <Place show={s === 3}>
          <Label x={RX - 220} y={252} anchor="start" size="sm" tone="warning" weight={650}>answer, split into claims</Label>
          <Box x={RX} y={300} w={440} h={58} tone="success" fill="soft" label="“you have 30 days”  ✓" labelSize="sm" delay={1.6} />
          <Box x={RX} y={380} w={440} h={58} tone="danger" fill="soft" label="“shipping costs $5”  ✗" labelSize="sm" delay={3.0} />
          <Travel key="claim-a" path={[[RX - 160, 300], [LX + 120, cy(0)]]} label="30 days?" tone="warning" duration={1.2} delay={0.3} absorb />
          <Travel key="claim-b" path={[[RX - 160, 380], [LX + 120, cy(1)], [LX + 120, cy(3)]]} label="$5?" tone="warning" duration={1.4} delay={1.6} absorb />
          <Label x={RX} y={430} size="xs" tone="danger" delay={3.2}>supported by no chunk: made up</Label>
          <Meter x={540} y={540} w={400} value={0.5} tone="accent" label="faithfulness" valueLabel="1 / 2 = 0.5" delay={3.4} />
        </Place>

        {/* 4: answer relevance */}
        <Place show={s === 4}>
          <Label x={RX} y={430} size="xs" tone="success" delay={0.4}>addresses both parts of the question</Label>
          <Meter x={540} y={540} w={400} value={0.9} tone="accent" label="answer relevance" valueLabel="high" delay={0.6} />
          <Box x={LX} y={620} w={420} h={58} tone="danger" fill="soft" label="“Stores open at 9am.”" labelSize="sm" delay={1.6} />
          <Label x={LX} y={672} size="xs" tone="danger" delay={1.8}>faithful to a chunk, but answers nothing</Label>
        </Place>

        {/* 5–6: scoreboard */}
        <Place show={board}>
          <Swimlane x={50} y={170} w={430} h={400} title="retriever" sub="did the right chunks arrive?" tone="info" active={s === 5} />
          <Swimlane x={520} y={170} w={430} h={400} title="generator" sub="did it use them well?" tone="warning" active={s === 5} />
          <Meter x={80} y={300} w={370} value={0.5} tone="info" label="context precision" valueLabel="0.5" />
          <Meter x={80} y={390} w={370} value={0.5} tone="info" label="context recall" valueLabel="0.5" delay={0.2} />
          <Meter x={550} y={300} w={370} value={0.5} tone="warning" label="faithfulness" valueLabel="0.5" delay={0.4} />
          <Meter x={550} y={390} w={370} value={0.9} tone="warning" label="answer relevance" valueLabel="high" delay={0.6} />
          <Label x={265} y={480} size="xs" tone="info" wrap={380} show={s === 5} delay={1}>low → fix chunking, search, number of chunks</Label>
          <Label x={735} y={480} size="xs" tone="warning" wrap={380} show={s === 5} delay={1.3}>low faithfulness → “answer only from the context, say if it is missing”</Label>
          <Label x={265} y={480} size="xs" tone="danger" wrap={380} show={s === 6}>context recall needs a human-written reference answer</Label>
          <Label x={735} y={480} size="xs" tone="success" wrap={380} show={s === 6}>faithfulness and relevance: no reference needed</Label>
          <Box x={500} y={640} w={600} h={70} tone="accent" fill="soft" label="judge model: split into claims, check each" labelSize="sm" show={s === 6} delay={0.4} glow />
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Four RAG metrics, two halves</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">context precision: are the fetched chunks relevant?</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="info">context recall: did they include every needed fact?</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="warning">faithfulness: is every claim backed by the chunks?</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="warning">answer relevance: does it answer the question?</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="accent">the weak metric points to the part to fix</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Score the retriever and the generator separately',
  steps: [
    { caption: 'A RAG system has two halves. The **retriever** fetched four chunks for this question; the **generator** wrote an answer from them. The answer is wrong somewhere. Which half failed?', duration: 11000 },
    { caption: '**Context precision**: of the chunks retrieved, how many are relevant? Two of four are about returns; two are noise. Precision is 0.5. Noise wastes context and can distract the model.', duration: 11500 },
    { caption: '**Context recall**: of the facts a correct answer needs, how many reached the model? A reference answer lists two. The 30-day rule is in a chunk; the free-shipping rule is in none. Recall is 0.5, so no model could answer fully.', duration: 13000 },
    {
      caption: '**Faithfulness**: split the answer into claims and check each against the chunks. “30 days” is supported. “Costs $5” appears in no chunk: the model made it up. Faithfulness is 0.5.',
      checkpoint: {
        prompt: 'The answer says return shipping costs $5, but no retrieved chunk says that. Which metric drops?',
        options: ['Context precision', 'Faithfulness', 'Answer relevance'],
        answer: 1,
        explanation: 'Faithfulness checks each claim of the answer against the retrieved context. An unsupported claim lowers it, whatever the chunks contain.',
      },
      duration: 13000,
    },
    { caption: '**Answer relevance**: does the answer address the question asked? This one covers both parts, so it scores high. A reply that only quoted store hours would be faithful to a chunk, yet useless.', duration: 12000 },
    { caption: 'Read the scoreboard by halves. Weak retriever scores: fix chunking, the search, or how many chunks you fetch. Good context but weak faithfulness: tell the model to answer only from the context and to say when the answer is missing.', duration: 13500 },
    { caption: 'In practice a **judge model**, an LLM asked to grade, splits answers into claims and checks them. Faithfulness and relevance need no reference answer. Context recall does: a person must say which facts were required. Spot-check the judge against human labels.', duration: 14000 },
    { caption: 'Interview answer: evaluate retrieval and generation separately. Context precision and recall show whether the right chunks were fetched; faithfulness shows whether every claim is backed by them, and answer relevance whether it answers the question.', duration: 12500 },
  ],
  Scene,
});
