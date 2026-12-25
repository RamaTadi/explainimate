'use client';
import { Box, Cells, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   GPUs ink lanes · examples (data) info · gradients warning · averaged gradient / update accent
 *   model layers (model parallelism) success · 16-bit numbers success, 32-bit muted
 * Colour says WHO; brightness says WHERE TO LOOK.
 * ILLUSTRATIVE gradients for one weight: 0.4, 0.2, 0.6, 0.0 → average 0.3 (exact).
 */

const LANE_X = [30, 270, 510, 750];
const LW = 220;
const CX = LANE_X.map((x) => x + LW / 2);
const GRADS = ['0.4', '0.2', '0.6', '0.0'];
const BATCH_X = 236; // left edge of the 8-example batch
const cell = (i: number) => BATCH_X + i * 66 + 30;
const AR: Point = [500, 655];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dp = s <= 4;
  return (
    <>
      <SceneTitle sub={dp ? 'data parallelism: same model everywhere, different data' : s === 5 ? 'model parallelism: split the model itself' : s === 6 ? 'mixed precision: smaller numbers, with safeguards' : 'data parallelism, model parallelism, mixed precision'}>Training on many GPUs</SceneTitle>

      <Place show={dp}>
        <Cells values={['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8']} x={BATCH_X} y={175} cell={60} indices={false} highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info', 5: 'info', 6: 'info', 7: 'info' }} dim={s >= 1 ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
        {LANE_X.map((x, g) => (
          <Swimlane key={g} x={x} y={240} w={LW} h={370} title={`GPU ${g + 1}`} tone="ink" active={s === 2} />
        ))}
        {CX.map((x, g) => (
          <Box key={g} x={x} y={395} w={170} h={60} label="model copy" sub={s >= 4 ? 'w − lr × 0.3' : 'same weights w'} labelSize="sm" tone={s >= 4 ? 'accent' : 'ink'} fill="surface" glow={s === 4} />
        ))}
        {/* split the batch: two examples per GPU */}
        {s >= 1 &&
          CX.map((x, g) => (
            <Place key={`d${g}`}>
              <Travel key={`a${g}-${s >= 1}`} path={[[cell(2 * g), 205], [x - 35, 315]]} label={`x${2 * g + 1}`} tone="info" delay={0.2 + g * 0.1} duration={0.9} size="xs" w={52} />
              <Travel key={`b${g}-${s >= 1}`} path={[[cell(2 * g + 1), 205], [x + 35, 315]]} label={`x${2 * g + 2}`} tone="info" delay={0.3 + g * 0.1} duration={0.9} size="xs" w={52} />
            </Place>
          ))}
        {/* local gradients */}
        {CX.map((x, g) => (
          <Label key={`g${g}`} x={x} y={480} size="md" tone="warning" mono show={s >= 2} delay={0.4 + g * 0.15}>
            {`g = ${GRADS[g]}`}
          </Label>
        ))}
        <Label x={500} y={630} size="xs" tone="faint" show={s === 2}>
          each GPU: forward and backward pass on its own 2 examples
        </Label>
        {/* all-reduce */}
        <Box x={AR[0]} y={AR[1]} w={500} h={56} label={s >= 3 ? 'all-reduce: average = 0.3' : 'all-reduce'} labelSize="sm" tone="accent" fill="soft" show={s >= 3} glow={s === 3} />
        {s === 3 &&
          CX.map((x, g) => (
            <Place key={`r${g}`}>
              <Travel path={[[x, 505], [x, 580], [AR[0] + (g - 1.5) * 90, 640]]} label={GRADS[g]} tone="warning" delay={0.3} duration={1} size="xs" absorb />
              <Travel path={[[AR[0] + (g - 1.5) * 90, 640], [x, 580], [x, 545]]} label="0.3" tone="accent" delay={1.6} duration={1} size="xs" />
            </Place>
          ))}
        {s >= 4 &&
          CX.map((x, g) => (
            <Label key={`u${g}`} x={x} y={545} size="sm" tone="accent" mono>
              0.3
            </Label>
          ))}
      </Place>

      {/* model parallelism */}
      <Place show={s === 5}>
        {LANE_X.map((x, g) => (
          <Swimlane key={g} x={x} y={200} w={LW} h={380} title={`GPU ${g + 1}`} tone="ink" />
        ))}
        {CX.map((x, g) => (
          <Box key={g} x={x} y={390} w={160} h={90} label={`layers ${3 * g + 1}–${3 * g + 3}`} labelSize="sm" tone="success" fill="soft" delay={g * 0.15} />
        ))}
        {CX.slice(0, 3).map((x, g) => (
          <Travel key={g} path={[[x + 80, 390], [CX[g + 1]! - 80, 390]]} label="act" tone="success" size="xs" delay={0.8 + g * 0.9} duration={0.8} absorb />
        ))}
        <Label x={500} y={650} size="sm" tone="success" wrap={940}>
          too big for one GPU: split the layers, pass activations along
        </Label>
      </Place>

      {/* mixed precision */}
      <Place show={s >= 6}>
        <Meter x={170} y={250} w={660} h={30} value={1} tone="muted" label="32-bit numbers: memory per value" valueLabel="1×" />
        <Meter x={170} y={360} w={660} h={30} value={0.5} tone="success" label="16-bit numbers: memory per value" valueLabel="½×" delay={0.5} />
        <Box x={300} y={520} w={360} h={110} label="32-bit master weights" sub="updates are not rounded away" labelSize="sm" tone="ink" fill="surface" delay={0.9} />
        <Box x={700} y={520} w={360} h={110} label="loss scaling" sub="small gradients don’t round to 0" labelSize="sm" tone="success" fill="soft" delay={1.2} />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Split the batch',
  steps: [
    { caption: 'Training is too slow on one GPU. With **data parallelism**, each of 4 GPUs holds a **full copy** of the model, with identical weights. Here is one mini-batch of 8 examples.', duration: 10000 },
    { caption: 'The batch is **split**: 2 examples go to each GPU.', duration: 6500 },
    { caption: 'Each GPU runs the forward and backward pass on its own slice and gets its **own gradient**. For one weight: 0.4, 0.2, 0.6 and 0.0. They disagree, because each saw different data.', duration: 10500 },
    {
      caption: 'An **all-reduce**: every GPU sends its gradient and receives the combined result, the **average**, 0.3. Every GPU now holds the same number.',
      checkpoint: {
        prompt: 'What must happen to the four different gradients before the GPUs update their weights?',
        options: ['Each GPU uses its own gradient', 'They are averaged and every GPU gets the same result', 'Only GPU 1’s gradient is used'],
        answer: 1,
        explanation: 'If each GPU used its own gradient, the copies would drift apart. Averaging (an all-reduce) gives the same gradient as one GPU would get on the full batch, and keeps every copy identical.',
      },
      duration: 11500,
    },
    { caption: 'Every GPU applies the **same update** with 0.3, so the copies stay identical. That equals training on one GPU with the full batch of 8, only faster. The price: exchanging gradients every step.', duration: 11000 },
    { caption: '**Model parallelism** is different: when the model itself is too big for one GPU’s memory, its layers are split across GPUs and the activations (each layer’s outputs) flow from one to the next.', duration: 11000 },
    { caption: '**Mixed precision**: do most of the math in **16-bit** numbers instead of 32-bit, halving memory and running much faster. A 32-bit master copy of the weights receives the updates, and **loss scaling** stops tiny gradients from rounding to zero.', duration: 12500 },
    { caption: 'Interview answer: data parallelism copies the model onto every GPU, splits each batch, averages gradients with an all-reduce and applies the same update so copies stay in sync. Model parallelism splits a model too big for one GPU. Mixed precision computes in 16-bit with a 32-bit master copy.', duration: 13500 },
  ],
  Scene,
});
