'use client';
import { Fragment } from 'react';
import { Box, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Darts: each dot = the prediction (at one input) of the same kind of model trained
// on a different random sample of data. Offsets are illustrative.
const BOARDS = [
  { id: 'LL', col: 0, row: 0, darts: [[10, -8], [6, -4], [-2, 0], [-12, 3], [-5, 11], [5, -1], [0, -12], [-9, -2]] },
  { id: 'LH', col: 1, row: 0, darts: [[6, -18], [26, -16], [-12, 56], [9, -29], [-21, 14], [67, -19], [-24, 33], [-51, -20]] },
  { id: 'HL', col: 0, row: 1, darts: [[60, -24], [51, -23], [16, -19], [38, -51], [53, -22], [44, -44], [50, -32], [67, -22]] },
  { id: 'HH', col: 1, row: 1, darts: [[60, 24], [43, -60], [76, 2], [42, -54], [61, -86], [80, -1], [-6, -19], [11, 10]] },
] as const;
const BX = [400, 720];
const BY = [300, 555];

// Simulation (Python, 3,000 training sets of 12 noisy points from a sine wave, noise
// variance 0.09): average squared bias and variance of polynomial fits by degree.
const BIAS2 = [0.573, 0.138, 0.137, 0.003, 0.002, 0.0, 0.0, 0.0, 0.0, 0.0];
const VAR = [0.008, 0.015, 0.022, 0.024, 0.031, 0.04, 0.049, 0.065, 0.097, 0.198];
const NOISE = 0.09;
const pts = (a: readonly number[]) => a.map((v, i) => [i, v] as const);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const boards = s <= 4;
  const visible = (id: string) => (s === 0 ? id === 'LL' : s === 1 ? id === 'LL' || id === 'HL' : s === 2 ? id !== 'HH' : true);
  const focus = (id: string) => (s === 1 ? id === 'HL' : s === 2 ? id === 'LH' : s === 4 ? id === 'HL' || id === 'LH' : false);
  const curve = c.during(5, 5);

  return (
    <>
      <SceneTitle sub="two different ways a model can be wrong">Bias and variance</SceneTitle>

      {boards && (
        <>
          <Label x={400} y={170} size="sm" tone="muted" show={s >= 0}>
            low variance
          </Label>
          <Label x={720} y={170} size="sm" tone="muted" show={s >= 2}>
            high variance
          </Label>
          <Label x={220} y={300} anchor="end" size="sm" tone="muted">
            low bias
          </Label>
          <Label x={220} y={555} anchor="end" size="sm" tone="muted" show={s >= 1}>
            high bias
          </Label>
          {BOARDS.map((b) => {
            const x = BX[b.col]!;
            const y = BY[b.row]!;
            const show = visible(b.id);
            const tone: Tone = focus(b.id) ? 'accent' : 'muted';
            return (
              <Fragment key={b.id}>
                {[100, 66, 33].map((r) => (
                  <Box key={r} x={x} y={y} w={r * 2} h={r * 2} radius={r} fill="none" tone={tone} strokeWidth="hair" show={show} />
                ))}
                <Box x={x} y={y} w={14} h={14} radius={7} fill="solid" tone="success" show={show} />
                {b.darts.map(([dx, dy], i) => (
                  <Box key={i} x={x + dx} y={y + dy} w={16} h={16} radius={8} fill="solid" tone={b.row === 1 ? 'warning' : 'info'} show={show} delay={0.2 + i * 0.06} />
                ))}
              </Fragment>
            );
          })}
          <Label x={560} y={700} size="sm" tone="muted" wrap={760} show={c.during(0, 0)}>
            green centre = the true answer · each dot = one model trained on a different sample
          </Label>
          <Label x={560} y={700} size="sm" tone="warning" wrap={760} show={c.during(1, 1)}>
            bias: the darts agree with each other but are centred off target
          </Label>
          <Label x={560} y={700} size="sm" tone="info" wrap={760} show={c.during(2, 2)}>
            variance: centred on target on average, but scattered
          </Label>
          <Label x={560} y={700} size="sm" tone="accent" wrap={760} show={c.during(4, 4)}>
            straight line → high bias · very bendy curve → high variance
          </Label>
        </>
      )}

      {/* the U-shaped curve */}
      <LineChart
        x={130}
        y={190}
        w={560}
        h={400}
        xDomain={[0, 9]}
        yDomain={[0, 0.7]}
        xLabel="model complexity (curve degree) →"
        yLabel="expected test error"
        series={[
          { id: 'b', points: pts(BIAS2), tone: 'warning', label: 'bias²' },
          { id: 'v', points: pts(VAR), tone: 'info', label: 'variance' },
          { id: 'n', points: pts(BIAS2.map(() => NOISE)), tone: 'muted', dashed: true, label: 'noise' },
          { id: 't', points: pts(BIAS2.map((b, i) => b + VAR[i]! + NOISE)), tone: 'accent', label: 'total' },
        ]}
        show={curve}
      />
      <Label x={130 + (3 / 9) * 560} y={668} size="sm" tone="success" show={curve} delay={0.6}>
        ↑ sweet spot
      </Label>
      <Label x={830} y={330} size="sm" wrap={230} show={curve} delay={0.4}>
        total = bias² + variance + noise
      </Label>

      <Table
        x={100}
        y={230}
        label="symptoms"
        columns={['', 'train error', 'validation error']}
        colW={[220, 220, 360]}
        rowH={60}
        rows={[
          ['high bias', 'high', 'high, close to train'],
          ['high variance', 'low', 'much higher than train'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'info' }}
        show={c.during(6, 6)}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={c.during(6, 6)} delay={0.3}>
        High bias is underfitting. High variance is overfitting.
      </Label>

      <Box x={300} y={420} w={360} h={300} fill="soft" tone="warning" show={c.during(7, 7)} />
      <Label x={300} y={300} size="sm" weight={650} tone="warning" show={c.during(7, 7)}>
        reduce bias
      </Label>
      <Label x={300} y={430} size="sm" wrap={320} lineHeight={1.45} show={c.during(7, 7)}>
        {'more flexible model\nbetter features\nless regularization'}
      </Label>
      <Box x={700} y={420} w={360} h={300} fill="soft" tone="info" show={c.during(7, 7)} delay={0.15} />
      <Label x={700} y={300} size="sm" weight={650} tone="info" show={c.during(7, 7)} delay={0.15}>
        reduce variance
      </Label>
      <Label x={700} y={430} size="sm" wrap={320} lineHeight={1.45} show={c.during(7, 7)} delay={0.15}>
        {'more training data\nsimpler model\nmore regularization\naverage many models'}
      </Label>

      <Box x={500} y={330} w={800} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={740} show={final}>
        Bias = consistently off target. Variance = scattered.
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        More complexity trades bias for variance. Aim for the lowest total.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Darts and the U-curve',
  steps: [
    { caption: 'Train the same kind of model on many different random samples of data, and ask each one for a prediction at the same input. Each dot is one prediction. The green centre is the true answer.', duration: 10000 },
    { caption: '**Bias**: the predictions agree with each other but are centred off target. The model’s assumptions are wrong in the same way every time, like a straight line fitted to a curve.', duration: 9500 },
    { caption: '**Variance**: the predictions are right on average but scattered. The model changes a lot depending on which sample it happened to see.', duration: 8500 },
    { caption: 'Two independent problems give four combinations. The goal is the top-left board: low bias **and** low variance.', duration: 7500 },
    { caption: 'A too-simple model has **high bias**: every sample gives a similar, wrong line. A very flexible model has **high variance**: it bends to each sample’s noise, so every sample gives a different curve.', duration: 10000 },
    {
      caption: 'As complexity rises, **bias falls and variance rises**. Expected test error is bias squared plus variance plus noise that no model can remove, so the total is U-shaped. The best model sits at the bottom.',
      checkpoint: {
        prompt: 'You make a model more complex. What happens to its bias and its variance?',
        options: ['Both fall', 'Bias falls, variance rises', 'Bias rises, variance falls'],
        answer: 1,
        explanation: 'Extra flexibility removes wrong assumptions (lower bias) but lets the model follow each sample’s noise (higher variance).',
      },
      duration: 11000,
    },
    { caption: 'Spot them from two numbers. **High bias**: training error is high and validation error is close to it. **High variance**: training error is low and validation error is much higher.', duration: 9500 },
    { caption: 'The fixes point in opposite directions. Reduce bias with more flexibility or better features. Reduce variance with more data, a simpler model, more regularization, or by averaging many models.', duration: 9500 },
    { caption: 'Interview answer: bias is error from wrong assumptions, variance is error from sensitivity to the training sample. More complexity lowers bias and raises variance, so you tune it to minimise their sum on validation data.', duration: 10000 },
  ],
  Scene,
});
