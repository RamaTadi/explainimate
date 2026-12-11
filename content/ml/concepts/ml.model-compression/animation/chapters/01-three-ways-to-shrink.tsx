'use client';
import { Arrow, BarChart, Box, Label, Matrix, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pruning info · quantization warning · distillation success (teacher ink, student success)
 *   removed / zeroed weights faint · the current technique's lane active, others dimmed
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Exact numbers: the 8 smallest |w| of the 4 × 4 matrix are zeroed (50 %).
 * Quantization with scale 0.01 = max|w| / 127: 0.83 → 83, −0.412 → −41, 0.051 → 5, −1.27 → −127, 0.337 → 34.
 * Teacher probabilities are ILLUSTRATIVE.
 */

const W = [
  [0.8, -0.05, 0.4, 0.1],
  [-0.02, 0.9, -0.15, 0.6],
  [0.3, 0.04, -0.7, -0.2],
  [0.12, -0.5, 0.03, 1.1],
];
const PRUNED = W.map((row) => row.map((v) => (Math.abs(v) < 0.25 ? 0 : v)));
const ZEROS = W.flatMap((row, r) => row.map((v, c) => ({ r, c, v }))).filter((e) => Math.abs(e.v) < 0.25).map((e) => ({ r: e.r, c: e.c, tone: 'faint' as Tone }));
const Q: [string, string][] = [
  ['0.83', '83'],
  ['−0.412', '−41'],
  ['0.051', '5'],
  ['−1.27', '−127'],
  ['0.337', '34'],
];
const fmt = (v: number | string) => (typeof v === 'number' ? (v === 0 ? '0' : v.toFixed(2).replace(/^(-?)0\./, '$1.')) : v);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const on = (k: number) => s === k || s >= 4;
  return (
    <>
      <SceneTitle sub="smaller and faster, keeping most of the accuracy">Model compression</SceneTitle>
      <Swimlane x={25} y={130} w={300} h={540} title="1 · pruning" sub="remove tiny weights" tone="info" active={s === 1} dim={s >= 1 && !on(1)} />
      <Swimlane x={350} y={130} w={300} h={540} title="2 · quantization" sub="fewer bits per number" tone="warning" active={s === 2} dim={s >= 1 && !on(2)} />
      <Swimlane x={675} y={130} w={300} h={540} title="3 · distillation" sub="small student copies" tone="success" active={s === 3} dim={s >= 1 && !on(3)} />

      {/* pruning */}
      <Matrix data={s >= 1 ? PRUNED : W} x={55} y={260} cell={60} format={fmt} highlight={s >= 1 ? ZEROS : []} />
      <Label x={175} y={555} size="xs" tone="info" show={s >= 1} delay={0.5} wrap={260}>
        half set to exactly 0
      </Label>
      <Label x={175} y={610} size="xs" tone="muted" show={s >= 1} delay={0.8} wrap={260}>
        then fine-tune briefly
      </Label>

      {/* quantization */}
      <Place show={s >= 2 || s === 0}>
        <Label x={420} y={250} size="xs" tone="faint">
          32-bit
        </Label>
        <Label x={580} y={250} size="xs" tone="warning" show={s >= 2}>
          8-bit
        </Label>
        {Q.map(([f, q], i) => (
          <Place key={f} y={300 + i * 50}>
            <Label x={420} y={0} size="sm" tone="ink" mono>
              {f}
            </Label>
            <Arrow from={[475, 0]} to={[530, 0]} tone="warning" width="hair" show={s >= 2} delay={0.3 + i * 0.12} />
            <Label x={580} y={0} size="sm" tone="warning" mono show={s >= 2} delay={0.4 + i * 0.12}>
              {q}
            </Label>
          </Place>
        ))}
        <Label x={500} y={570} size="xs" tone="warning" show={s >= 2} delay={1.1} wrap={290}>
          back: 34 × 0.01 = 0.34
        </Label>
        <Label x={500} y={615} size="sm" tone="warning" weight={650} show={s >= 2} delay={1.3}>
          4× smaller
        </Label>
      </Place>

      {/* distillation */}
      <Box x={825} y={285} w={220} h={70} label="teacher" sub="big, accurate" labelSize="sm" tone="ink" fill="surface" />
      <BarChart bars={[{ label: 'cat', value: 0.7, tone: 'success' }, { label: 'dog', value: 0.25, tone: 'success' }, { label: 'car', value: 0.05, tone: 'success' }]} x={725} y={370} w={200} h={95} max={1} format={(v) => v.toFixed(2)} show={s >= 3} />
      <Box x={825} y={625} w={130} h={56} label="student" labelSize="sm" tone="success" fill="soft" show={s >= 3} delay={0.3} glow={s === 3} glowTone="success" />
      {s >= 3 && <Travel key={`t${s}`} path={[[825, 545], [825, 600]]} label="match" tone="success" delay={0.8} duration={1} absorb />}
      <Label x={825} y={525} size="xs" tone="success" show={s >= 3} delay={0.5}>
        soft targets
      </Label>

      <Label x={500} y={715} size="sm" tone="accent" show={s >= 4} delay={0.3}>
        combine them, then re-measure accuracy and speed on the device
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to shrink',
  steps: [
    { caption: 'A big, accurate model is too large and slow for a phone. Three standard ways to shrink it, each attacking a different thing: **how many** weights, **how many bits** per weight, or **which model** at all.', duration: 10500 },
    { caption: '**Pruning**: many trained weights are close to zero and barely change the output. Set the smallest half to exactly **0**, then fine-tune briefly so the remaining weights compensate. Removing whole neurons gives a genuinely smaller layer.', duration: 12000 },
    { caption: '**Quantization**: weights are normally 32-bit decimals. Map each to an 8-bit integer with a scale, here 0.01: 0.337 becomes 34. To use it, multiply back: 0.34, a tiny rounding error. 32 → 8 bits is **4× smaller**, and integer math is faster.', duration: 13000 },
    { caption: '**Distillation**: the big **teacher** outputs probabilities such as cat 0.70, dog 0.25, car 0.05. A small **student** is trained to match them. These soft targets carry extra knowledge: it looks a bit like a dog, nothing like a car.', duration: 12500 },
    {
      caption: 'Pruning and quantization shrink the **same** model; quantization is often the quickest win. Distillation trains a **new, smaller** model, possibly a different design, so it can shrink the most. They combine well, and you always re-measure accuracy and speed on the device.',
      checkpoint: {
        prompt: 'You need a model 10× smaller with a different, simpler architecture. Which technique builds that?',
        options: ['Pruning', 'Quantization', 'Distillation'],
        answer: 2,
        explanation: 'Pruning and quantization shrink the existing model. Distillation trains a new, smaller student, of any design, to copy the teacher’s outputs.',
      },
      duration: 13500,
    },
    { caption: 'Interview answer: prune near-zero weights, quantize 32-bit floats to 8-bit integers for 4× smaller and faster math, or distil a big teacher into a small student trained on its probabilities. Combine them, then re-measure accuracy and latency on the target device.', duration: 12500 },
  ],
  Scene,
});
