'use client';
import { Arrow, Box, Counter, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   units (neurons) ink · weights / parameters accent · prediction info
 *   correct answer success · error / loss danger
 * Numbers are illustrative but computed: inputs (1.0, 0.5), ReLU hidden units,
 * squared-error loss, learning rate 0.1, target 1.0.
 */

const IN: readonly Point[] = [[200, 260], [200, 540]];
const HID: readonly Point[] = [[480, 260], [480, 540]];
const OUT: Point = [760, 400];

const W0 = [0.4, 0.2, 0.1, 0.6, 0.5, 0.3]; // x1→h1, x2→h1, x1→h2, x2→h2, h1→y, h2→y
const W1 = [0.463, 0.2315, 0.1378, 0.6189, 0.563, 0.3504]; // after one gradient step
const W10 = [0.68, 0.34, 0.28, 0.69, 0.79, 0.52]; // after ten gradient steps
const EDGES: readonly [Point, Point, number][] = [
  [IN[0]!, HID[0]!, 0.6],
  [IN[1]!, HID[0]!, 0.32],
  [IN[0]!, HID[1]!, 0.32],
  [IN[1]!, HID[1]!, 0.6],
  [HID[0]!, OUT, 0.5],
  [HID[1]!, OUT, 0.5],
];
const at = (a: Point, b: Point, f: number): Point => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = c.during(0, 5);
  const nudged = c.at(3);
  const w = s >= 5 ? W10 : nudged ? W1 : W0;
  const pred = s >= 5 ? '0.99' : s >= 4 ? '0.48' : '0.37';
  const big = c.during(6, 7);

  return (
    <>
      <SceneTitle sub="predict, measure the error, nudge every weight">Weights that learn</SceneTitle>

      {/* edges and weight tags */}
      {net &&
        EDGES.map(([a, b], i) => (
          <Arrow key={`e${i}`} from={a} to={b} tone="faint" trim={38} head="none" />
        ))}
      {net &&
        EDGES.map(([a, b, f], i) => {
          const p = at(a, b, f);
          return (
            <Box
              key={`w${i}`}
              x={p[0]}
              y={p[1]}
              w={84}
              h={34}
              label={w[i]!.toFixed(2)}
              labelSize="xs"
              mono
              tone="accent"
              fill={s === 1 || s === 3 ? 'soft' : 'surface'}
              glow={s === 3 || s === 5}
              delay={s === 3 ? 0.8 + i * 0.1 : 0}
            />
          );
        })}

      {/* units */}
      {net &&
        [...IN, ...HID].map((p, i) => (
          <Box key={`n${i}`} x={p[0]} y={p[1]} w={76} h={76} radius={38} label={s >= 2 ? (s >= 5 ? ['1.0', '0.5', '0.85', '0.62'] : s >= 4 ? ['1.0', '0.5', '0.58', '0.45'] : ['1.0', '0.5', '0.5', '0.4'])[i] : undefined} labelSize="sm" mono />
        ))}
      <Box x={OUT[0]} y={OUT[1]} w={86} h={86} radius={43} tone="info" fill="soft" label={s >= 2 ? pred : undefined} labelSize="sm" mono glow={s === 4 || s === 5} glowTone="info" show={net} />
      <Label x={200} y={180} size="xs" tone="faint" show={net}>inputs</Label>
      <Label x={480} y={180} size="xs" tone="faint" show={net}>hidden units</Label>
      <Label x={760} y={325} size="xs" tone="faint" show={net}>prediction</Label>

      <Counter x={880} y={180} value={6} size="lg" tone="accent" label="PARAMETERS" show={s === 1} />

      {/* forward pass, error */}
      <Travel key={`f-${s}`} path={[IN[0]!, HID[0]!, OUT]} label="→" tone="info" show={s === 2} duration={1.4} absorb />
      <Box x={880} y={530} w={180} h={56} label="target 1.0" labelSize="sm" tone="success" show={c.during(2, 5)} delay={s === 2 ? 1.5 : 0} />
      <Label x={500} y={640} size="sm" mono tone="danger" show={s === 2 || s === 4} delay={s === 2 ? 1.8 : 0}>
        {s >= 4 ? 'loss = (0.48 − 1.0)² = 0.27' : 'loss = (0.37 − 1.0)² = 0.40'}
      </Label>
      <Travel key={`b-${s}`} path={[OUT, HID[1]!, IN[1]!]} label="←" tone="danger" show={s === 3} duration={1.2} absorb />
      <Label x={500} y={640} size="sm" tone="accent" show={s === 3} delay={0.8}>every weight moves a small step that lowers the loss</Label>

      {/* repeat */}
      <Meter x={260} y={640} w={480} value={0.99} tone="info" label="prediction after 10 nudges" valueLabel="0.99" duration={2.4} show={s === 5} />

      {/* scale up */}
      <Box x={330} y={420} w={180} h={180} radius={16} tone="accent" fill="soft" label="6" sub="tiny network" show={big} />
      <Arrow from={[440, 420]} to={[540, 420]} tone="faint" show={big} delay={0.4} />
      <Box x={760} y={420} w={380} h={340} radius={16} tone="accent" fill="soft" glow={s === 6} show={big} delay={0.4} />
      <Counter x={760} y={400} value={s >= 6 ? 7_000_000_000 : 6} size="lg" tone="accent" label="PARAMETERS (A 7B MODEL)" show={big} delay={0.6} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={800} show={s === 6} delay={1.2}>same loop: predict the next piece of text, measure the loss, nudge</Label>
      <Box x={500} y={655} w={720} h={70} tone="info" fill="soft" show={s === 7} label="using the model: forward passes only, weights frozen" labelSize="sm" />

      {/* summary */}
      <Box x={500} y={410} w={860} h={250} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} show={c.at(8)}>Parameters are learned numbers</Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        A network learns by predicting, measuring the error with a loss, and nudging every weight. An LLM does the same with billions of weights.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Weights that learn, then billions of them',
  steps: [
    { caption: 'A tiny neural network: two inputs, two hidden units, one output. Every connection carries a number called a **weight**. Each unit multiplies its inputs by their weights and adds them up.', duration: 11500 },
    { caption: 'These weights are the network\'s **parameters**: the numbers it learns. This network has 6. Change any of them and the output changes.', duration: 9000 },
    { caption: 'A **forward pass**: the inputs 1.0 and 0.5 flow through and the network predicts 0.37. The correct answer is 1.0. The **loss**, here the squared error, says how wrong it is: 0.40.', duration: 12500 },
    { caption: '**Backpropagation** works backwards from the error to find, for every weight, which direction lowers the loss. **Gradient descent** then nudges each weight a small step that way.', duration: 12000 },
    {
      caption: 'Run the same input again: the prediction is now 0.48 and the loss has fallen to 0.27. One small nudge, a better answer.',
      checkpoint: {
        prompt: 'After this nudge, what happens to the prediction for the same input?',
        options: ['It moves further from 1.0', 'It moves closer to 1.0', 'It jumps exactly to 1.0'],
        answer: 1,
        explanation: 'Each weight moved a small step in the direction that lowers the loss, so the prediction improves a little (0.37 → 0.48), not all at once.',
      },
      duration: 10000,
    },
    { caption: 'Repeat predict, measure, nudge many times and the prediction climbs to 0.99. Nobody set the weights by hand: the data did.', duration: 9000 },
    { caption: 'A large language model is this exact recipe at huge scale. Its task is to predict the next piece of text, and a "7B" model has about **7 billion** weights.', duration: 11000 },
    { caption: 'Training changes the weights. Using the model, called **inference**, only runs forward passes with the weights frozen. Chatting with an LLM does not change what it learned.', duration: 11000 },
    { caption: 'Interview answer: a weight is a learned number on a connection, and all of them are the model\'s parameters. The network learns by predicting, measuring the error and nudging each weight. An LLM is the same, with billions of weights.', duration: 12500 },
  ],
  Scene,
});
