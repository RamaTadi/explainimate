'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   documents and chunks info · the question accent · the vector store ink
 *   the generated answer success · failure points danger · data in flight warning
 * The handbook, vectors and scores are illustrative.
 */

interface Stage { id: string; label: string; x: number; step: number; fail: string }
const TOP_Y = 250;
const BOT_Y = 450;
const TOP: readonly Stage[] = [
  { id: 'files', label: 'files', x: 105, step: 0, fail: '' },
  { id: 'load', label: 'load', x: 265, step: 1, fail: 'messy text' },
  { id: 'chunk', label: 'chunk', x: 425, step: 2, fail: 'ideas cut in half' },
  { id: 'embed', label: 'embed', x: 585, step: 3, fail: 'weak model' },
];
const BOT: readonly Stage[] = [
  { id: 'q', label: 'question', x: 105, step: 0, fail: '' },
  { id: 'qembed', label: 'embed', x: 265, step: 5, fail: 'other model' },
  { id: 'retrieve', label: 'top-k', x: 425, step: 6, fail: 'k too small' },
  { id: 'prompt', label: 'prompt', x: 585, step: 7, fail: 'context ignored' },
  { id: 'llm', label: 'LLM', x: 745, step: 7, fail: '' },
];
const STORE: [number, number] = [910, 350];

const CHUNKS = ['c1 Welcome', 'c2 Leave', 'c3 Laptops', 'c4 Travel', 'c5 Carry-over'];
const TOPK = [
  ['1', 'c2', 'Leave: new staff get 18 days', '0.83'],
  ['2', 'c5', 'Unused days carry over', '0.71'],
  ['3', 'c1', 'Welcome to ACME', '0.64'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = c.during(0, 8);
  const toneOf = (st: Stage, lane: 'top' | 'bot'): Tone => {
    if (st.id === 'q') return 'accent';
    if (st.id === 'llm') return 'ink';
    return lane === 'top' ? 'info' : 'accent';
  };
  const lit = (st: Stage) => s === st.step && s > 0;
  const dim = (st: Stage) => s > 0 && s < 8 && !lit(st) && !(s === 7 && st.id === 'llm');

  return (
    <>
      <SceneTitle sub="index once, then answer every question">The RAG pipeline</SceneTitle>

      <Swimlane x={30} y={150} w={790} h={180} title="1. Index (ahead of time)" tone="info" active={c.during(1, 4)} show={lanes} />
      <Swimlane x={30} y={350} w={790} h={180} title="2. Query (every question)" tone="accent" active={c.during(5, 7)} show={lanes} delay={0.2} />

      {/* index lane */}
      {TOP.map((st, i) => (
        <Fragment key={st.id}>
          <Box x={st.x} y={TOP_Y} w={140} h={64} label={st.label} labelSize="sm" tone={toneOf(st, 'top')} fill="soft" glow={lit(st)} glowTone="info" show={lanes} opacity={dim(st) ? 0.35 : 1} />
          {i < TOP.length - 1 && <Arrow from={[st.x + 72, TOP_Y]} to={[TOP[i + 1]!.x - 72, TOP_Y]} tone="faint" show={lanes} />}
          <Label x={st.x} y={TOP_Y + 52} size="xs" tone="danger" show={s === 8 && st.fail !== ''} delay={i * 0.2}>{st.fail}</Label>
        </Fragment>
      ))}
      <Arrow from={[657, TOP_Y]} to={[STORE[0] - 72, TOP_Y]} tone="faint" show={lanes} />

      {/* the vector store bridges both phases */}
      <Box x={STORE[0]} y={STORE[1]} w={140} h={300} label="vector" sub="store" labelSize="sm" tone="ink" fill="surface" glow={s === 4 || s === 6} glowTone="warning" show={lanes} />

      {/* query lane */}
      {BOT.map((st, i) => (
        <Fragment key={st.id}>
          <Box x={st.x} y={BOT_Y} w={140} h={64} label={st.label} labelSize="sm" tone={toneOf(st, 'bot')} fill="soft" glow={lit(st)} glowTone="accent" show={lanes} opacity={dim(st) ? 0.35 : 1} />
          {i < BOT.length - 1 && <Arrow from={[st.x + 72, BOT_Y]} to={[BOT[i + 1]!.x - 72, BOT_Y]} tone="faint" show={lanes} />}
          <Label x={st.x} y={BOT_Y + 52} size="xs" tone="danger" show={s === 8 && st.fail !== ''} delay={0.8 + i * 0.2}>{st.fail}</Label>
        </Fragment>
      ))}
      <Arrow from={[425, BOT_Y - 34]} to={[STORE[0] - 72, 410]} tone="faint" dashed bend={-0.15} show={lanes} label="search" labelSize="xs" />

      {/* overview motion */}
      {s === 0 && <Travel key="doc0" path={[[105, TOP_Y], [STORE[0], TOP_Y]]} tone="info" label="doc" w={64} duration={2.4} delay={0.4} absorb />}
      {s === 0 && <Travel key="q0" path={[[105, BOT_Y], [425, BOT_Y], [STORE[0] - 72, 410]]} tone="accent" label="q" w={44} duration={1.8} delay={3} absorb />}

      {/* step details, below the lanes */}
      <Label x={60} y={600} anchor="start" size="sm" mono show={s === 1}>handbook.pdf  →  &quot;Leave policy. New staff get 18 days...&quot;</Label>
      <Label x={60} y={660} anchor="start" size="sm" tone="muted" show={s === 1} delay={0.5}>clean text + metadata: source, page</Label>
      {s === 1 && <Travel key="load" path={[[105, TOP_Y], [265, TOP_Y]]} tone="info" label="pdf" w={60} duration={0.8} absorb />}

      {CHUNKS.map((t, i) => (
        <Box key={t} x={130 + i * 185} y={630} w={170} h={64} label={t} labelSize="xs" tone="info" fill="soft" show={s === 2} delay={0.3 + i * 0.15} />
      ))}

      <Box x={200} y={630} w={260} h={64} label="c2 Leave: 18 days" labelSize="sm" tone="info" fill="soft" show={s === 3} />
      <Arrow from={[340, 630]} to={[440, 630]} tone="faint" show={s === 3} delay={0.4} />
      <Cells values={['0.12', '-0.40', '0.88', '...']} x={480} y={630} cell={96} indices={false} label="vector (illustrative)" show={s === 3} delay={0.7} />

      <Table columns={['id', 'vector', 'text', 'source']} rows={[['c2', '[0.12, -0.40, ...]', 'Leave: 18 days', 'p. 3']]} x={60} y={590} colW={[80, 310, 260, 120]} rowH={48} label="one record per chunk" show={s === 4} />
      {s === 4 && <Travel key="store" path={[[585, TOP_Y], [STORE[0] - 72, TOP_Y]]} tone="warning" label="5 vectors" w={110} duration={1} absorb />}

      <Label x={60} y={600} anchor="start" size="sm" tone="accent" show={s === 5}>&quot;How many vacation days do new staff get?&quot;</Label>
      <Cells values={['0.10', '-0.35', '0.91', '...']} x={60} y={672} cell={96} indices={false} show={s === 5} delay={0.6} />
      <Label x={520} y={672} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 5} delay={0.9}>same embedding model as the chunks</Label>
      {s === 5 && <Travel key="qe" path={[[105, BOT_Y], [265, BOT_Y]]} tone="accent" label="q" w={44} duration={0.8} absorb />}

      {s === 6 && <Travel key="ret" path={[[STORE[0] - 72, 410], [425, BOT_Y - 34]]} tone="warning" label="top-3" w={84} duration={1.1} delay={0.2} absorb />}
      <Table columns={['rank', 'id', 'text', 'score']} rows={TOPK} x={60} y={570} colW={[90, 80, 470, 110]} rowH={44} highlightRows={{ 0: 'warning' }} show={s === 6} delay={1} />

      <Label x={60} y={590} anchor="start" size="sm" tone="muted" show={s === 7}>Answer only from the context. [1] Leave... [2] ... Question: ...</Label>
      {s === 7 && <Travel key="gen" path={[[585, BOT_Y], [745, BOT_Y]]} tone="warning" label="prompt" w={96} duration={0.9} delay={0.3} absorb />}
      <Box x={420} y={665} w={700} h={64} label={'"New staff get 18 vacation days [1]."'} labelSize="sm" tone="success" fill="soft" glow glowTone="success" show={s === 7} delay={1.3} />

      <Label x={420} y={640} size="sm" tone="muted" wrap={760} show={s === 8} delay={2}>Debug stage by stage: first, was the right chunk retrieved?</Label>

      {/* code */}
      <CodeBlock
        x={60}
        y={190}
        w={880}
        code={'# indexing: once, ahead of time\nchunks = chunk(load("handbook.pdf"))\nstore.add([embed(c) for c in chunks], chunks)\n\n# querying: for every question\ntop = store.search(embed(question), k=3)\nanswer = llm(build_prompt(top, question))'}
        highlight={[2, 3, 6, 7]}
        show={s === 9}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 9} delay={0.5}>each function stands for one stage of the diagram</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(10)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(10)}>Index once, query every time</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(10)} delay={0.2}>
        Load, chunk, embed, store ahead of time. Per question: embed it with the same model, retrieve the top-k chunks, build the prompt, generate with citations.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two phases',
  steps: [
    { caption: 'A RAG system has two phases. **Indexing** runs ahead of time and fills a vector store from your documents. **Querying** runs for every question and reads from that store.', duration: 12000 },
    { caption: '**Load**: read each PDF, web page or file into clean text. Keep metadata, such as the source file and page, so answers can cite where a fact came from.', duration: 11000 },
    { caption: '**Chunk**: split the text into small passages called **chunks**, each about one topic. A handbook becomes a few hundred chunks; here, five.', duration: 10000 },
    { caption: '**Embed**: run every chunk through an embedding model. Each chunk becomes a vector that captures its meaning (numbers illustrative).', duration: 10000 },
    { caption: '**Store**: save each vector with its id, its text and its metadata in a **vector database**, a store built to find the nearest vectors quickly. Indexing is done; re-run it when documents change.', duration: 12500 },
    {
      caption: 'A question arrives. It is embedded with the **same** embedding model as the chunks. A different model would put it in a different space, and the distances would mean nothing.',
      checkpoint: {
        prompt: 'Which model should turn the question into a vector?',
        options: ['The same embedding model used for the chunks', 'The LLM that writes the answer', 'Any embedding model; they are interchangeable'],
        answer: 0,
        explanation: 'Distances only mean something inside one embedding space, so question and chunks must come from the same embedding model.',
      },
      duration: 12500,
    },
    { caption: '**Retrieve**: the store returns the **top-k** chunks, the k vectors nearest to the question vector. With k = 3, the leave-policy chunk ranks first (scores illustrative).', duration: 11500 },
    { caption: '**Build the prompt and generate**: an instruction to answer from the context, the numbered chunks, then the question. The LLM answers and cites chunk [1].', duration: 11500 },
    { caption: 'Every stage is a knob and a failure point: messy text, chunks that cut ideas in half, a weak or mismatched embedding model, a k too small, a prompt the model ignores. When an answer is wrong, check retrieval first.', duration: 14500 },
    { caption: 'In code, each line is one stage. The expensive part, embedding every chunk, runs once; each question costs one small embedding, one search and one LLM call.', duration: 11000 },
    { caption: 'Interview answer: indexing loads, chunks, embeds and stores the documents ahead of time. Querying embeds the question with the same model, retrieves the top-k nearest chunks, builds the prompt and generates an answer with citations.', duration: 13500 },
  ],
  Scene,
});
