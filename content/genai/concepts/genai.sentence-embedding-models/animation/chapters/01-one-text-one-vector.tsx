'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Label, Matrix, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input text ink · the embedding model info · token vectors muted · the pooled text vector accent
 *   travel texts warning · cooking success · sport muted · chat model output danger
 * Token vectors and map positions are illustrative; the average is computed below.
 */

const TOKENS = ['a', 'budget', 'trip', 'to', 'Rome'];
const TOKVECS: readonly (readonly number[])[] = [
  [0.1, 0.4, -0.2, 0.3],
  [0.9, -0.1, 0.2, 0.5],
  [0.7, 0.3, 0.6, -0.1],
  [-0.1, 0.2, 0.1, 0.0],
  [0.8, 0.6, 0.5, 0.2],
];
const MEAN = TOKVECS[0]!.map((_, j) => TOKVECS.reduce((s, r) => s + r[j]!, 0) / TOKVECS.length); // [0.48, 0.28, 0.24, 0.18]
const f1 = (v: number | string) => (typeof v === 'number' ? v.toFixed(1) : v);
const f2 = (v: number | string) => (typeof v === 'number' ? v.toFixed(2) : v);

type Pt = readonly [number, number];
const DOCS: readonly { t: string; p: Pt; tone: Tone }[] = [
  { t: 'cheap flights to Rome', p: [7.4, 7.0], tone: 'warning' },
  { t: 'Paris hotel deals', p: [8.0, 5.6], tone: 'warning' },
  { t: 'how to bake bread', p: [1.6, 3.0], tone: 'success' },
  { t: 'easy pasta recipe', p: [2.6, 1.8], tone: 'success' },
  { t: 'marathon training', p: [1.4, 7.4], tone: 'muted' },
  { t: 'football results', p: [2.4, 6.2], tone: 'muted' },
];
const NEW_DOC: Pt = [6.6, 6.1];
const sx = (x: number) => 80 + x * 70;
const sy = (y: number) => 690 - y * 56;

const MODEL: [number, number] = [380, 330];
const MX = 540;
const MY = 180;
const CELL = 76;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = c.during(0, 2);
  const vecs = c.during(1, 2);
  const map = c.during(4, 5);

  return (
    <>
      <SceneTitle sub="any length of text in, one fixed-size vector out">Text embedding models</SceneTitle>

      {/* input tokens */}
      <Label x={110} y={170} size="sm" tone="muted" show={pipe}>input text</Label>
      {pipe && TOKENS.map((t, i) => <Box key={t} x={110} y={220 + i * CELL} w={130} h={50} label={t} labelSize="sm" tone="ink" fill="surface" delay={i * 0.08} />)}
      <Box x={MODEL[0]} y={MODEL[1]} w={170} h={120} label="embedding" sub="model" labelSize="sm" tone="info" fill="soft" show={pipe} glow={s === 1} glowTone="info" />
      {pipe && TOKENS.map((_, i) => <Arrow key={i} from={[178, 220 + i * CELL]} to={[MODEL[0] - 88, MODEL[1] - 40 + i * 20]} tone="faint" width="hair" />)}
      {s === 1 && TOKENS.map((_, i) => <Travel key={i} path={[[MODEL[0] + 85, MODEL[1]], [MX - 14, MY + i * CELL + CELL / 2]]} tone="info" w={18} h={18} delay={0.4 + i * 0.2} duration={0.8} absorb />)}

      {/* token vectors */}
      <Matrix data={TOKVECS} x={MX} y={MY} cell={CELL} format={f1} label="one vector per token" show={vecs} delay={s === 1 ? 1.2 : 0} />
      {vecs && TOKENS.map((t, i) => <Label key={t} x={MX + 4 * CELL + 18} y={MY + i * CELL + CELL / 2} anchor="start" size="xs" mono tone="faint">{t}</Label>)}

      {/* pooling */}
      <Arrow from={[MX + 2 * CELL, MY + 5 * CELL + 6]} to={[MX + 2 * CELL, MY + 5 * CELL + 60]} tone="accent" label="average each column" labelOffset={-110} show={s === 2} delay={0.3} />
      <Matrix data={[MEAN]} x={MX} y={MY + 5 * CELL + 70} cell={CELL} format={f2} colHighlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} show={s === 2} delay={0.9} />
      <Label x={MX + 4 * CELL + 18} y={MY + 5 * CELL + 70 + CELL / 2} anchor="start" size="sm" weight={650} tone="accent" show={s === 2} delay={1.2}>the text</Label>

      {/* fixed size */}
      {s === 3 && (
        <>
          <Label x={60} y={200} anchor="start" size="sm" weight={650}>a 4-word query</Label>
          <Box x={500} y={250} w={880} h={50} label="cheap flights to Rome" labelSize="sm" tone="ink" fill="surface" />
          <Cells values={Array.from({ length: 12 }, () => '')} x={60} y={320} cell={30} gap={6} indices={false} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, 'accent' as Tone]))} delay={0.4} />
          <Label x={500} y={320} anchor="start" size="sm" mono tone="accent" delay={0.6}>… 1536 numbers</Label>
          <Label x={60} y={420} anchor="start" size="sm" weight={650} delay={0.8}>a long paragraph</Label>
          <Box x={500} y={500} w={880} h={100} label="Our budget trip to Rome: cheap flights, a hostel near" sub="the station, street food every night and free museums on Sunday…" labelSize="sm" tone="ink" fill="surface" delay={0.8} />
          <Cells values={Array.from({ length: 12 }, () => '')} x={60} y={600} cell={30} gap={6} indices={false} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, 'accent' as Tone]))} delay={1.2} />
          <Label x={500} y={600} anchor="start" size="sm" mono tone="accent" delay={1.4}>… 1536 numbers</Label>
          <Label x={500} y={690} size="sm" tone="muted" delay={1.8}>same length, so any two texts can be compared</Label>
        </>
      )}

      {/* map */}
      {map &&
        DOCS.map((d) => (
          <Fragment key={d.t}>
            <Box x={sx(d.p[0])} y={sy(d.p[1])} w={18} h={18} radius={9} fill="solid" tone={d.tone} />
            <Label x={sx(d.p[0]) + 16} y={sy(d.p[1]) - 16} anchor="start" size="sm" tone={d.tone}>{d.t}</Label>
          </Fragment>
        ))}
      <Box x={sx(NEW_DOC[0])} y={sy(NEW_DOC[1])} w={26} h={26} radius={13} fill="solid" tone="accent" glow show={s === 5} delay={1.1} />
      {s === 5 && <Travel path={[[560, 200], [sx(NEW_DOC[0]), sy(NEW_DOC[1])]]} tone="accent" label="trip paragraph" delay={0.2} duration={1} absorb />}
      <Label x={sx(NEW_DOC[0]) - 20} y={sy(NEW_DOC[1]) + 30} anchor="end" size="sm" weight={650} tone="accent" show={s === 5} delay={1.2}>the trip paragraph</Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 4}>trained on pairs that belong together: a question and its answer land close</Label>

      {/* embedding vs chat model */}
      {s === 6 &&
        [
          { y: 260, model: 'embedding model', out: '[0.48, 0.28, …]', outSub: 'one vector', tone: 'accent' as Tone, use: 'search, clustering, RAG retrieval' },
          { y: 470, model: 'chat model', out: 'Rome on a budget…', outSub: 'text, token by token', tone: 'danger' as Tone, use: 'answers, summaries, drafts' },
        ].map((r, i) => (
          <Fragment key={r.model}>
            <Box x={150} y={r.y} w={200} h={70} label="your text" labelSize="sm" tone="ink" fill="surface" delay={i * 0.6} />
            <Arrow from={[252, r.y]} to={[338, r.y]} tone="faint" delay={i * 0.6} />
            <Box x={450} y={r.y} w={236} h={90} label={r.model} labelSize="sm" tone="info" fill="soft" delay={i * 0.6 + 0.2} />
            <Arrow from={[562, r.y]} to={[648, r.y]} tone="faint" delay={i * 0.6 + 0.4} />
            <Box x={790} y={r.y} w={280} h={90} label={r.out} sub={r.outSub} mono labelSize="sm" tone={r.tone} fill="soft" delay={i * 0.6 + 0.5} />
            <Label x={790} y={r.y + 70} size="xs" tone="muted" delay={i * 0.6 + 0.7}>{r.use}</Label>
          </Fragment>
        ))}
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.6}>
        Embed queries and documents with the same model. Split texts longer than its input limit into chunks.
      </Label>

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        Token vectors, pooled into one fixed-size vector
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        The dimension is how many numbers it has, the same for every text. An embedding model outputs a vector for comparing, not text.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One text, one vector',
  steps: [
    { caption: 'Search and RAG need one vector per text, not one per token. How do you turn a whole sentence or paragraph into a single vector? With a **text embedding model**, usually a transformer like an LLM.', duration: 11500 },
    { caption: 'First, the model reads all the tokens together and outputs a **contextual vector** for each one: a vector shaped by the words around it. Here 4 numbers per token, so we can read them.', duration: 11500 },
    { caption: 'Then it **pools** them into one vector. The simplest way: average each column. `a budget trip to Rome` becomes [0.48, 0.28, 0.24, 0.18]. Some models instead keep the vector of one special summary token.', duration: 13000 },
    { caption: 'The output always has the same length, called the **dimension**. "1536 dimensions" means every text becomes exactly 1536 numbers, a 4-word query or a whole paragraph. That is what makes any two texts comparable.', duration: 13000 },
    { caption: 'The model is trained on pairs of texts that belong together, such as a question and its answer, so their vectors land close. Here are some stored texts on the map: travel, cooking and sport.', duration: 11000 },
    {
      caption: 'The budget-trip paragraph lands among the travel texts, right next to "cheap flights to Rome", even though they share only a few words. Its whole meaning, not its length, decides where it goes.',
      checkpoint: {
        prompt: 'Where will the paragraph about a budget trip to Rome land on this map?',
        options: ['Near "cheap flights to Rome"', 'Near "easy pasta recipe"', 'Far from everything, because it is long'],
        answer: 0,
        explanation: 'Texts with similar meaning get nearby vectors; length does not matter because every text becomes the same number of numbers.',
      },
      duration: 12000,
    },
    { caption: 'An embedding model is not a chat model. A **chat model** generates text, token by token. An **embedding model** generates no text: one pass in, one vector out, used for search, clustering and RAG retrieval.', duration: 12500 },
    { caption: 'Interview answer: a text embedding model computes a contextual vector per token and pools them, often by averaging, into one fixed-size vector. Its dimension is that vector\'s length, the same for every text. It outputs a vector for comparison, not text.', duration: 13000 },
  ],
  Scene,
});
