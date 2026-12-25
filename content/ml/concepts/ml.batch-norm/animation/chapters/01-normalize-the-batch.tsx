'use client';
import { Arrow, Box, Brace, Cells, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   batch examples info · mean and spread (the statistics) accent · learned scale/shift success
 *   inference example warning · axis and context muted / faint
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Numbers are exact for the batch 2, 6, 4, 8 (population standard deviation √5 ≈ 2.24);
 * γ = 2 and β = 1 are illustrative learned values.
 */

const X0 = 110;
const PX = 65; // pixels per unit
const vx = (v: number) => X0 + (v + 3) * PX; // value range −3 … 9
const LY = 430; // number-line y

const STAGE: Record<number, number[]> = {
  0: [2, 6, 4, 8],
  2: [-3, 1, -1, 3],
  3: [-1.34, 0.45, -0.45, 1.34],
  4: [-1.68, 1.89, 0.11, 3.68],
  6: [-1.34, 0.45, -0.45, 1.34],
};
const MU: Record<number, number> = { 0: 5, 2: 0, 4: 1, 6: 0 };
const SIG: Record<number, number> = { 0: 2.24, 3: 1, 4: 2, 6: 1 };
const FORMULA: Record<number, [string, string, Tone]> = {
  0: ['raw outputs: their scale drifts as earlier layers learn', 'mean μ = 5, spread σ ≈ 2.24', 'muted'],
  1: ['batch statistics', 'μ = (2 + 6 + 4 + 8) / 4 = 5    σ ≈ 2.24', 'accent'],
  2: ['subtract the mean', 'x − μ  →  −3, 1, −1, 3', 'accent'],
  3: ['divide by the spread', 'x̂ = (x − μ) / σ  →  mean 0, spread 1', 'accent'],
  4: ['learned scale γ and shift β', 'y = γ · x̂ + β    (here γ = 2, β = 1)', 'success'],
  5: ['inference: one example, no batch', 'use running μ ≈ 5, σ ≈ 2.24 saved in training', 'warning'],
  6: ['normalize over the batch, then scale and shift', 'training: batch μ, σ · inference: running averages', 'ink'],
};
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const vals = c.pick(STAGE);
  const mu = c.pick(MU);
  const sig = c.pick(SIG);
  const [head, body, tone] = FORMULA[s] ?? FORMULA[6]!;
  const infer = s === 5;
  const ticks = [-2, 0, 2, 4, 6, 8];
  return (
    <>
      <SceneTitle sub="one neuron, a mini-batch of 4 examples">Batch normalization</SceneTitle>

      <Cells values={infer ? [7] : vals.map(fmt)} keys={infer ? ['new'] : ['e1', 'e2', 'e3', 'e4']} x={infer ? 445 : 268} y={225} cell={110} indices={false} label={infer ? 'a single new example' : 'outputs for examples e1 … e4'} highlight={infer ? { 0: 'warning' } : { 0: 'info', 1: 'info', 2: 'info', 3: 'info' }} />

      {/* number line */}
      <Arrow from={[80, LY]} to={[920, LY]} tone="faint" width="hair" draw={false} />
      {ticks.map((t) => (
        <Label key={t} x={vx(t)} y={LY + 30} size="xs" tone="faint" mono>
          {String(t)}
        </Label>
      ))}

      {/* batch dots */}
      {['e1', 'e2', 'e3', 'e4'].map((k, i) => (
        <Place key={k} x={vx(vals[i]!)} y={LY} show={!infer}>
          <Box x={0} y={-30} w={34} h={34} radius={17} tone="info" fill="soft" glow={s === 3} glowTone="info" />
          <Label x={0} y={-72} size="xs" tone="info" mono>
            {k}
          </Label>
        </Place>
      ))}

      {/* mean marker and spread brace */}
      <Place x={vx(mu)} y={LY} show={s >= 1 && !infer}>
        <Arrow from={[0, 52]} to={[0, 8]} tone={s === 4 ? 'success' : 'accent'} width="base" />
        <Label x={0} y={72} size="sm" tone={s === 4 ? 'success' : 'accent'} mono>
          {s === 4 ? 'β = 1' : `μ = ${fmt(mu)}`}
        </Label>
      </Place>
      <Brace x1={vx(mu - sig)} x2={vx(mu + sig)} y={LY + 98} label={s === 4 ? 'γ = 2' : sig === 1 ? 'σ = 1' : `σ ≈ ${fmt(sig)}`} tone={s === 4 ? 'success' : 'accent'} show={(s >= 1 && s !== 2 && !infer) || s === 6} />

      {/* inference example */}
      <Place show={infer} delay={0.4}>
        <Box x={vx(2.79)} y={LY - 30} w={34} h={34} radius={17} tone="warning" fill="soft" glow glowTone="warning" />
        <Label x={vx(2.79)} y={LY - 72} size="xs" tone="warning" mono>
          (7 − 5) / 2.24 × 2 + 1 ≈ 2.79
        </Label>
      </Place>

      {/* formula panel */}
      <Swimlane x={90} y={600} w={820} h={110} tone={tone} active />
      <Label key={`h${s}`} x={500} y={632} size="sm" tone={tone} weight={650}>
        {head}
      </Label>
      <Label key={`b${s}`} x={500} y={676} size="sm" tone="ink" mono delay={0.3}>
        {body}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Normalize the batch',
  steps: [
    { caption: 'One neuron’s outputs for a mini-batch of 4 examples: 2, 6, 4 and 8. The next layer takes these as its inputs, and their scale **keeps drifting** as earlier weights update. Feature scaling fixed this for the raw inputs only.', duration: 11000 },
    { caption: '**Batch norm** first measures this batch: the mean μ = 5 and the standard deviation (spread) σ ≈ 2.24.', duration: 8000 },
    { caption: '**Subtract the mean**: every value slides left by 5. The batch is now centred on 0: −3, 1, −1, 3.', duration: 8000 },
    { caption: '**Divide by σ**: −1.34, 0.45, −0.45, 1.34. Mean 0, spread 1. Whatever the earlier layers do, this neuron now hands on values with a steady scale.', duration: 10000 },
    { caption: 'Then a **learned scale γ** and **shift β**, ordinary parameters trained by gradient descent. With γ = 2 and β = 1 the values spread to 2 and centre on 1. The network picks the scale that works best, and could even undo the normalization.', duration: 12000 },
    {
      caption: 'At **inference** a single example arrives, so there is no batch to average. Batch norm uses **running averages** of μ and σ collected during training: (7 − 5) / 2.24 × 2 + 1 ≈ 2.79. That is why you switch the model to evaluation mode before predicting.',
      checkpoint: {
        prompt: 'Training is done and one new example arrives. Which mean and spread does batch norm use?',
        options: ['The mean and spread of this single example', 'Running averages saved during training', 'None: batch norm is removed at inference'],
        answer: 1,
        explanation: 'One example has no meaningful batch statistics. The layer keeps running averages of μ and σ during training and uses them at inference, so the output is deterministic.',
      },
      duration: 13000,
    },
    { caption: 'Interview answer: batch norm normalizes each neuron over the mini-batch to mean 0 and spread 1, then applies a learned scale and shift. Steady input scales make training faster and allow higher learning rates. At inference it uses running averages, not batch statistics.', duration: 11500 },
  ],
  Scene,
});
