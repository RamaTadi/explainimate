'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   inputs info · weights warning · the sum (score z) ink → accent when computed
 *   activation / output accent · bias muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const X = [2, 1, 3];
const W = [0.5, -1, 0.25];
const B = 0.5;
const PROD = X.map((x, i) => x * W[i]!);
const Z = PROD.reduce((a, b) => a + b, 0) + B; // 1.25
const sig = (z: number) => 1 / (1 + Math.exp(-z));
const OUT = sig(Z); // 0.777…
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100)).replace('-', '−');

const IN_X = 130;
const IN_Y = [250, 390, 530];
const NX = 470; // neuron centre
const NY = 390;
const AX = 700; // activation box centre
const OX = 890; // output centre

// small sigmoid plot inside the activation box
const CX = 640;
const CY = 340;
const CW = 120;
const CH = 100;
const SIG = Array.from({ length: 41 }, (_, i) => {
  const z = -4 + i * 0.2;
  return [z, sig(z)] as const;
});
const cx = (z: number) => CX + ((z + 4) / 8) * CW;
const cy = (p: number) => CY + CH - p * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const edge = (i: number): Point[] => [
    [IN_X + 60, IN_Y[i]!],
    [NX - 92, NY + (i - 1) * 40],
  ];
  return (
    <>
      <SceneTitle sub="weigh each input, add them up, squash the total">One artificial neuron</SceneTitle>

      <Place show={!final}>
        {X.map((x, i) => (
          <Box key={`in${i}`} x={IN_X} y={IN_Y[i]!} w={110} h={70} label={String(x)} mono tag={`input x${i + 1}`} tone="info" fill="soft" glow={s === 2} glowTone="info" />
        ))}
        {X.map((_, i) => (
          <Arrow
            key={`e${i}`}
            from={edge(i)[0]!}
            to={edge(i)[1]!}
            tone={s >= 1 && s <= 2 ? 'warning' : 'muted'}
            label={s >= 1 ? `w = ${fmt(W[i]!)}` : undefined}
            labelOffset={30}
          />
        ))}
        <Box x={NX} y={NY} w={180} h={180} radius={90} tone={s === 3 ? 'accent' : 'ink'} fill="surface" glow={s === 3} label={s >= 3 ? `z = ${fmt(Z)}` : 'Σ'} sub={s >= 3 ? 'weighted sum' : undefined} mono />
        <Box x={NX} y={600} w={150} h={60} label={`bias ${fmt(B)}`} tone="muted" fill="soft" show={s >= 3} />
        <Arrow from={[NX, 570]} to={[NX, NY + 90]} tone="muted" show={s >= 3} />

        <Box x={AX} y={NY} w={170} h={170} tone={s === 4 ? 'accent' : 'muted'} fill="surface" tag="activation" show={s >= 4} glow={s === 4} />
        <Place show={s >= 4}>
          <LineChart series={[{ id: 'sig', points: SIG, tone: 'accent' }]} x={CX} y={CY} w={CW} h={CH} xDomain={[-4, 4]} yDomain={[0, 1]} />
          <Label x={AX} y={NY + 68} size="xs" tone="muted">
            sigmoid
          </Label>
        </Place>
        <Box x={cx(Z)} y={cy(OUT)} w={14} h={14} radius={7} fill="solid" tone="accent" show={s >= 4} delay={1.4} />
        <Arrow from={[NX + 90, NY]} to={[AX - 85, NY]} tone="muted" show={s >= 4} />
        <Arrow from={[AX + 85, NY]} to={[OX - 50, NY]} tone="accent" show={s >= 5} />
        <Box x={OX} y={NY} w={100} h={70} label={fmt(OUT)} mono tone="accent" fill="soft" tag="output" show={s >= 5} glow={s === 5} />
      </Place>

      {/* the inputs travel along their edges, arriving as products */}
      {s === 2 &&
        PROD.map((p, i) => <Travel key={`t${i}`} path={edge(i)} delay={0.4 + i * 0.5} duration={1.4} label={fmt(p)} tone="warning" absorb />)}
      {s === 4 && <Travel key="z" path={[[NX + 90, NY], [AX - 85, NY]]} delay={0.2} duration={1} label="1.25" tone="ink" absorb />}

      <Label x={500} y={690} size="sm" mono tone="warning" show={s === 2} delay={1.2}>
        {'2×0.5 = 1  ·  1×(−1) = −1  ·  3×0.25 = 0.75'}
      </Label>
      <Label x={500} y={690} size="sm" mono tone="accent" show={s === 3} delay={0.4}>
        z = 1 + (−1) + 0.75 + 0.5 = 1.25
      </Label>
      <Label x={500} y={690} size="sm" mono tone="accent" show={s === 4} delay={1.4}>
        sigmoid(1.25) = 0.78
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={s === 0}>
        three numbers in, one number out
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={s === 1}>
        a weight says how much an input counts, and in which direction
      </Label>
      <Label x={500} y={690} size="sm" tone="accent" wrap={900} show={s === 5}>
        linear score + sigmoid = logistic regression
      </Label>
      <Label x={500} y={690} size="sm" tone="warning" wrap={900} show={s === 6}>
        training adjusts the weights and the bias; the activation stays fixed
      </Label>

      <Place show={final} delay={0.2}>
        <Box x={500} y={400} w={820} h={300} tone="ink" fill="surface" />
        <Label x={130} y={300} anchor="start" size="sm" weight={650}>
          An artificial neuron, in three moves
        </Label>
        <Label x={130} y={360} anchor="start" size="sm" mono tone="warning">
          1. weigh   each input × its weight
        </Label>
        <Label x={130} y={415} anchor="start" size="sm" mono tone="ink">
          2. sum     z = w·x + b
        </Label>
        <Label x={130} y={470} anchor="start" size="sm" mono tone="accent">
          3. squash  output = activation(z)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Weigh, sum, squash',
  steps: [
    { caption: 'An **artificial neuron** takes a few numbers in and gives one number out. Here it gets three inputs: 2, 1 and 3.', duration: 7000 },
    { caption: 'Each input arrives along its own connection, and each connection has a **weight**: how much that input matters, and in which direction. A negative weight pushes the result down.', duration: 9000 },
    { caption: '**Weigh**: each input is multiplied by its weight on the way in. 2 × 0.5 = 1, 1 × −1 = −1, 3 × 0.25 = 0.75.', duration: 9000 },
    {
      caption: '**Sum**: the neuron adds the products, plus one extra number called the **bias**, which shifts the total. The result is the score **z = 1.25**: a dot product of inputs and weights, plus the bias.',
      checkpoint: {
        prompt: 'The products are 1, −1 and 0.75, and the bias is 0.5. What is the score z?',
        options: ['0.75', '1.25', '2.75'],
        answer: 1,
        explanation: '1 + (−1) + 0.75 + 0.5 = 1.25. The bias is added once, after the products.',
      },
      duration: 10000,
    },
    { caption: '**Squash**: z goes through an **activation function**, a fixed curve that reshapes the score. The sigmoid squashes any number into 0 to 1, so 1.25 becomes **0.78**.', duration: 10000 },
    { caption: 'That 0.78 is the neuron’s output. A linear score passed through a sigmoid is exactly **logistic regression**: one sigmoid neuron *is* logistic regression. Networks get their power by wiring many neurons together in layers.', duration: 10500 },
    { caption: 'The weights and bias are the neuron’s **parameters**. Nobody sets them by hand: training starts them at small random values and nudges them with gradient descent to lower the loss.', duration: 9500 },
    { caption: 'Interview answer: a neuron multiplies each input by a weight, adds them up with a bias, and passes the total through an activation function. Training learns the weights; with a sigmoid, one neuron is logistic regression.', duration: 10000 },
  ],
  Scene,
});
