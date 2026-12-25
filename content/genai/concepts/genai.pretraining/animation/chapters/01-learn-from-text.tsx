'use client';
import { Arrow, BarChart, Box, Cells, Counter, Label, LineChart, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input context info · the true next token (label) accent · model ink
 *   loss danger · weight updates flowing back info · improved result success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers (checked in Python, illustrative): logits [2.0, 1.5, 0.5, −1.0] for
 * floor/mat/sofa/moon → p = [0.53, 0.32, 0.12, 0.03]; true token mat; loss = −ln 0.32 = 1.13.
 * One illustrative step → p = [0.29, 0.59, 0.10, 0.02]; loss 0.53.
 */

const TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat', '.'];
const CELL = 104;
const GAP = 8;
const SX = 500 - (TOKENS.length * (CELL + GAP) - GAP) / 2;

const PAIRS = [
  ['The', 'cat'],
  ['The cat', 'sat'],
  ['The cat sat', 'on'],
  ['The cat sat on', 'the'],
  ['The cat sat on the', 'mat'],
];

const BEFORE = [0.53, 0.32, 0.12, 0.03];
const AFTER = [0.29, 0.59, 0.1, 0.02];
const NAMES = ['floor', 'mat', 'sofa', 'moon'];

// illustrative loss curve: falls fast, then slowly
const CURVE: [number, number][] = [
  [0, 10],
  [0.5, 6.5],
  [1, 4.8],
  [2, 3.7],
  [3, 3.2],
  [4, 2.95],
  [6, 2.7],
  [8, 2.55],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const strip = s <= 2;
  const pred = s >= 3 && s <= 4;
  const probs = s >= 4 ? AFTER : BEFORE;
  const card = s === 7;

  // which window is highlighted on the strip at step 1 (the last example)
  const hl: Record<number, Tone> = {};
  if (s >= 1 && strip) {
    for (let i = 0; i < 5; i++) hl[i] = 'info';
    hl[5] = 'accent';
  }

  return (
    <>
      <SceneTitle sub="predict the next token, measure the miss, nudge the weights">Pretraining</SceneTitle>

      {/* the text strip */}
      <Place show={strip}>
        <Cells values={TOKENS} x={SX} y={220} cell={CELL} gap={GAP} highlight={hl} indices={false} mono={false} />
        <Label x={500} y={295} size="sm" tone="muted" show={s === 0}>
          one sentence of real text from the web
        </Label>
        <Label x={SX + 2.5 * (CELL + GAP)} y={148} size="xs" tone="info" weight={650} show={s >= 1}>
          input so far
        </Label>
        <Label x={SX + 5 * (CELL + GAP) + CELL / 2} y={148} size="xs" tone="accent" weight={650} show={s >= 1}>
          true next token
        </Label>
      </Place>
      <Table columns={['input', 'label']} rows={PAIRS} x={260} y={330} colW={[330, 150]} rowH={50} highlightRows={{ 4: 'accent' }} show={s === 2} stagger={0.25} delay={0.2} />
      <Label x={500} y={665} size="sm" tone="accent" wrap={820} show={s === 2} delay={1.6}>
        the text supplies every label: self-supervised
      </Label>

      {/* one prediction, its loss, and the update */}
      <Place show={pred}>
        <Box x={170} y={250} w={250} h={60} label="The cat sat on the" labelSize="sm" tone="info" fill="soft" />
        <Arrow from={[170, 284]} to={[170, 356]} tone="info" draw={false} />
        <Box x={170} y={420} w={200} h={110} label="model" sub="billions of weights" labelSize="sm" tone="ink" glow={s === 4} glowTone="info" />
        <Arrow from={[274, 420]} to={[370, 420]} tone="muted" draw={false} />
        <Label x={660} y={210} size="xs" tone="faint">
          probability of each next token (illustrative)
        </Label>
        <BarChart x={420} y={250} w={480} h={260} max={0.65} format={(v) => v.toFixed(2)} bars={NAMES.map((n, i) => ({ label: n, value: probs[i]!, tone: (i === 1 ? (s >= 4 ? 'success' : 'accent') : 'muted') as Tone }))} />
        <Box key={`loss${s}`} x={660} y={620} w={480} h={64} label={s >= 4 ? 'loss = −log 0.59 = 0.53' : 'loss = −log 0.32 = 1.13'} mono labelSize="sm" tone={s >= 4 ? 'success' : 'danger'} fill="soft" delay={s === 3 ? 1.2 : 1.4} glow={s === 3} glowTone="danger" />
        <Label x={170} y={560} size="sm" tone="info" wrap={260} show={s === 4} delay={0.9}>
          backprop + gradient descent nudge every weight
        </Label>
      </Place>
      {s === 4 && <Travel path={[[420, 620], [170, 620], [170, 480]]} tone="info" label="−∇" size="xs" duration={0.9} delay={0.2} absorb />}

      {/* scale: repeat over trillions of tokens */}
      <Place show={s === 5 || s === 6}>
        <LineChart x={110} y={210} w={480} h={330} xDomain={[0, 8]} yDomain={[0, 10]} xLabel="text seen →" yLabel="average loss (illustrative)" series={[{ id: 'loss', points: CURVE, tone: 'danger', label: 'loss' }]} />
        <Counter x={790} y={300} value={s >= 5 ? 10_000_000_000_000 : 0} format={(v) => (v >= 1e12 ? `${(v / 1e12).toFixed(0)} trillion` : `${Math.round(v / 1e9)} billion`)} size="lg" tone="info" label="TOKENS (ILLUSTRATIVE)" />
        <Label x={810} y={420} size="sm" tone="muted" wrap={300}>
          same loop, every position, again and again
        </Label>
      </Place>
      <Place show={s === 6} delay={0.4}>
        <Box x={500} y={640} w={860} h={100} tone="info" fill="soft" />
        <Label x={500} y={622} size="sm" weight={650}>
          result: a base model
        </Label>
        <Label x={500} y={660} size="sm" tone="muted">
          knows grammar, facts and patterns; only continues text
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={820} h={270} tone="ink" fill="surface" />
        <Label x={120} y={335} anchor="start" size="sm" weight={650}>
          Pretraining in one loop
        </Label>
        <Label x={120} y={390} anchor="start" size="sm" tone="accent">
          the label is the next token of real text
        </Label>
        <Label x={120} y={440} anchor="start" size="sm" tone="danger">
          loss = −log p(true next token)
        </Label>
        <Label x={120} y={490} anchor="start" size="sm" tone="info">
          backprop + gradient descent lower the loss
        </Label>
        <Label x={120} y={540} anchor="start" size="sm" tone="muted">
          repeat over trillions of tokens → base model
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Learning from the next word',
  steps: [
    { caption: '**Pretraining** is the first and biggest training stage of an LLM. It starts from plain text, like this one sentence from the web, and a model whose weights are still mostly random.', duration: 9000 },
    { caption: 'Cover the end of the sentence: given "The cat sat on the", what comes next? The text itself knows: **mat**. The tokens so far are the input; the real next token is the answer.', duration: 9500 },
    {
      caption: 'Every position works the same way, so one sentence gives five training examples, all labelled for free by the text. This is **self-supervised** learning: no person writes the answers.',
      checkpoint: {
        prompt: 'Pretraining uses trillions of examples. Who writes the correct answer (the label) for each one?',
        options: ['Human labellers, one example at a time', 'Nobody: the label is the next token already in the text', 'A second, larger model'],
        answer: 1,
        explanation: 'The label is just the token that really comes next in the text. That is why pretraining can scale to trillions of tokens.',
      },
      duration: 11000,
    },
    { caption: 'The model sees "The cat sat on the" and outputs a probability for every token it knows. It prefers **floor**; the true token **mat** gets only 0.32. The **loss**, how wrong it was, is −log 0.32 ≈ **1.13**.', duration: 11500 },
    { caption: 'Backpropagation works out how each weight contributed to that loss, and gradient descent nudges every weight a tiny step to lower it. Ask again: **mat** now gets 0.59 and the loss falls to 0.53.', duration: 11500 },
    { caption: 'Now repeat that loop at every position of trillions of tokens. The average loss falls quickly, then slowly. To keep predicting well, the model must absorb grammar, facts, reasoning patterns and code.', duration: 11000 },
    { caption: 'The result is a **base model**: it knows a great deal, but its only skill is continuing text. Following instructions comes from the later training stages.', duration: 8500 },
    { caption: 'Interview answer: pretraining makes an LLM predict the next token of huge amounts of real text. The text supplies the labels, the loss is −log of the probability of the true token, and backpropagation with gradient descent nudge the weights to lower it.', duration: 11000 },
  ],
  Scene,
});
