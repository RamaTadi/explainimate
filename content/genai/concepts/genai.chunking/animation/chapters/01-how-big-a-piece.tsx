'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, LineChart, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the document ink · chunks info · the question accent
 *   too small warning · too large danger · about right success
 * Similarity scores and the size curve are illustrative; the chunker output is real.
 */

const TOPICS = ['Leave policy', 'Pensions', 'Laptops', 'Travel', 'Expenses'];
const DOC_X = 200;
const topicY = (i: number) => 220 + i * 92;

const SIZES: readonly { key: string; text: string; tone: Tone; score: number; note: string }[] = [
  { key: 'small', text: '"It is 18 days."', tone: 'warning', score: 0.38, note: 'too small: what is 18 days?' },
  { key: 'large', text: 'leave + pensions + laptops', tone: 'danger', score: 0.52, note: 'too large: topics blended' },
  { key: 'right', text: 'the leave-policy paragraph', tone: 'success', score: 0.86, note: 'about right: one idea' },
];

// illustrative: share of test questions whose right chunk lands in the top results
const CURVE: readonly (readonly [number, number])[] = [
  [25, 0.55],
  [50, 0.72],
  [100, 0.83],
  [200, 0.86],
  [400, 0.75],
  [800, 0.6],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = c.at(1);
  const docView = c.during(0, 2);

  return (
    <>
      <SceneTitle sub="small enough to match, big enough to mean something">Chunking</SceneTitle>

      {/* the document, whole then split */}
      <Box x={DOC_X} y={404} w={260} h={470} tone="ink" fill="surface" tag="handbook (40 pages)" show={docView && !split} />
      {TOPICS.map((t, i) => (
        <Box
          key={t}
          x={split ? DOC_X - 60 + (i % 2) * 40 : DOC_X}
          y={topicY(i)}
          w={220}
          h={split ? 70 : 76}
          label={t}
          labelSize="sm"
          tone={split ? 'info' : 'ink'}
          fill={split ? 'soft' : 'none'}
          strokeWidth={split ? 'base' : 'hair'}
          show={docView}
        />
      ))}

      {/* one vector for the whole document */}
      <Arrow from={[340, 404]} to={[470, 404]} tone="faint" show={s === 0} delay={0.4} />
      <Box x={540} y={404} w={110} h={60} label="1 vector" labelSize="sm" tone="ink" fill="soft" show={s === 0} delay={0.6} />
      <Box x={770} y={220} w={390} h={64} label="vacation days for new staff?" labelSize="sm" tone="accent" fill="soft" show={c.during(0, 1)} />
      <Meter x={640} y={520} w={300} h={20} value={0.41} tone="danger" label="match" valueLabel="0.41" show={s === 0} delay={1} />
      <Label x={790} y={600} size="sm" tone="muted" wrap={320} show={s === 0} delay={1.4}>a blur of every topic matches nothing well</Label>

      {/* each chunk gets its own vector */}
      {TOPICS.map((t, i) => (
        <Fragment key={`v-${t}`}>
          <Arrow from={[DOC_X + 60 + (i % 2) * 40, topicY(i)]} to={[470, topicY(i)]} tone="faint" width="hair" show={s === 1} delay={0.5 + i * 0.12} />
          <Box x={500} y={topicY(i)} w={40} h={40} radius={20} tone={i === 0 ? 'success' : 'info'} fill="solid" show={s === 1} delay={0.7 + i * 0.12} />
        </Fragment>
      ))}
      <Meter x={640} y={520} w={300} h={20} value={0.86} tone="success" label="best chunk" valueLabel="0.86" show={s === 1} delay={1.5} />
      <Label x={790} y={670} size="xs" tone="faint" show={c.during(0, 1)} delay={1.6}>scores illustrative</Label>

      {/* why chunk */}
      {['one clear topic per vector', 'fits in the context window', 'answers cite an exact passage'].map((r, i) => (
        <Box key={r} x={700} y={260 + i * 120} w={460} h={80} label={r} labelSize="sm" tone="info" fill="soft" show={s === 2} delay={i * 0.3} />
      ))}

      {/* the simplest chunker */}
      <CodeBlock
        x={40}
        y={170}
        w={920}
        lineH={34}
        code={'def chunk_words(text, size):\n    words = text.split()\n    return [" ".join(words[i:i + size])\n            for i in range(0, len(words), size)]\n\ndoc = ("New staff get 18 vacation days. "\n       "Unused days carry over. "\n       "Laptops are issued on day one.")\nfor c in chunk_words(doc, 6):\n    print(c)'}
        highlight={[3, 4]}
        show={s === 3}
      />
      {['New staff get 18 vacation days.', 'Unused days carry over. Laptops are', 'issued on day one.'].map((ln, i) => (
        <Box key={ln} x={500} y={585 + i * 56} w={620} h={46} label={ln} labelSize="sm" mono tone={i === 0 ? 'info' : 'warning'} fill="soft" show={s === 3} delay={0.6 + i * 0.25} />
      ))}
      <Label x={820} y={641} anchor="start" size="xs" tone="warning" show={s === 3} delay={1.5}>{'sentence\ncut'}</Label>

      {/* sizes compared */}
      <Box x={500} y={195} w={460} h={56} label="vacation days for new staff?" labelSize="sm" tone="accent" fill="soft" show={c.during(4, 6)} />
      {SIZES.map((z, i) => {
        const visible = s === 6 || (s === 4 && i === 0) || (s === 5 && i <= 1);
        return (
          <Fragment key={z.key}>
            <Box x={240} y={320 + i * 130} w={380} h={80} label={z.text} labelSize="sm" tone={z.tone} fill="soft" show={visible && c.during(4, 6)} />
            <Meter x={480} y={322 + i * 130} w={440} h={20} value={z.score} tone={z.tone} label={z.note} valueLabel={z.score.toFixed(2)} show={visible && c.during(4, 6)} delay={0.4} />
          </Fragment>
        );
      })}
      <Label x={500} y={700} size="xs" tone="faint" show={c.during(4, 6)}>similarity scores illustrative</Label>

      {/* how to choose */}
      <LineChart
        x={140}
        y={220}
        w={560}
        h={360}
        xDomain={[0, 850]}
        yDomain={[0.4, 0.95]}
        xLabel="chunk size (tokens)"
        yLabel="right chunk found (illustrative)"
        series={[{ id: 'hit', points: CURVE, tone: 'success' }]}
        show={s === 7}
      />
      <Label x={180} y={640} anchor="start" size="sm" tone="warning" show={s === 7} delay={0.8}>too small</Label>
      <Label x={700} y={640} anchor="end" size="sm" tone="danger" show={s === 7} delay={0.8}>too large</Label>
      <Label x={850} y={380} size="sm" tone="muted" wrap={240} show={s === 7} delay={1.2}>the peak moves with your data: measure it</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(8)}>Chunk size is a trade-off you measure</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Too small loses context; too large blends topics into one vector and dilutes the match. Start near a paragraph, cut at natural boundaries, tune on real questions.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How big a piece?',
  steps: [
    { caption: 'Embed a whole 40-page handbook as one vector and it becomes a blur of every topic: leave, pensions, laptops, travel. The question "vacation days for new staff?" matches it only weakly (scores illustrative).', duration: 13000 },
    { caption: '**Chunking** splits the document into small passages, called **chunks**, and embeds each one separately. Now one vector is about leave, and the question matches it strongly.', duration: 11500 },
    { caption: 'Three reasons to chunk: each vector holds one clear topic, a few chunks fit in the context window, and an answer can cite the exact passage it used.', duration: 10500 },
    { caption: 'The simplest chunker cuts every N words. Run on three sentences with N = 6, the second cut lands mid-sentence: "Laptops are | issued on day one." Real chunkers prefer paragraph and sentence boundaries.', duration: 13500 },
    { caption: 'So how big should a chunk be? **Too small**: "It is 18 days." has lost its context. Its vector does not say what is 18 days, so it matches the question weakly, and the model could not use it anyway.', duration: 13500 },
    {
      caption: '**Too large**: one chunk covering leave, pensions and laptops gets one vector that **averages** all three. Its match is diluted, and it fills the prompt with text the model has to ignore.',
      checkpoint: {
        prompt: 'One chunk covers leave, pensions and laptops. How well does its single vector match "vacation days for new staff?"',
        options: ['Strongly: the answer is inside it', 'Weakly: its vector averages three topics', 'Not at all: it can never be retrieved'],
        answer: 1,
        explanation: 'The answer is in there, but the one vector is a blend, so the similarity drops and better-focused chunks can outrank it.',
      },
      duration: 13000,
    },
    { caption: '**About right**: one self-contained idea, often a paragraph or a few hundred tokens. The leave-policy paragraph keeps its context and its focus, and matches best.', duration: 11000 },
    { caption: 'There is no universal best size. Retrieval quality usually rises and then falls with chunk size, and the peak moves with your documents. Start near a paragraph, then measure on real questions with known answers (curve illustrative).', duration: 14000 },
    { caption: 'Interview answer: chunking splits documents into passages that are embedded and retrieved one by one. Too small loses context; too large blends topics and dilutes the match. Start near a paragraph, cut at natural boundaries and tune the size on real questions.', duration: 14000 },
  ],
  Scene,
});
