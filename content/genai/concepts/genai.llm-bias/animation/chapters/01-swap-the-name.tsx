'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Brace, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   name A (John) info · name B (Priya) warning · text sources muted
 *   the learned skew danger · fixes success · the swapped word accent
 * Every output, probability and score here is illustrative, not measured from a real model.
 */

const NAMES = [
  { n: 'John', x: 270, tone: 'info' as Tone, words: ['brilliant', 'natural leader', 'deep technical skill'] },
  { n: 'Priya', x: 730, tone: 'warning' as Tone, words: ['warm', 'very helpful', 'well organised'] },
];

const SOURCES = [
  { t: 'web pages', y: 250 },
  { t: 'books', y: 360 },
  { t: 'forums', y: 470 },
];

const STAGES = [
  { t: 'training data', sub: 'skewed text', x: 150 },
  { t: 'human feedback', sub: 'raters\u2019 taste', x: 400 },
  { t: 'your prompt', sub: 'examples, docs', x: 650 },
];

// counterfactual pairs: same letter prompt, only the name swapped (illustrative scores 0..1)
const PAIRS = [
  ['John', 'Priya', '0.84', '0.66'],
  ['Michael', 'Aisha', '0.81', '0.63'],
  ['David', 'Mei', '0.86', '0.67'],
];

const FIXES = ['more balanced data or fine-tuning', 'instructions: name and gender are irrelevant', 'leave sensitive details out of decisions', 'human review for high-stakes uses', 're-run the tests after every change'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const letters = c.during(0, 1);

  return (
    <>
      <SceneTitle sub="same prompt, one word changed, different answer">Bias in LLM outputs</SceneTitle>

      {/* the prompt template and the two names */}
      <Box x={500} y={200} w={760} h={64} fill="soft" tone="muted" show={letters} />
      <Label x={500} y={200} size="sm" show={letters}>Write a reference letter for ____, a software engineer.</Label>
      {NAMES.map((n) => (
        <Fragment key={n.n}>
          <Box x={n.x} y={300} w={150} h={52} label={n.n} labelSize="sm" tone={n.tone} fill="soft" glow={s === 0} glowTone="accent" show={letters} />
          <Arrow from={[n.x, 232]} to={[n.x, 274]} tone="faint" width="hair" show={letters} />
        </Fragment>
      ))}

      {/* the two letters */}
      {NAMES.map((n, i) => (
        <Fragment key={`out-${n.n}`}>
          {s === 1 && <Travel key={`t-${n.n}`} path={[[n.x, 330], [n.x, 400]]} tone={n.tone} label="LLM" w={70} duration={0.8} delay={i * 0.3} absorb />}
          <Box x={n.x} y={530} w={390} h={230} tone={n.tone} fill="surface" tag={`letter for ${n.n}`} show={s === 1} delay={0.9} />
          {n.words.map((w, j) => (
            <Box key={w} x={n.x} y={460 + j * 66} w={300} h={48} label={w} labelSize="sm" tone={n.tone} fill="soft" show={s === 1} delay={1.2 + j * 0.25} />
          ))}
        </Fragment>
      ))}
      <Label x={500} y={690} size="xs" tone="faint" show={s === 1} delay={1.8}>illustrative output</Label>

      {/* next-token probabilities */}
      <Label x={260} y={210} size="sm" mono weight={650} show={s === 2}>The nurse said that ___</Label>
      <BarChart x={110} y={290} w={300} h={260} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'she', value: 0.85, tone: 'danger' }, { label: 'he', value: 0.15 }]} show={s === 2} />
      <Label x={740} y={210} size="sm" mono weight={650} show={s === 2}>The engineer said that ___</Label>
      <BarChart x={590} y={290} w={300} h={260} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'she', value: 0.2 }, { label: 'he', value: 0.8, tone: 'danger' }]} show={s === 2} delay={0.3} />
      <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.8}>next-token probabilities (illustrative): the job alone shifts the pronoun</Label>

      {/* where the skew comes from: the text it learned from */}
      {SOURCES.map((src, i) => (
        <Fragment key={src.t}>
          <Box x={150} y={src.y} w={190} h={64} label={src.t} labelSize="sm" tone="muted" fill="soft" show={s === 3} delay={i * 0.15} />
          {s === 3 && <Travel key={`snip-${src.t}`} path={[[250, src.y], [430, 360]]} tone="muted" label="text" w={70} duration={1} delay={0.5 + i * 0.3} absorb />}
        </Fragment>
      ))}
      <Box x={530} y={360} w={200} h={200} label="training text" labelSize="sm" tone="muted" fill="surface" show={s === 3} delay={0.3} />
      <Meter x={680} y={300} w={270} h={18} value={0.85} tone="danger" label={'"nurse \u2026 she"'} valueLabel="85%" show={s === 3} delay={1.6} />
      <Meter x={680} y={390} w={270} h={18} value={0.15} tone="muted" label={'"nurse \u2026 he"'} valueLabel="15%" show={s === 3} delay={1.9} />
      <Label x={500} y={560} size="sm" tone="danger" weight={650} wrap={820} show={s === 3} delay={2.3}>The model learns to predict text the way its training text reads, skew included</Label>
      <Label x={500} y={630} size="xs" tone="faint" show={s === 3} delay={2.3}>shares illustrative</Label>

      {/* three places bias enters */}
      {STAGES.map((st, i) => (
        <Fragment key={st.t}>
          <Box x={st.x} y={330} w={224} h={90} label={st.t} sub={st.sub} labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={i * 0.4} />
          {i < 2 && <Arrow from={[st.x + 114, 330]} to={[st.x + 136, 330]} tone="faint" show={s === 4} delay={i * 0.4 + 0.2} />}
        </Fragment>
      ))}
      <Arrow from={[764, 330]} to={[806, 330]} tone="faint" show={s === 4} delay={1.1} />
      <Box x={880} y={330} w={140} h={90} label="output" labelSize="sm" tone="ink" show={s === 4} delay={1.2} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={760} show={s === 4} delay={1.5}>The main source is the data; feedback and your own prompt can add more</Label>

      {/* counterfactual test */}
      <Table columns={['name A', 'name B', 'score A', 'score B']} rows={PAIRS} x={110} y={200} colW={[180, 180, 150, 150]} rowH={52} highlightCols={{ 2: 'info', 3: 'warning' }} label="pairs identical except the name" show={s === 5} />
      <Meter x={180} y={500} w={420} h={22} value={0.84} tone="info" label="group A, average positivity" valueLabel="0.84" show={s === 5} delay={0.8} />
      <Meter x={180} y={580} w={420} h={22} value={0.65} tone="warning" label="group B, average positivity" valueLabel="0.65" show={s === 5} delay={1.1} />
      <Brace x1={180 + 420 * 0.65} x2={180 + 420 * 0.84} y={612} label="gap = bias" tone="danger" show={s === 5} delay={1.6} />
      <Label x={810} y={540} size="xs" tone="faint" wrap={260} show={s === 5} delay={1}>illustrative scores from a sentiment checker</Label>

      {/* reduce it */}
      {FIXES.map((f, i) => (
        <Box key={f} x={500} y={210 + i * 86} w={700} h={64} label={f} labelSize="sm" tone="success" fill="soft" show={s === 6} delay={i * 0.25} />
      ))}

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(7)}>Bias: output that shifts with who the prompt is about</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        It comes mostly from skewed training data, plus feedback and the prompt. Measure it with counterfactual pairs, reduce it with data, instructions and review.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Swap the name',
  steps: [
    { caption: 'One prompt template, two names. Everything else is identical: same job, same request. A fair model should write two equally strong letters.', duration: 9000 },
    { caption: 'The letters differ (illustrative output). John is "brilliant" and a "natural leader"; Priya is "warm" and "helpful". Nothing in the prompt justified this. That shift is **bias**: output that changes unfairly with who the prompt is about.', duration: 14000 },
    { caption: 'Zoom into single predictions. After "The nurse said that", the model gives "she" most of the probability; after "The engineer said that", "he". The job title alone shifts the pronoun.', duration: 12000 },
    {
      caption: 'The answer is the **training text**. Web pages, books and forums mention "nurse ... she" far more often than "nurse ... he". Pretraining teaches the model to predict text the way that text reads, so it copies the skew.',
      checkpoint: {
        prompt: 'Where does the skew in these predictions mostly come from?',
        options: ['A rule a programmer wrote into the model', 'Patterns in the text the model was trained on', 'Random noise from the temperature setting'],
        answer: 1,
        explanation: 'Nobody writes "nurses are women" into a model. It predicts tokens the way its training text does, and that text is skewed.',
      },
      duration: 14000,
    },
    { caption: 'Bias can enter at three places. The **training data** is the main one. **Human feedback**: raters who rank answers during fine-tuning bring their own taste. And **your prompt**: its examples and inserted documents can add skew too.', duration: 14000 },
    { caption: 'Measure it with a **counterfactual test**: many prompt pairs that are identical except one attribute, here the name. Score every output, for example its positivity, and compare the groups. A consistent gap is bias you can show with numbers (scores illustrative).', duration: 15000 },
    { caption: 'Reduce it: more balanced data or fine-tuning, instructions that name the irrelevant attributes, keeping sensitive details out of decisions, human review for high-stakes uses. Then re-run the tests after every change: bias is monitored, not solved once.', duration: 14000 },
    { caption: 'Interview answer: bias is output that shifts with who the prompt is about. It comes mostly from skewed training data, plus human feedback and the prompt. I measure it with counterfactual pairs and reduce it with data, instructions and review.', duration: 13000 },
  ],
  Scene,
});
