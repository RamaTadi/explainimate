'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   frozen base weights W info (4-bit = dashed, unpacked 16-bit = solid)
 *   LoRA matrices B and A accent · data flowing forward warning
 *   gradients flowing back success · memory over budget danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Memory figures for a 7B model, before activations: 7e9 × 2 B = 14 GB, 7e9 × 0.5 B = 3.5 GB,
 * full fine-tuning ≈ 16 B per parameter = 112 GB; adapters + their training state ≈ 1 GB (illustrative).
 */

const LAYER_Y = 330;
const WX = 330;
const ADX = 330;
const ADY = 490;
const OUT_X = 760;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const layer = s >= 1 && s <= 5;
  const fourBit = s >= 2;
  const meters = s === 0 || s === 6;
  return (
    <>
      <SceneTitle sub="LoRA with the frozen base stored in 4-bit">QLoRA: quantized LoRA</SceneTitle>

      {/* the layer: frozen W plus the trainable B·A */}
      <Place show={layer}>
        <Label x={60} y={LAYER_Y} size="sm" tone="muted" anchor="start">
          input x
        </Label>
        <Box x={WX} y={LAYER_Y} w={fourBit && s !== 3 ? 230 : 320} h={fourBit && s !== 3 ? 110 : 150} tone="info" fill="soft" dashed={fourBit && s !== 3} label={s === 3 ? 'W unpacked to 16-bit' : fourBit ? 'W in 4-bit' : 'W in 16-bit'} labelSize="sm" sub="frozen" tag="base weights" glow={s === 2 || s === 3} glowTone="info" />
        <Box x={ADX - 50} y={ADY} w={70} h={70} tone="accent" fill="soft" label="B" glow={s === 4} />
        <Box x={ADX + 50} y={ADY} w={110} h={46} tone="accent" fill="soft" label="A" glow={s === 4} />
        <Label x={ADX + 140} y={ADY} size="sm" tone="accent" anchor="start">
          16-bit, trained
        </Label>
        <Arrow from={[WX + 170, LAYER_Y]} to={[OUT_X - 60, LAYER_Y]} tone="muted" />
        <Arrow from={[ADX + 110, ADY - 30]} to={[OUT_X - 60, LAYER_Y + 30]} tone="accent" dashed />
        <Box x={OUT_X + 40} y={LAYER_Y} w={190} h={70} tone="ink" fill="surface" label="W·x + B·A·x" labelSize="sm" mono />
      </Place>
      <Label x={WX} y={LAYER_Y - 120} size="sm" tone="info" show={s === 2} delay={0.6}>
        7B base: 14 GB → 3.5 GB
      </Label>

      {/* step 3: forward pass with on-the-fly unpacking */}
      {s === 3 && <Travel key="fwd" path={[[150, LAYER_Y], [WX, LAYER_Y], [OUT_X - 110, LAYER_Y]]} tone="warning" label="x" duration={2} />}
      <Label x={500} y={640} size="sm" tone="info" wrap={820} show={s === 3} delay={0.4}>
        unpacked (dequantized) only for this multiplication, then thrown away
      </Label>

      {/* step 4: backward pass */}
      {s === 4 && <Travel key="bwd" path={[[OUT_X - 60, LAYER_Y], [WX, LAYER_Y], [WX, ADY - 70], [ADX - 50, ADY - 50]]} tone="success" label="gradient" duration={2.2} />}
      <Label x={500} y={640} size="sm" tone="success" wrap={820} show={s === 4} delay={1.8}>
        gradients pass through W but only B and A change; W needs no optimizer state
      </Label>

      {/* step 5: why quality holds */}
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 5}>
        4-bit rounding adds a small error to the base; the full-precision adapters learn on top of it
      </Label>

      {/* memory bars, scaled to a 24 GB GPU */}
      <Place show={meters}>
        <Label x={100} y={250} anchor="start" size="sm" tone="muted" weight={650}>
          fine-tuning a 7B model on a 24 GB GPU (before activations)
        </Label>
        <Meter x={100} y={340} w={800} h={26} value={1} tone="danger" label="full fine-tuning" valueLabel="≈ 112 GB: does not fit" duration={1.4} />
        <Meter x={100} y={450} w={800} h={26} value={15 / 24} tone="info" label="LoRA: 16-bit base + adapters" valueLabel="≈ 15 GB" duration={1.2} delay={0.4} />
        <Meter x={100} y={560} w={800} h={26} value={s === 6 ? 4.5 / 24 : 0} tone="accent" label="QLoRA: 4-bit base + adapters" valueLabel={s === 6 ? '< 5 GB' : '?'} duration={1.2} delay={0.8} />
      </Place>
      <Label x={500} y={660} size="sm" tone="info" wrap={800} show={s === 0} delay={1.4}>
        LoRA trains little, but its frozen base still fills 14 GB
      </Label>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={280} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          QLoRA = LoRA on a 4-bit frozen base
        </Label>
        <Label x={100} y={385} anchor="start" size="sm" tone="info">
          4-bit: the frozen base, unpacked per multiplication
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="accent">
          16-bit and trained: only the LoRA matrices
        </Label>
        <Label x={100} y={495} anchor="start" size="sm" tone="warning">
          7B base 14 GB → 3.5 GB; steps a bit slower
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A 4-bit frozen base, 16-bit adapters',
  steps: [
    { caption: 'Fine-tuning a 7-billion-parameter (7B) model on a 24 GB GPU. Full fine-tuning needs about 112 GB. LoRA trains only small adapters, but its frozen base still sits in 16-bit: about **14 GB**.', duration: 12000 },
    { caption: 'One layer in LoRA: the big frozen matrix **W** in 16-bit, and the two thin trainable matrices **B** and **A** beside it. The output is W·x + B·A·x.', duration: 9500 },
    { caption: '**QLoRA (quantized LoRA)** rounds every frozen weight to **4-bit**, half a byte. The base shrinks to a quarter: 14 GB becomes **3.5 GB**. B and A stay in 16-bit.', duration: 11000 },
    { caption: 'Forward pass: the layer **unpacks** (dequantizes) its 4-bit W into 16-bit numbers just for this multiplication, computes W·x + B·A·x, then throws the unpacked copy away.', duration: 11000 },
    {
      caption: 'Backward pass: the **gradients** flow back through the unpacked W and land on **B and A**. Only the adapters change; W stays frozen in 4-bit and needs no optimizer state.',
      checkpoint: {
        prompt: 'In QLoRA, which weights receive updates during training?',
        options: ['The 4-bit base weights', 'Only the 16-bit LoRA matrices B and A', 'Both'],
        answer: 1,
        explanation: 'The base is frozen. Gradients pass through it, because B·A sits after it in the network, but only B and A are updated.',
      },
      duration: 12000,
    },
    { caption: 'Why quality holds up: 4-bit rounding adds a small error to the base, and the full-precision adapters learn on top of the rounded model. Results are usually close to 16-bit LoRA.', duration: 10500 },
    { caption: 'The memory bill: the saving is the base itself, so a 7B fine-tune drops to **under 5 GB** before activations. The price is time: unpacking every layer on every step makes steps slower.', duration: 11500 },
    { caption: 'Interview answer: QLoRA stores the frozen base in 4-bit and trains 16-bit LoRA adapters. Weights are dequantized on the fly, gradients flow through them to the adapters only, and a 7B base shrinks from 14 GB to 3.5 GB.', duration: 12000 },
  ],
  Scene,
});
