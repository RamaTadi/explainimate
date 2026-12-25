'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pipeline stages ink · the stage under suspicion danger · the right fact success
 *   other chunks info · the question accent · the checks in the debug flow warning
 * The handbook, ranks and numbers are illustrative.
 */

const STAGES = [
  { id: 'docs', label: 'documents', x: 110 },
  { id: 'chunks', label: 'chunks', x: 300 },
  { id: 'topk', label: 'top-k', x: 490 },
  { id: 'prompt', label: 'prompt', x: 680 },
  { id: 'answer', label: 'answer', x: 870 },
];
const SY = 220;

// which stage is lit red at which step (steps 1-4)
const RED: Record<number, string[]> = { 1: ['docs'], 2: ['chunks'], 3: ['topk'], 4: ['prompt', 'answer'] };

const CHECKS = [
  { q: 'Is the answer in the source documents?', no: 'content gap' },
  { q: 'Is it intact in one chunk?', no: 'loading / chunking' },
  { q: 'Is that chunk in the top-k?', no: 'retrieval miss' },
  { q: 'Does the answer match the chunk?', no: 'generation' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s <= 4;
  const red = RED[s] ?? [];

  return (
    <>
      <SceneTitle sub="find the stage that broke before fixing anything">Why RAG fails</SceneTitle>

      {/* pipeline */}
      {STAGES.map((st, i) => {
        const bad = red.includes(st.id);
        return (
          <Fragment key={st.id}>
            <Box x={st.x} y={SY} w={160} h={64} label={st.label} labelSize="sm" tone={bad ? 'danger' : 'ink'} fill={bad ? 'soft' : 'surface'} glow={bad} glowTone="danger" show={pipe} opacity={s >= 1 && !bad ? 0.4 : 1} />
            {i < STAGES.length - 1 && <Arrow from={[st.x + 82, SY]} to={[STAGES[i + 1]!.x - 82, SY]} tone="faint" show={pipe} />}
          </Fragment>
        );
      })}
      {s === 0 && <Travel key="run" path={[[110, SY], [870, SY]]} tone="accent" w={22} h={22} duration={2.2} delay={0.3} absorb />}

      {/* step 0: the symptom */}
      <Box x={500} y={370} w={640} h={60} label={'"How many vacation days do new staff get?"'} labelSize="sm" tone="accent" fill="soft" show={s === 0} delay={0.2} />
      <Box x={330} y={490} w={300} h={64} label={'bot: "15 days"'} labelSize="sm" tone="danger" fill="soft" show={s === 0} delay={2.4} />
      <Box x={670} y={490} w={300} h={64} label="handbook: 18 days" labelSize="sm" tone="success" fill="soft" show={s === 0} delay={2.8} />
      <Label x={500} y={610} size="md" weight={650} show={s === 0} delay={3.2}>Which stage broke?</Label>

      {/* 1: content gap */}
      <Label x={500} y={340} size="md" weight={650} tone="danger" show={s === 1}>1. Not in the documents</Label>
      {['handbook-2023.pdf', 'travel.pdf', 'it-setup.pdf'].map((f, i) => (
        <Box key={f} x={240 + i * 260} y={440} w={230} h={60} label={f} labelSize="xs" mono tone="info" fill="soft" show={s === 1} delay={0.3 + i * 0.2} />
      ))}
      <Label x={500} y={530} size="sm" tone="muted" wrap={860} show={s === 1} delay={1}>the current handbook was never loaded</Label>
      <Label x={500} y={600} size="sm" weight={650} tone="danger" wrap={860} show={s === 1} delay={1.4}>symptom: no chunk anywhere contains "18 days"</Label>
      <Label x={500} y={650} size="sm" tone="success" wrap={860} show={s === 1} delay={1.8}>fix: add the document; let the bot say "I don't know"</Label>

      {/* 2: chunking */}
      <Label x={500} y={340} size="md" weight={650} tone="danger" show={s === 2}>2. Broken by loading or chunking</Label>
      <Box x={330} y={440} w={300} h={64} label={'"…Leave for new staff:"'} labelSize="sm" tone="info" fill="soft" tag="chunk 41" show={s === 2} delay={0.3} />
      <Box x={670} y={440} w={300} h={64} label={'"18 days per year. …"'} labelSize="sm" tone="info" fill="soft" tag="chunk 42" show={s === 2} delay={0.5} />
      <Arrow from={[500, 400]} to={[500, 480]} head="none" dashed tone="danger" width="bold" show={s === 2} delay={0.8} />
      <Label x={500} y={530} size="sm" tone="muted" wrap={860} show={s === 2} delay={1}>a chunk boundary split the fact in two</Label>
      <Label x={500} y={600} size="sm" weight={650} tone="danger" wrap={860} show={s === 2} delay={1.4}>symptom: no single chunk holds the complete fact</Label>
      <Label x={500} y={650} size="sm" tone="success" wrap={860} show={s === 2} delay={1.8}>fix: better parsing, smarter boundaries, overlap</Label>

      {/* 3: retrieval miss */}
      <Label x={500} y={340} size="md" weight={650} tone="danger" show={s === 3}>3. Retrieval miss</Label>
      {[
        ['1', 'Welcome to ACME', 'info'],
        ['2', 'Holiday calendar', 'info'],
        ['3', 'Sick leave rules', 'info'],
        ['9', 'New staff get 18 vacation days', 'success'],
      ].map(([r, t, tone], i) => (
        <Fragment key={r}>
          <Box x={500} y={395 + i * 52 + (i === 3 ? 30 : 0)} w={520} h={44} label={`${r}. ${t}`} labelSize="xs" tone={tone as Tone} fill="soft" show={s === 3} delay={0.2 + i * 0.2} opacity={i === 3 ? 0.6 : 1} />
        </Fragment>
      ))}
      <Arrow from={[220, 525]} to={[780, 525]} head="none" dashed tone="warning" width="bold" show={s === 3} delay={1} />
      <Label x={800} y={525} anchor="start" size="xs" weight={650} tone="warning" show={s === 3} delay={1}>k = 3 cut</Label>
      <Label x={500} y={640} size="sm" weight={650} tone="danger" wrap={900} show={s === 3} delay={1.4}>symptom: retrieved chunks lack the fact, but the index has it</Label>
      <Label x={500} y={685} size="sm" tone="success" wrap={900} show={s === 3} delay={1.8}>fix: larger k, hybrid search, query rewriting, a reranker</Label>

      {/* 4: generation */}
      <Label x={500} y={340} size="md" weight={650} tone="danger" show={s === 4}>4. Context ignored or misread</Label>
      <Box x={300} y={450} w={420} h={110} tone="info" fill="soft" tag="prompt" show={s === 4} delay={0.3} />
      <Label x={110} y={420} anchor="start" size="xs" tone="muted" show={s === 4} delay={0.3}>[1] Welcome to ACME</Label>
      <Label x={110} y={452} anchor="start" size="xs" weight={650} tone="success" show={s === 4} delay={0.3}>[2] New staff get 18 vacation days</Label>
      <Label x={110} y={484} anchor="start" size="xs" tone="muted" show={s === 4} delay={0.3}>[3] … 9 more chunks</Label>
      <Arrow from={[514, 450]} to={[586, 450]} tone="faint" show={s === 4} delay={0.8} />
      <Box x={720} y={450} w={260} h={64} label={'"15 days"'} labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={1} />
      <Label x={500} y={600} size="sm" weight={650} tone="danger" wrap={900} show={s === 4} delay={1.4}>symptom: the answer contradicts a retrieved chunk</Label>
      <Label x={500} y={650} size="sm" tone="success" wrap={900} show={s === 4} delay={1.8}>fix: stricter prompt with citations, fewer and better chunks, a stronger model</Label>

      {/* debug flow */}
      {CHECKS.map((ch, i) => {
        const y = 200 + i * 115;
        return (
          <Fragment key={ch.q}>
            <Box x={330} y={y} w={540} h={70} label={ch.q} labelSize="sm" tone="warning" fill="soft" show={s === 5} delay={i * 0.4} />
            {i < CHECKS.length - 1 && <Arrow from={[330, y + 37]} to={[330, y + 78]} tone="success" label="yes" labelSize="xs" show={s === 5} delay={i * 0.4 + 0.2} />}
            <Arrow from={[602, y]} to={[700, y]} tone="danger" label="no" labelSize="xs" show={s === 5} delay={i * 0.4 + 0.2} />
            <Box x={830} y={y} w={250} h={60} label={ch.no} labelSize="sm" tone="danger" fill="soft" show={s === 5} delay={i * 0.4 + 0.3} />
          </Fragment>
        );
      })}
      <Label x={330} y={680} size="sm" weight={650} wrap={560} show={s === 5} delay={1.8}>Log the retrieved chunks for every question</Label>
      <Label x={830} y={680} size="xs" tone="muted" wrap={240} show={s === 5} delay={2}>top three: retrieval side</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(6)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(6)}>Read the retrieved chunks first</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(6)} delay={0.2}>
        If they lack the fact, it is retrieval-side: missing document, broken chunking or a retrieval miss. If they contain it and the answer is still wrong, it is generation: the model ignored or misread the context.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which stage broke?',
  steps: [
    { caption: 'A question runs through the pipeline: documents, chunks, top-k retrieval, prompt, answer. The bot says new staff get 15 vacation days; the handbook says 18. **Which stage broke?**', duration: 12000 },
    { caption: 'Stage 1, **not in the documents**: the current handbook was never loaded. No chunk anywhere contains the fact, so no amount of tuning can find it. The bot should say "I don\'t know"; instead it guessed.', duration: 13000 },
    { caption: 'Stage 2, **broken by loading or chunking**: the fact exists but a chunk boundary split "Leave for new staff:" from "18 days per year". Neither half matches the question well. Flattened tables cause the same problem.', duration: 13500 },
    { caption: 'Stage 3, **retrieval miss**: a good chunk exists, but it ranks 9th and only the top 3 are kept. The prompt never sees it.', duration: 10500 },
    {
      caption: 'Stage 4, **context ignored or misread**: the right chunk was in the prompt, among many others, yet the model answered 15, from its training memory or another passage. This is the only purely generation-side failure.',
      checkpoint: {
        prompt: 'The logged prompt contains "New staff get 18 vacation days", yet the bot answered 15. Which stage failed?',
        options: ['Retrieval', 'Chunking', 'Generation: the model ignored or misread the context'],
        answer: 2,
        explanation: 'Retrieval did its job: the fact reached the prompt. The model failed to use it, so fix the prompt, send fewer chunks or use a stronger model.',
      },
      duration: 14500,
    },
    { caption: 'Debug in order with four yes/no checks: is it in the documents, intact in one chunk, in the top-k, and does the answer match it? The first "no" names the stage. None of this works unless you **log the retrieved chunks**.', duration: 14500 },
    { caption: 'Interview answer: I look at the retrieved chunks first. If they lack the fact, it\'s retrieval-side: missing document, broken chunking, or a retrieval miss. If they contain it and the answer is still wrong, it\'s generation: the model ignored or misread the context.', duration: 14000 },
  ],
  Scene,
});
