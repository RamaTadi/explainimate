'use client';
import { Fragment } from 'react';
import { Arrow, Box, Brace, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input features info · hidden layer 1 warning · hidden layer 2 success · output accent
 *   connections muted (lit in the tone of the layer they feed)
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const sig = (z: number) => 1 / (1 + Math.exp(-z));
// Illustrative inputs (scaled 0..1) and illustrative weights; the values are computed here.
const INPUT = [0.8, 0.6, 0.3]; // size, rooms, distance
const W1 = [
  [1.2, -0.8, 0.5, 0.9],
  [0.7, 1.1, -0.6, 0.4],
  [-1.5, 0.3, 0.8, -0.7],
];
const B1 = [0.1, -0.2, 0.0, -0.3];
const W2 = [
  [1.0, -0.7, 0.4],
  [-0.5, 1.2, 0.6],
  [0.8, 0.3, -1.1],
  [0.6, -0.9, 0.7],
];
const B2 = [-0.4, 0.1, 0.2];
const W3 = [[1.3], [-0.8], [0.9]];
const B3 = [-0.5];
const layer = (x: number[], W: number[][], b: number[]) => b.map((bj, j) => sig(x.reduce((acc, xi, i) => acc + xi * W[i]![j]!, bj)));
const H1 = layer(INPUT, W1, B1);
const H2 = layer(H1, W2, B2);
const OUT = layer(H2, W3, B3);
const f2 = (v: number) => v.toFixed(2);

const COLS = [150, 390, 630, 860];
const ys = (n: number) => Array.from({ length: n }, (_, i) => 400 + (i - (n - 1) / 2) * 112);
const LAYERS = [
  { vals: INPUT, tone: 'info' as Tone, name: 'input' },
  { vals: H1, tone: 'warning' as Tone, name: 'hidden 1' },
  { vals: H2, tone: 'success' as Tone, name: 'hidden 2' },
  { vals: OUT, tone: 'accent' as Tone, name: 'output' },
];
const node = (l: number, i: number): Point => [COLS[l]!, ys(LAYERS[l]!.vals.length)[i]!];
const IN_NAMES = ['size', 'rooms', 'distance'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  // how many layers are drawn, and how many have computed values
  const drawn = s === 0 ? 1 : s === 1 || s === 2 ? 2 : s === 3 ? 3 : 4;
  const lit = s <= 1 ? 1 : s === 2 ? 2 : s === 3 ? 3 : 4;
  const fresh = s === 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : -1; // layer just computed
  return (
    <>
      <SceneTitle sub="neurons in columns, each column feeding the next">A multilayer perceptron</SceneTitle>

      <Place show={!final}>
        {/* connections: every neuron gets every output of the layer before */}
        {LAYERS.slice(1).map((L, l) =>
          L.vals.map((_, j) =>
            LAYERS[l]!.vals.map((__, i) => (
              <Arrow key={`e${l}-${i}-${j}`} from={node(l, i)} to={node(l + 1, j)} trim={36} head="none" width="hair" tone={fresh === l + 1 ? L.tone : 'faint'} show={drawn > l + 1} delay={0.15} />
            )),
          ),
        )}
        {LAYERS.map((L, l) =>
          L.vals.map((v, i) => {
            const [x, y] = node(l, i);
            return (
              <Fragment key={`n${l}-${i}`}>
                <Box x={x} y={y} w={72} h={72} radius={36} mono labelSize="sm" tone={L.tone} fill={lit > l ? 'soft' : 'surface'} label={lit > l ? f2(v) : ''} glow={fresh === l} glowTone={L.tone} show={drawn > l} delay={l === fresh ? 1.2 + i * 0.12 : 0} />
                {l === 0 && (
                  <Label x={x - 50} y={y} anchor="end" size="xs" tone="info">
                    {IN_NAMES[i]!}
                  </Label>
                )}
              </Fragment>
            );
          }),
        )}
        {LAYERS.map((L, l) => (
          <Label key={`h${l}`} x={COLS[l]!} y={150} size="sm" weight={650} tone={L.tone} show={drawn > l}>
            {L.name}
          </Label>
        ))}
        <Brace x1={COLS[1]! - 50} x2={COLS[2]! + 50} y={622} label="hidden layers" tone="muted" show={s === 5} />
      </Place>

      {/* the signal: every output of the previous layer travels into the first neuron of the new layer */}
      {fresh > 0 &&
        LAYERS[fresh - 1]!.vals.map((v, i) => (
          <Travel key={`t${fresh}-${i}`} path={[node(fresh - 1, i), node(fresh, 0)]} delay={0.2 + i * 0.1} duration={0.9} label={f2(v)} size="xs" tone={LAYERS[fresh - 1]!.tone} absorb />
        ))}
      {s === 5 &&
        [0, 1, 2].map((l) => (
          <Travel key={`fp${l}`} path={[[COLS[l]! + 40, 722], [COLS[l + 1]! - 40, 722]]} delay={0.4 + l * 0.9} duration={0.8} label="→" tone={LAYERS[l + 1]!.tone} absorb />
        ))}

      <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 0}>
        illustrative house features, scaled to 0–1
      </Label>
      <Label x={500} y={700} size="sm" tone="warning" wrap={900} show={s === 1}>
        each hidden neuron: its own weights + bias, then an activation
      </Label>
      <Label x={500} y={700} size="sm" tone="warning" wrap={900} show={s === 2} delay={1.4}>
        all four hidden values computed from the same three inputs
      </Label>
      <Label x={500} y={700} size="sm" tone="success" wrap={900} show={s === 3} delay={1.4}>
        layer 2 sees only layer 1’s outputs, never the raw inputs
      </Label>
      <Label x={500} y={700} size="sm" tone="accent" wrap={900} show={s === 4} delay={1.4}>
        {`prediction: ${f2(OUT[0]!)}`}
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 6}>
        depth (layers) and width (neurons per layer) are chosen, not learned
      </Label>

      <Place show={final} delay={0.2}>
        <Box x={500} y={400} w={840} h={320} tone="ink" fill="surface" />
        <Label x={120} y={290} anchor="start" size="sm" weight={650}>
          A multilayer perceptron (MLP)
        </Label>
        <Label x={120} y={350} anchor="start" size="sm" tone="info" wrap={760}>
          input layer: the features, no computing
        </Label>
        <Label x={120} y={405} anchor="start" size="sm" tone="warning" wrap={760}>
          hidden layers: neurons that learn intermediate features
        </Label>
        <Label x={120} y={460} anchor="start" size="sm" tone="accent" wrap={760}>
          output layer: the prediction
        </Label>
        <Label x={120} y={515} anchor="start" size="sm" tone="muted" wrap={760}>
          forward pass: compute the layers in order, left to right
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Layer by layer',
  steps: [
    { caption: 'One neuron can only draw one straight line. A neural network gets more power by arranging many neurons in **layers**. It starts with the **input layer**: just the features, here a house’s size, rooms and distance to the city.', duration: 10500 },
    { caption: 'Next comes a **hidden layer**. Every input connects to every hidden neuron, so the layer is **fully connected** (also called dense). Each hidden neuron is an ordinary neuron with its own weights and bias.', duration: 10000 },
    { caption: 'The signal moves in: each hidden neuron takes all three inputs, computes its weighted sum plus bias, applies its activation, and lights up with its own output. Four neurons, four new numbers.', duration: 10000 },
    {
      caption: 'A second hidden layer works the same way, but its inputs are the **outputs of the first hidden layer**. It builds on what layer 1 found, not on the raw features.',
      checkpoint: {
        prompt: 'What does each neuron in the second hidden layer receive as its inputs?',
        options: ['The raw house features', 'All outputs of the first hidden layer', 'Only one neuron from the layer before'],
        answer: 1,
        explanation: 'Each layer is fully connected to the layer before it, so layer 2 sees all four outputs of layer 1, and only those.',
      },
      duration: 10500,
    },
    { caption: 'Finally the **output layer** combines the last hidden layer into the prediction. Here one output neuron gives one number. Layers of fully connected neurons like this form a **multilayer perceptron**, or MLP.', duration: 10000 },
    { caption: 'Computing a prediction this way, layer after layer from input to output, is the **forward pass**. Each layer needs only the layer before it, so the work flows strictly forward. The middle layers are “hidden” because their values are neither input nor answer.', duration: 11500 },
    { caption: 'What do hidden units do? Each learns to respond to some combination of its inputs: a new **feature** the network invents, such as “big and central”. Nobody designs them; training sets the weights that create them.', duration: 10500 },
    { caption: 'Interview answer: an MLP is layers of fully connected neurons: input, hidden layers and output. Hidden units learn intermediate features from the previous layer, and the forward pass computes the layers in order to produce the prediction.', duration: 10000 },
  ],
  Scene,
});
