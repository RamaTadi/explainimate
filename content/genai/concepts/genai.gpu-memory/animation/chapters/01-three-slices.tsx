'use client';
import { Box, Brace, CodeBlock, Counter, Label, Meter, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the GPU memory bar ink · weights info · KV cache accent
 *   activations warning · "does not fit" danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Numbers computed in Python: 7e9 × 2 bytes = 14 GB; KV per token = 2 × 32 × 4096 × 2 B
 * = 524,288 B, × 4,096 tokens ≈ 2.15 GB. The 24 GB GPU and 1 GB of activations are illustrative.
 */

const X0 = 80; // left edge of the memory bar
const W = 840; // bar width = 24 GB
const PER_GB = W / 24;
const BAR_Y = 280;
const BAR_H = 84;
const WEIGHTS = 14;
const ACT = 1;
const KV = 2.15;
const seg = (start: number, gb: number) => ({ x: X0 + (start + gb / 2) * PER_GB, w: gb * PER_GB });

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chats = s <= 2 ? 0 : s === 3 || s === 4 ? 1 : 5;
  const used = WEIGHTS + (s >= 4 ? ACT : 0) + Math.min(chats, 4) * KV;
  const bar = s <= 6;
  const kvStart = WEIGHTS + (s >= 4 ? ACT : 0);
  const w = seg(0, WEIGHTS);
  const a = seg(WEIGHTS, ACT);
  return (
    <>
      <SceneTitle sub="what has to fit on the card">Why models need GPU memory</SceneTitle>

      <Place show={bar}>
        <Label x={X0} y={BAR_Y - 70} anchor="start" size="sm" tone="muted" weight={650}>
          GPU memory: 24 GB (illustrative)
        </Label>
        <Counter x={X0 + W} y={BAR_Y - 64} anchor="end" size="md" value={s === 0 ? 0 : used} format={(v) => `${v.toFixed(1)} GB used`} tone="ink" />
        <Box x={X0 + W / 2} y={BAR_Y + BAR_H / 2} w={W} h={BAR_H} fill="none" tone="faint" dashed radius={8} />
        <Box x={w.x} y={BAR_Y + BAR_H / 2} w={w.w} h={BAR_H - 12} tone="info" fill="soft" label="weights: 14 GB" labelSize="sm" show={s >= 1} glow={s === 1} glowTone="info" radius={6} />
        <Box x={a.x} y={BAR_Y + BAR_H / 2} w={a.w} h={BAR_H - 12} tone="warning" fill="soft" show={s >= 4} glow={s === 4} glowTone="warning" radius={4} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = seg(kvStart + i * KV, KV);
          const over = i === 4;
          return (
            <Box key={i} x={k.x} y={BAR_Y + BAR_H / 2} w={k.w - 4} h={BAR_H - 12} tone={over ? 'danger' : 'accent'} fill="soft" dashed={over} label={over ? '5th' : 'KV'} labelSize="sm" show={i < chats} delay={s === 5 ? 0.3 + i * 0.35 : 0} glow={(s === 3 && i === 0) || (s === 5 && over)} glowTone={over ? 'danger' : 'accent'} radius={4} />
          );
        })}
      </Place>

      {/* step 1-2: weights arithmetic and precision */}
      <CodeBlock x={80} y={430} w={680} show={s === 1 || s === 2} code={'params = 7e9\nprint(params * 2 / 1e9)   # 14.0 GB at 16-bit'} highlight={[2]} />
      <Label x={860} y={470} size="sm" tone="info" wrap={220} show={s === 1} delay={0.6}>
        every token reads every weight, so all of them must be here
      </Label>
      <Place show={s === 2}>
        <Meter x={500} y={580} w={420} value={14 / 14} tone="info" label="16-bit" valueLabel="14 GB" delay={0.2} />
        <Meter x={500} y={640} w={420} value={7 / 14} tone="info" label="8-bit" valueLabel="7 GB" delay={0.5} />
        <Meter x={500} y={700} w={420} value={3.5 / 14} tone="info" label="4-bit" valueLabel="3.5 GB" delay={0.8} />
        <Label x={80} y={640} anchor="start" size="sm" tone="muted" wrap={380}>
          fewer bits per weight (quantization) shrinks this slice
        </Label>
      </Place>

      {/* step 3: KV cache */}
      <Place show={s === 3}>
        <CodeBlock x={80} y={430} w={840} code={'kv_per_token = 2 * 32 * 4096 * 2  # bytes per token\nprint(kv_per_token * 4096 / 1e9)  # 2.147... GB per chat'} highlight={[2]} />
        <Label x={500} y={600} size="sm" tone="accent" wrap={760} delay={0.6}>
          the KV cache: keys and values kept for every past token, in every layer
        </Label>
      </Place>

      {/* step 4: activations */}
      <Label x={a.x} y={BAR_Y + BAR_H + 40} size="sm" tone="warning" show={s === 4} delay={0.4}>
        activations (illustrative 1 GB)
      </Label>
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={s === 4} delay={0.8}>
        the working numbers of the step being computed; freed when it ends
      </Label>

      {/* step 5-6: concurrency */}
      <Brace x1={seg(kvStart, 0).x} x2={seg(kvStart + 4 * KV, 0).x} y={BAR_Y + BAR_H + 14} label="4 chats fit" tone="accent" show={s === 5 || s === 6} />
      <Label x={500} y={540} size="sm" tone="danger" wrap={760} show={s === 5} delay={2.2}>
        the 5th chat runs past 24 GB: it has to wait, or the server runs out of memory
      </Label>
      <Label x={500} y={560} size="md" tone="accent" weight={650} wrap={820} show={s === 6}>
        weights decide whether the model loads; the KV cache decides how many users fit
      </Label>

      {/* step 7: training */}
      <Place show={s === 7}>
        <Meter x={120} y={300} w={760} h={28} value={14 / 112} tone="info" label="serving: weights" valueLabel="14 GB" delay={0.2} />
        <Meter x={120} y={420} w={760} h={28} value={1} tone="danger" label="full training: weights + gradients + optimizer state" valueLabel="≈ 112 GB" duration={2} delay={0.6} />
        <Label x={500} y={540} size="sm" tone="muted" wrap={760} delay={1.6}>
          about 16 bytes per parameter, before activations: several GPUs, or a trick like LoRA
        </Label>
      </Place>

      {/* step 8: interview card */}
      <Place show={s === 8} delay={0.3}>
        <Box x={500} y={420} w={860} h={280} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          memory = weights + KV cache + activations
        </Label>
        <Label x={100} y={385} anchor="start" size="sm" tone="info">
          weights: parameters × bytes (7B at 16-bit ≈ 14 GB)
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="accent">
          KV cache: grows with tokens × chats at once
        </Label>
        <Label x={100} y={495} anchor="start" size="sm" tone="warning">
          activations: small, temporary; training needs far more
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Weights, KV cache and activations',
  steps: [
    { caption: 'A model with 7 billion parameters, 7B, and a GPU with 24 GB of memory (an illustrative size). Does it fit, and how many people can it serve at once?', duration: 8500 },
    { caption: 'First the **weights**. Memory = parameters × bytes per parameter. At 16-bit each weight takes 2 bytes: 7 billion × 2 = **14 GB**. All of it must sit on the card, because every new token reads every weight.', duration: 12000 },
    { caption: 'Store each weight in fewer bits and this slice shrinks: about 7 GB at 8-bit, 3.5 GB at 4-bit. That is **quantization**, trading a little quality for memory.', duration: 10000 },
    {
      caption: 'Second, the **KV cache**: each past token\'s keys and values, kept in every layer so they are never recomputed. For this 7B shape that is about 0.5 MB per token, so one 4,096-token chat holds about **2 GB**.',
      duration: 13000,
      notes: 'Shape assumed: 32 layers, width 4,096, 16-bit, one key and one value head per attention head. Models that share key-value heads have a smaller cache.',
    },
    { caption: 'Third, **activations**: the temporary numbers for the step being computed right now. During serving they are small and freed as soon as the step finishes.', duration: 9000 },
    {
      caption: 'Now more people chat at once. Each chat needs its own KV cache. Four long chats fit; the **fifth runs past 24 GB**.',
      checkpoint: {
        prompt: 'Weights take 14 GB and activations about 1 GB. Each 4,096-token chat needs about 2.15 GB of KV cache. How many such chats fit in 24 GB?',
        options: ['1', '4', '10'],
        answer: 1,
        explanation: '24 − 14 − 1 = 9 GB left, and 9 ÷ 2.15 ≈ 4.2, so four chats fit and a fifth does not.',
      },
      duration: 12000,
    },
    { caption: 'So the weights decide whether a model loads at all, and the **KV cache decides how many users one GPU can serve**. Longer chats or more users mean more cache.', duration: 10000 },
    { caption: 'Training is far bigger. Besides weights, it stores a **gradient** for every weight and the optimizer\'s running averages: roughly 16 bytes per parameter, about **112 GB** for 7B.', duration: 11000 },
    { caption: 'Interview answer: memory = weights (parameters × bytes, so 7B at 16-bit is about 14 GB) + a KV cache that grows with tokens and concurrent chats + small activations. Training needs several times more.', duration: 11000 },
  ],
  Scene,
});
