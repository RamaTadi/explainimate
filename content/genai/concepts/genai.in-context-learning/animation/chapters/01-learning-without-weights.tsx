'use client';
import { Arrow, Box, Counter, Dim, Label, Matrix, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the weights (frozen model) ink · training (weights change) warning · examples in the prompt accent
 *   the new input / the answer success · temporary activations info · forgotten / limits danger
 * Weight values are illustrative.
 */

const WEIGHTS = [
  [0.2, -0.4, 0.7],
  [-0.1, 0.6, 0.1],
  [0.3, -0.3, -0.6],
];
const CHANGED = [
  { r: 0, c: 0 },
  { r: 0, c: 2 },
  { r: 1, c: 1 },
  { r: 2, c: 0 },
];

const EXAMPLES = [
  ['apple', 'zorp'],
  ['car', 'blick'],
  ['banana', 'zorp'],
];
const PX = 70; // prompt text left
const ROW = (i: number) => 250 + i * 64;
const MX = 700; // matrix left
const MY = 260;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const training = s === 0;
  const prompt = s >= 2 && s <= 4;
  const forgot = s === 5;

  return (
    <>
      <SceneTitle sub="examples in the prompt, no weight updates">In-context learning</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the model and its weights */}
        <Place show={s <= 5}>
          <Box x={MX + 120} y={MY + 100} w={320} h={300} tone={training ? 'warning' : 'ink'} fill="none" tag={training ? 'model during training' : 'model: weights frozen'} />
          <Matrix data={WEIGHTS} x={MX + 12} y={MY + 0} cell={72} format={(v) => String(v)} highlight={training ? CHANGED.map((h) => ({ ...h, tone: 'warning' as const })) : []} />
          <Label x={MX + 120} y={MY + 225} size="xs" tone="muted">
            weights (illustrative)
          </Label>
        </Place>
        <Place show={training}>
          <Travel path={[[200, 340], [MX - 10, 340]]} label="example + error" tone="warning" w={180} h={36} duration={1.2} absorb />
          <Label x={340} y={430} size="sm" tone="warning" wrap={480} delay={1.4}>
            training: each example nudges the weights, and the change is permanent
          </Label>
        </Place>
        <Label x={340} y={360} size="sm" tone="ink" wrap={480} show={s === 1} delay={0.3}>
          in-context learning: put the examples in the prompt instead, and leave the weights alone
        </Label>

        {/* weights-changed counter */}
        <Place show={s >= 1 && s <= 5}>
          <Label x={MX + 20} y={MY + 300} anchor="start" size="sm" tone="muted">
            weights changed:
          </Label>
          <Counter x={MX + 220} y={MY + 300} value={0} size="lg" tone="danger" anchor="start" />
        </Place>

        {/* the prompt with invented labels */}
        <Place show={prompt}>
          <Box x={310} y={ROW(1) + 32} w={540} h={310} tone="accent" fill="none" tag="prompt" />
          {EXAMPLES.map(([a, b], i) => (
            <Label key={a} x={PX} y={ROW(i)} anchor="start" size="md" mono delay={s === 2 ? 0.2 + i * 0.4 : 0} tone="accent">
              {`${a} -> ${b}`}
            </Label>
          ))}
          <Label x={PX} y={ROW(3)} anchor="start" size="md" mono tone="success" delay={s === 2 ? 1.6 : 0}>
            {'bus ->'}
          </Label>
          <Label x={PX + 170} y={ROW(3)} anchor="start" size="md" mono weight={700} tone="success" show={s >= 3} delay={0.6}>
            blick
          </Label>
        </Place>
        <Label x={320} y={560} size="sm" tone="muted" wrap={520} show={s === 2} delay={2}>
          made-up words: the model never saw “zorp” or “blick” with these meanings
        </Label>
        <Label x={320} y={560} size="sm" tone="success" wrap={520} show={s === 3} delay={1}>
          fruit → zorp, vehicle → blick: worked out from three lines
        </Label>
        <Place show={s === 4}>
          <Arrow from={[370, ROW(3)]} to={[290, ROW(1)]} bend={0.45} tone="info" />
          <Label x={455} y={ROW(2)} anchor="start" size="sm" tone="info" weight={650}>
            attention
          </Label>
          <Label x={320} y={560} size="sm" tone="info" wrap={520} delay={0.6}>
            attention lets “bus” look back at “car” and its label; the pattern sits in temporary activations
          </Label>
        </Place>

        {/* a new call, no examples */}
        <Place show={forgot}>
          <Box x={310} y={330} w={540} h={180} tone="danger" fill="none" tag="next call: no examples" />
          <Label x={PX} y={300} anchor="start" size="md" mono tone="success">
            {'bus ->'}
          </Label>
          <Label x={PX} y={370} anchor="start" size="sm" wrap={480} delay={0.6}>
            a large vehicle that carries passengers…
          </Label>
          <Label x={310} y={480} size="sm" tone="danger" wrap={520} delay={1.2}>
            “blick” is gone: nothing was stored
          </Label>
        </Place>

        {/* trade-offs */}
        <Place show={s === 6}>
          <Table
            x={60}
            y={200}
            colW={[260, 300, 320]}
            rowH={62}
            columns={['', 'in-context learning', 'fine-tuning']}
            rows={[
              ['weights', 'unchanged', 'updated'],
              ['lasts', 'one call', 'permanently'],
              ['to change it', 'edit the examples', 'retrain'],
              ['limits', 'context window', 'needs data'],
              ['cost', 'tokens every call', 'training up front'],
            ]}
            highlightCols={{ 1: 'accent' }}
          />
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          In-context learning: examples in the prompt
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="danger">
          weights changed: 0, nothing is stored
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="info">
          attention matches the input to the examples
        </Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="accent">
          instant, but bounded by the context window
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Learning without changing weights',
  steps: [
    { caption: 'The usual way a model learns is **training**: it sees an example, measures its error and nudges its **weights**, the learned numbers inside it. Fine-tuning works the same way. The change is permanent.', duration: 11000 },
    { caption: '**In-context learning** is different: the examples go into the prompt, the “context”, and the weights are left exactly as they are.', duration: 8500 },
    { caption: 'A prompt with made-up labels: apple → zorp, car → blick, banana → zorp. Then “bus ->”. The model never saw these words with these meanings in training.', duration: 10500 },
    {
      caption: 'It answers **blick**. From three lines it worked out the rule, fruit is zorp and vehicle is blick, and applied it. Weights changed: **0**.',
      checkpoint: {
        prompt: 'The weights are frozen and “blick” is a made-up word. What does the model most likely write after “bus ->”?',
        options: ['zorp', 'blick', 'It cannot answer without retraining'],
        answer: 1,
        explanation: 'The examples show fruit → zorp and vehicle → blick. A bus is a vehicle, so the pattern continues with blick, with no weight update at all.',
      },
      duration: 10500,
    },
    { caption: 'Where the learning lives: while reading the prompt, the model’s **attention** step lets each token look back at earlier ones, so “bus” is matched with “car” and its label. The pattern sits in the **activations**, temporary numbers for this one call.', duration: 13000 },
    { caption: 'Send “bus ->” in a new call without the examples, and “blick” means nothing. Nothing was stored: the learning lasted for **one call** only.', duration: 9000 },
    { caption: 'Compared with fine-tuning: in-context learning is instant and easy to change, but limited by the **context window** and paid for in tokens on **every call**. Fine-tuning is permanent but needs data and training.', duration: 12000 },
    { caption: 'Interview answer: in-context learning is the model picking up a task from examples in the prompt with no weight updates. Attention matches the input to the examples, and the pattern lives only in that call. It is instant, but bounded by the context window.', duration: 12500 },
  ],
  Scene,
});
