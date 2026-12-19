'use client';
import { Box, Counter, Label, Matrix, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   frozen weight matrix W faint/muted · LoRA matrices B and A accent
 *   their product B·A (the update) warning · merged result success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * All matrix values are illustrative, computed with NumPy.
 */

const W = [
  [0.5, -0.2, 0.1, 0.3],
  [0.0, 0.4, -0.3, 0.2],
  [0.6, 0.1, 0.2, -0.1],
  [-0.2, 0.3, 0.5, 0.0],
];
const B0 = [[0], [0], [0], [0]];
const B1 = [[1], [0], [2], [-1]];
const A = [[0.1, 0.2, 0.3, 0.1]];
const mul = (b: number[][], a: number[][]) => b.map((r) => a[0]!.map((v) => Math.round(r[0]! * v * 10) / 10));
const ZERO = mul(B0, A);
const BA = mul(B1, A);
const MERGED = W.map((r, i) => r.map((v, j) => Math.round((v + BA[i]![j]!) * 10) / 10));
const f1 = (v: number | string) => (typeof v === 'number' ? (Object.is(v, -0) ? '0.0' : v.toFixed(1)) : v);

const CELL = 72;
const WX = 40;
const WY = 180;
const DX = 410;
const BX = 410;
const BY = 520;
const AX = 500;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const matrices = s <= 4;
  const trained = s >= 4;
  const delta = s <= 2 ? W.map((r) => r.map(() => '?')) : s === 3 ? ZERO : BA;
  return (
    <>
      <SceneTitle sub="freeze W, learn its change as B·A">LoRA: low-rank adaptation</SceneTitle>

      {/* the frozen matrix W (or the merged one at step 6) */}
      <Place show={matrices || s === 6}>
        <Matrix data={s === 6 ? MERGED : W} x={WX} y={WY} cell={CELL} format={f1} label={s === 6 ? 'W + B·A (merged)' : 'W (frozen)'} rowHighlight={s === 6 ? { 0: 'success', 2: 'success', 3: 'success' } : {}} />
        <Label x={WX + 2 * CELL} y={WY + 4 * CELL + 40} size="sm" tone="faint" wrap={300} show={s <= 1}>
          real size: 4096 × 4096
        </Label>
      </Place>
      <Label x={(WX + 4 * CELL + DX) / 2} y={WY + 2 * CELL} size="lg" tone="muted" show={matrices && s >= 1}>
        +
      </Label>

      {/* the change: full-size ΔW, or B·A */}
      <Place show={matrices && s >= 1}>
        <Matrix data={delta} x={DX} y={WY} cell={CELL} format={f1} label={s === 1 ? 'ΔW (full size)' : 'ΔW = B·A'} highlight={s >= 4 ? [0, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c2) => ({ r, c: c2, tone: 'warning' as const }))) : []} />
      </Place>
      <Label x={DX + 2 * CELL} y={WY + 4 * CELL + 40} size="sm" tone="danger" wrap={300} show={s === 1} delay={0.4}>
        16 numbers to learn here, 16.8 million for real
      </Label>

      {/* B (column) and A (row) */}
      <Place show={matrices && s >= 2}>
        <Matrix data={trained ? B1 : B0} x={BX} y={BY} cell={48} format={(v) => String(v)} label="B" colHighlight={{ 0: 'accent' }} />
        <Matrix data={A} x={AX} y={BY + 20} cell={64} format={f1} label="A" rowHighlight={{ 0: 'accent' }} />
        <Label x={AX + 128} y={BY + 130} size="sm" tone="accent" wrap={260}>
          {trained ? 'trained: 8 numbers' : 'B starts at zero'}
        </Label>
      </Place>

      {/* right column: per-step explanation */}
      <Label x={850} y={320} size="sm" tone="accent" wrap={250} show={s === 2} delay={0.6}>
        B is 4 × r, A is r × 4; here r = 1
      </Label>
      <Label x={850} y={320} size="sm" tone="success" wrap={250} show={s === 3} delay={0.5}>
        B·A = 0: output identical to the original model
      </Label>
      <Label x={850} y={320} size="sm" tone="warning" wrap={250} show={s === 4} delay={0.5}>
        every row is a multiple of A: one direction, rank 1
      </Label>

      {/* step 5: the real counts */}
      <Place show={s === 5}>
        <Box x={500} y={430} w={860} h={240} tone="ink" fill="surface" />
        <Counter x={290} y={400} value={16777216} size="lg" tone="faint" label="FULL ΔW: 4096 × 4096" />
        <Counter x={710} y={400} value={65536} size="lg" tone="accent" label="LORA, r = 8: 2 × 4096 × 8" delay={0.6} />
        <Label x={500} y={500} size="md" tone="accent" weight={650} delay={1.2}>
          about 0.4% of the numbers
        </Label>
      </Place>

      {/* step 6: merge */}
      <Label x={680} y={300} size="sm" tone="success" wrap={520} show={s === 6} delay={0.5}>
        after training, add B·A into W once: one matrix, no extra work per answer
      </Label>
      <Label x={680} y={430} size="sm" tone="muted" wrap={520} show={s === 6} delay={1.1}>
        or keep B and A apart: a few MB per task, swapped on one shared base
      </Label>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          LoRA: W frozen, update learned as B·A
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="accent">
          B is d × r, A is r × d, rank r small (e.g. 8)
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="success">
          B starts at zero: training starts from the original model
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="warning">
          a tiny fraction of weights; merge into W after training
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Two thin matrices beside a frozen one',
  steps: [
    { caption: 'A layer inside a large language model multiplies its input by a weight matrix **W**. Here is a toy 4 × 4 one; a real one is about 4096 × 4096, some 16.8 million numbers. LoRA keeps W **frozen**.', duration: 11000 },
    { caption: 'Full fine-tuning would learn a change **ΔW** (delta W) as big as W itself: every one of those millions of numbers trains.', duration: 8500 },
    {
      caption: '**LoRA (low-rank adaptation)** instead learns two thin matrices: a column-shaped **B** and a row-shaped **A**. Their width **r** is the **rank**; here r = 1. Only B and A train.',
      duration: 11000,
    },
    {
      caption: 'B starts as all zeros, so **B·A is all zeros** and the layer computes exactly W·x. Training begins from the original pretrained model, not from a random change.',
      checkpoint: {
        prompt: 'B starts as all zeros and A is random. Before any training, how does the LoRA model\'s output compare with the original model\'s?',
        options: ['Identical', 'Slightly noisy', 'Completely different'],
        answer: 0,
        explanation: 'Anything times a zero matrix is zero, so B·A = 0 and W·x + B·A·x = W·x. Training starts exactly where the pretrained model was.',
      },
      duration: 11000,
    },
    { caption: 'Training fills in B and A. Their product is a full 4 × 4 update from just 8 numbers. Every row is a multiple of A: the change can push in only **one direction**. That is what rank 1 means; rank r allows r directions.', duration: 13000 },
    { caption: 'At real size: a full ΔW has 16.8 million numbers. LoRA with r = 8 has 2 × 4096 × 8 = **65,536**, about 0.4%. It works because the change one task needs is usually simple.', duration: 11000 },
    { caption: 'After training, add B·A into W once: the **merged** matrix answers as fast as the original. Or keep B and A apart, a few megabytes per task, and swap them on one shared base model.', duration: 11000 },
    { caption: 'Interview answer: LoRA freezes each weight matrix and learns its update as B·A, two thin matrices of small rank r. It trains a tiny fraction of the weights, starts from the original model because B begins at zero, and can be merged so inference costs nothing extra.', duration: 12000 },
  ],
  Scene,
});
