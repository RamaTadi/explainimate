'use client';
import { Box, Label, Place, SceneTitle, Swimlane, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   GPU 1 info · GPU 2 success · model layers ink
 *   activations in flight warning · partial results being combined accent
 *   "does not fit" danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * 70e9 × 2 bytes = 140 GB; the 80 GB GPU is illustrative. 8 strips stand for 80 layers (10 each).
 */

const RANGES = ['1–10', '11–20', '21–30', '31–40', '41–50', '51–60', '61–70', '71–80'];
const G1 = 270; // GPU 1 lane centre x
const G2 = 730; // GPU 2 lane centre x
const HW = 150; // width of half a layer strip

type Mode = 'whole' | 'pipe' | 'tensor';
function half(i: number, side: 0 | 1, mode: Mode) {
  if (mode === 'whole') return { x: 500 + (side ? HW / 2 : -HW / 2), y: 200 + i * 52, h: 44 };
  if (mode === 'pipe') {
    const g = i < 4 ? G1 : G2;
    return { x: g + (side ? HW / 2 : -HW / 2), y: 250 + (i % 4) * 62, h: 50 };
  }
  return { x: side ? G2 : G1, y: 232 + i * 40, h: 32 };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode: Mode = s === 0 ? 'whole' : s <= 3 ? 'pipe' : s <= 6 ? 'tensor' : 'tensor';
  const layers = s <= 6;
  const lanes = s >= 1 && s <= 6;
  return (
    <>
      <SceneTitle sub="pipeline: split by layers · tensor: split every layer">Serving a model too big for one GPU</SceneTitle>

      <Swimlane x={60} y={160} w={420} h={400} title="GPU 1" tone="info" show={lanes} active={s === 2 || s >= 4} />
      <Swimlane x={520} y={160} w={420} h={400} title="GPU 2" tone="success" show={lanes} active={s === 2 || s >= 4} focusDelay={s === 2 ? 1.4 : 0} />

      {/* the layer strips, each drawn as two halves so tensor mode can pull them apart */}
      <Place show={layers}>
        {RANGES.map((r, i) =>
          ([0, 1] as const).map((side) => {
            const p = half(i, side, mode);
            const lbl = mode === 'tensor' ? `${r} ${side ? 'right' : 'left'}` : side ? r : 'layers';
            return <Box key={`${i}-${side}`} x={p.x} y={p.y} w={HW - 4} h={p.h} tone={mode === 'whole' ? 'ink' : side && mode === 'tensor' ? 'success' : mode === 'tensor' ? 'info' : i < 4 ? 'info' : 'success'} fill="soft" label={lbl} labelSize="sm" radius={6} />;
          }),
        )}
      </Place>

      {/* step 0: does not fit */}
      <Place show={s === 0}>
        <Box x={500} y={174 + 238 / 2} w={340} h={238} tone="danger" fill="none" dashed />
        <Label x={720} y={210} anchor="start" size="sm" tone="danger" wrap={250}>
          one GPU: 80 GB (illustrative)
        </Label>
        <Label x={280} y={390} anchor="end" size="sm" tone="muted" wrap={230}>
          70B at 16-bit: 140 GB of weights
        </Label>
        <Label x={500} y={640} size="sm" tone="danger" wrap={800} delay={0.6}>
          the rest of the layers have nowhere to go
        </Label>
      </Place>

      {/* pipeline: activations hand off once */}
      {s === 2 && <Travel key="act" path={[[G1, 200], [G1, 470], [500, 470], [500, 250], [G2, 250], [G2, 470]]} tone="warning" label="activations" duration={2.8} />}
      <Label x={500} y={640} size="sm" tone="info" wrap={820} show={s === 1} delay={0.5}>
        each GPU holds 70 GB: half the layers, whole
      </Label>
      <Label x={500} y={630} size="sm" tone="warning" wrap={820} show={s === 2} delay={2.6}>
        one small hand-off per stage: works even between servers
      </Label>
      <Place show={s === 3}>
        <Label x={920} y={575} anchor="end" size="sm" tone="faint">
          requests A, B, C, D over time →
        </Label>
        <Timeline x={80} y={590} w={840} laneH={48} labelW={130} domain={[0, 6]} lanes={[
          { id: 'g1', label: 'GPU 1', segments: [{ start: 0, end: 1, tone: 'info', label: 'A' }, { start: 1, end: 2, ghost: true, label: 'idle' }, { start: 2, end: 3, tone: 'info', label: 'B' }, { start: 3, end: 4, tone: 'info', label: 'C' }, { start: 4, end: 5, tone: 'info', label: 'D' }] },
          { id: 'g2', label: 'GPU 2', segments: [{ start: 0, end: 1, ghost: true, label: 'idle' }, { start: 1, end: 2, tone: 'success', label: 'A' }, { start: 3, end: 4, tone: 'success', label: 'B' }, { start: 4, end: 5, tone: 'success', label: 'C' }, { start: 5, end: 6, tone: 'success', label: 'D' }] },
        ]} />
      </Place>

      {/* tensor: both GPUs work on every layer, then combine */}
      {s === 5 &&
        [0, 1, 2].map((i) => (
          <g key={`x${i}`}>
            <Travel key={`r${i}`} path={[[G1 + 80, 232 + i * 40], [G2 - 80, 232 + i * 40]]} tone="accent" w={30} h={22} duration={0.6} delay={0.4 + i * 0.8} absorb />
            <Travel key={`l${i}`} path={[[G2 - 80, 232 + i * 40], [G1 + 80, 232 + i * 40]]} tone="accent" w={30} h={22} duration={0.6} delay={0.4 + i * 0.8} absorb />
          </g>
        ))}
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.6}>
        each GPU holds half of every matrix (70 GB) and both work on the same token at once
      </Label>
      <Label x={500} y={630} size="sm" tone="accent" wrap={820} show={s === 5} delay={2.4}>
        combine partial results after every layer: many exchanges per token
      </Label>
      <Label x={500} y={630} size="md" tone="accent" weight={650} wrap={860} show={s === 6}>
        tensor inside one server (fast links) · pipeline across servers
      </Label>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={880} h={300} tone="ink" fill="surface" />
        <Label x={90} y={320} anchor="start" size="sm" weight={650}>
          70B at 16-bit = 140 GB: split across GPUs
        </Label>
        <Label x={90} y={375} anchor="start" size="sm" tone="info">
          pipeline: blocks of layers per GPU, pass activations
        </Label>
        <Label x={90} y={430} anchor="start" size="sm" tone="success">
          tensor: slice every layer, combine after each layer
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="warning">
          first try shrinking it: 4-bit 70B ≈ 35 GB
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Split by layers or split every layer',
  steps: [
    { caption: 'A 70-billion-parameter model at 16-bit needs 70 billion × 2 bytes = **140 GB** for its weights. One large GPU holds about 80 GB (illustrative). The model cannot load on one card.', duration: 11000 },
    { caption: '**Pipeline parallelism** splits by depth: GPU 1 holds layers 1–40, GPU 2 holds layers 41–80. Each card now holds about 70 GB.', duration: 9000 },
    { caption: 'A token runs through GPU 1\'s layers, then its **activations**, the numbers one layer hands to the next, travel once to GPU 2, which finishes the pass. Communication is one small hand-off.', duration: 11500 },
    { caption: 'The catch: with one request, the GPUs take turns and one is always **idle**. Feed many requests, like an assembly line, and both stay busy. Pipelining adds capacity, not speed for one request.', duration: 12000 },
    { caption: '**Tensor parallelism** splits by width instead: every layer\'s weight matrices are cut in half. GPU 1 holds the left half of every layer, GPU 2 the right half.', duration: 10500 },
    {
      caption: 'Both GPUs compute their half of the same layer for the same token **at the same time**, then **combine** their partial results before the next layer. That happens after every layer.',
      checkpoint: {
        prompt: 'Which split needs very fast links between the GPUs?',
        options: ['Pipeline: split by layers', 'Tensor: split every layer', 'Neither'],
        answer: 1,
        explanation: 'Tensor parallelism must exchange partial results after every layer, many times per token. Pipeline parallelism hands activations over only once per stage.',
      },
      duration: 12000,
    },
    { caption: 'So the usual recipe: **tensor parallelism inside one server**, where GPUs share fast links, and pipeline parallelism across servers when one server is not enough.', duration: 10000 },
    { caption: 'Interview answer: split the model. Pipeline parallelism gives each GPU a block of layers and passes activations along; tensor parallelism slices every layer and combines after each. And first check whether quantization makes it fit on fewer GPUs.', duration: 12500 },
  ],
  Scene,
});
