'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input image ink · convolution stages info · pooling stages warning · dense classifier success
 *   the data in flight accent
 * Illustrative network for 32 × 32 colour images and 10 classes. Parameter counts computed below.
 */

type Stage = { id: string; name: string; dims: string; size: number; layers: number; tone: Tone; x: number; step: number; sees?: string };
const STAGES: Stage[] = [
  { id: 'in', name: 'image', dims: '32×32×3', size: 32, layers: 3, tone: 'ink', x: 80, step: 0 },
  { id: 'c1', name: 'conv 1', dims: '32×32×16', size: 32, layers: 6, tone: 'info', x: 225, step: 1, sees: 'edges, colour blobs' },
  { id: 'p1', name: 'pool', dims: '16×16×16', size: 16, layers: 6, tone: 'warning', x: 365, step: 2 },
  { id: 'c2', name: 'conv 2', dims: '16×16×32', size: 16, layers: 9, tone: 'info', x: 490, step: 3, sees: 'corners, textures, shapes' },
  { id: 'p2', name: 'pool', dims: '8×8×32', size: 8, layers: 9, tone: 'warning', x: 615, step: 4 },
];
const CY = 400;
const scale = (n: number) => n * 7.5;
const FLAT_X = 740;
const OUT_X = 880;
const CLASSES = [
  { name: 'cat', p: '0.91' },
  { name: 'dog', p: '0.06' },
  { name: 'car', p: '0.01' },
];

const PARAMS = {
  conv1: 3 * 3 * 3 * 16 + 16,
  conv2: 3 * 3 * 16 * 32 + 32,
  dense: 8 * 8 * 32 * 10 + 10,
  mlp: 32 * 32 * 3 * 1000 + 1000,
};
const fmt = (n: number) => n.toLocaleString('en-US');

function Stack({ st, on, focus }: { st: Stage; on: boolean; focus: boolean }) {
  const h = scale(st.size);
  return (
    <Place show={on}>
      {Array.from({ length: st.layers }, (_, i) => st.layers - 1 - i).map((d) => (
        <Box key={d} x={st.x + d * 6} y={CY - d * 6} w={Math.max(26, h * 0.35)} h={h} radius={4} tone={st.tone} fill={d === 0 ? 'soft' : 'surface'} strokeWidth="hair" glow={focus && d === 0} glowTone={st.tone} />
      ))}
      <Label x={st.x + 20} y={CY - 190} size="sm" tone={st.tone} weight={650}>
        {st.name}
      </Label>
      <Label x={st.x + 20} y={CY + 250} size="xs" mono tone="muted">
        {st.dims}
      </Label>
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 6;
  const recap = s >= 7;
  const dim = card || recap;

  return (
    <>
      <SceneTitle sub="conv → pool → conv → pool → dense">A CNN, end to end</SceneTitle>

      <Place show={!dim}>
        {STAGES.map((st, i) => (
          <g key={st.id}>
            <Stack st={st} on={s >= st.step} focus={s === st.step} />
            {i > 0 && <Arrow from={[STAGES[i - 1]!.x + 40, CY + 160]} to={[st.x - 10, CY + 160]} tone="faint" width="hair" show={s >= st.step} />}
            {i > 0 && s === st.step && <Travel key={`t${s}`} path={[[STAGES[i - 1]!.x + 30, CY], [st.x, CY]]} duration={0.9} tone="accent" w={20} h={20} absorb />}
          </g>
        ))}

        {/* flatten + dense */}
        <Place show={s >= 5}>
          <Box x={FLAT_X} y={CY} w={22} h={300} radius={4} tone="success" fill="soft" strokeWidth="hair" />
          <Label x={FLAT_X} y={CY - 190} size="sm" tone="success" weight={650}>
            flatten
          </Label>
          <Label x={FLAT_X} y={CY + 250} size="xs" mono tone="muted">
            2048
          </Label>
          <Label x={OUT_X + 10} y={CY - 190} size="sm" tone="success" weight={650}>
            dense
          </Label>
          {CLASSES.map((k, i) => (
            <g key={k.name}>
              <Arrow from={[FLAT_X + 14, CY - 120 + i * 120]} to={[OUT_X - 50, CY - 80 + i * 80]} tone="faint" head="none" width="hair" delay={0.6} />
              <Box x={OUT_X + 10} y={CY - 80 + i * 80} w={120} h={56} radius={8} tone="success" fill={i === 0 ? 'soft' : 'surface'} label={`${k.name} ${k.p}`} mono labelSize="xs" glow={i === 0 && s === 5} glowTone="success" delay={1 + i * 0.2} />
            </g>
          ))}
          <Label x={OUT_X + 10} y={CY + 170} size="xs" tone="muted" delay={1.6}>
            … 10 classes
          </Label>
          <Travel key="tflat" path={[[STAGES[4]!.x + 40, CY], [FLAT_X, CY], [OUT_X - 50, CY - 80]]} duration={1.2} tone="accent" w={20} h={20} absorb show={s === 5} />
        </Place>

        {/* what each conv layer detects */}
        <Label x={STAGES[1]!.x + 20} y={CY + 300} size="xs" tone="info" wrap={190} show={s >= 1 && s <= 5} delay={1}>
          {STAGES[1]!.sees!}
        </Label>
        <Label x={STAGES[3]!.x + 20} y={CY + 300} size="xs" tone="info" wrap={190} show={s >= 3 && s <= 5} delay={1}>
          {STAGES[3]!.sees!}
        </Label>
      </Place>

      <Label x={500} y={140} size="sm" tone="warning" show={s === 2 || s === 4} delay={1}>
        width and height halve; channels stay
      </Label>
      <Label x={500} y={140} size="sm" tone="info" show={s === 3} delay={1}>
        each filter reads all 16 maps and sees a wider area of the image
      </Label>
      <Label x={500} y={140} size="sm" tone="success" show={s === 5} delay={1.6}>
        dense layers combine the features into class probabilities
      </Label>

      {/* parameter count */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={410} w={840} h={380} tone="ink" fill="surface" />
        <Label x={130} y={270} anchor="start" size="sm" mono tone="info">
          {`conv 1: 3×3×3 × 16 + 16  = ${fmt(PARAMS.conv1)}`}
        </Label>
        <Label x={130} y={320} anchor="start" size="sm" mono tone="info">
          {`conv 2: 3×3×16 × 32 + 32 = ${fmt(PARAMS.conv2)}`}
        </Label>
        <Label x={130} y={370} anchor="start" size="sm" mono tone="success">
          {`dense:  2048 × 10 + 10   = ${fmt(PARAMS.dense)}`}
        </Label>
        <Label x={130} y={450} anchor="start" size="sm" mono tone="danger">
          {`MLP, 1,000 neurons on raw pixels = ${fmt(PARAMS.mlp)}`}
        </Label>
        <Label x={130} y={530} anchor="start" size="sm" tone="ink" wrap={740}>
          a filter’s weights are reused at every position, so image size doesn’t matter
        </Label>
      </Place>

      {/* hierarchy recap */}
      <Place show={recap} delay={0.2}>
        {[
          ['edges', 'info'],
          ['shapes', 'info'],
          ['parts', 'info'],
          ['objects', 'success'],
        ].map(([t, tone], i) => (
          <g key={t}>
            <Box x={170 + i * 220} y={420} w={170} h={80} tone={tone as Tone} fill="soft" label={t} labelSize="md" delay={0.3 + i * 0.4} />
            {i > 0 && <Arrow from={[170 + (i - 1) * 220 + 85, 420]} to={[170 + i * 220 - 85, 420]} tone="faint" delay={0.3 + i * 0.4} />}
          </g>
        ))}
        <Label x={500} y={300} size="sm" tone="muted" delay={0.2}>
          deeper layers see wider areas and combine simpler features
        </Label>
        <Label x={500} y={540} size="sm" tone="ink" delay={2}>
          feature extractor (conv + pool) → classifier (dense)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From pixels to a label',
  steps: [
    { caption: 'The goal: label a small colour photo, 32 × 32 pixels with 3 channels, as one of 10 classes. A **convolutional neural network (CNN)** does it in a few stages (illustrative sizes).', duration: 9000 },
    { caption: '**Conv 1**: 16 filters of 3 × 3 slide over the image, followed by ReLU (negatives become 0). With padding the size stays 32 × 32, giving 16 feature maps. Its filters learn **edges and colour blobs**.', duration: 11500 },
    { caption: '**Max pooling** halves the width and height: 16 × 16, still 16 channels.', duration: 6500 },
    { caption: '**Conv 2**: 32 filters, each reading all 16 maps at once. After pooling, its 3 × 3 window covers a bigger area of the original image, so it combines edges into **corners, textures and simple shapes**.', duration: 11500 },
    { caption: 'Pool again: 8 × 8 × 32. Notice the trend: the maps get **smaller** while the number of **channels grows**.', duration: 8000 },
    { caption: '**Flatten** the maps into 2,048 numbers. A **dense** (fully connected) layer turns them into 10 class scores, and softmax turns scores into probabilities: cat 0.91.', duration: 10000 },
    {
      caption: 'Count the weights: the conv layers need about **5,000** together, while one dense layer of 1,000 neurons on the raw pixels would need about **3 million**. Each filter is reused at every position, so its size doesn’t depend on the image size.',
      checkpoint: {
        prompt: 'Conv 1 has only 448 parameters although the image has 3,072 numbers. Why?',
        options: ['Pooling removes most of the weights', 'Each 3 × 3 filter’s weights are shared across all positions', 'ReLU sets most weights to zero'],
        answer: 1,
        explanation: 'A filter has 3 × 3 × 3 weights plus a bias, reused everywhere in the image: 16 filters × 28 = 448, whatever the image size.',
      },
      duration: 12500,
    },
    { caption: 'The result is a **feature hierarchy**: edges, then shapes, then object parts, then whole objects. The conv and pool layers are a **feature extractor**, the dense layers a **classifier**, all trained together by backpropagation.', duration: 11000 },
    { caption: 'Interview answer: a CNN stacks conv + ReLU and pooling blocks that build a hierarchy of features while maps shrink and channels grow, then flattens into dense layers that output class probabilities. Shared filters keep the parameter count small.', duration: 11000 },
  ],
  Scene,
});
