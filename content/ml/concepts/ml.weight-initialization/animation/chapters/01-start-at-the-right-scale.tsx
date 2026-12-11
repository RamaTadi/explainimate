'use client';
import { Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   all zeros danger · too small info · too large warning · Xavier success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Data: simulated in Python (numpy, seed 0). 1,000 random inputs through 5 tanh layers of
 * 256 neurons; weights drawn from a normal distribution with the stated spread.
 * Histograms of each layer's outputs over [−1, 1], 15 bins, scaled to the tallest bin.
 */

const HIST: Record<string, number[][]> = {
  zero: [[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]],
  small: [[0.0, 0.0, 0.0, 0.0, 0.04, 0.27, 0.73, 1.0, 0.73, 0.27, 0.04, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]],
  large: [[0.99, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.02, 1.0], [0.99, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.02, 1.0], [1.0, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.02, 1.0], [1.0, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.02, 0.99], [1.0, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.02, 0.99]],
  xavier: [[1.0, 0.85, 0.73, 0.65, 0.6, 0.58, 0.56, 0.55, 0.57, 0.59, 0.61, 0.66, 0.73, 0.85, 0.98], [0.21, 0.58, 0.77, 0.89, 0.94, 0.97, 0.97, 1.0, 0.98, 0.96, 0.93, 0.89, 0.78, 0.58, 0.21], [0.03, 0.21, 0.45, 0.66, 0.81, 0.92, 0.97, 1.0, 0.99, 0.92, 0.81, 0.65, 0.45, 0.21, 0.03], [0.0, 0.07, 0.25, 0.47, 0.68, 0.85, 0.96, 1.0, 0.96, 0.85, 0.69, 0.48, 0.25, 0.07, 0.0], [0.0, 0.03, 0.14, 0.34, 0.58, 0.8, 0.95, 1.0, 0.94, 0.8, 0.59, 0.34, 0.14, 0.03, 0.0]],
};
const SPREAD: Record<string, number[]> = {
  zero: [0, 0, 0, 0, 0],
  small: [0.157, 0.025, 0.004, 0.001, 0.0],
  large: [0.975, 0.974, 0.974, 0.974, 0.974],
  xavier: [0.629, 0.486, 0.406, 0.355, 0.32],
};
type Row = { id: string; title: string; sub: string; tone: Tone; own: number };
const ROWS: Row[] = [
  { id: 'zero', title: 'all zeros', sub: 'all weights 0', tone: 'danger', own: 1 },
  { id: 'small', title: 'too small', sub: 'spread 0.01', tone: 'info', own: 3 },
  { id: 'large', title: 'too large', sub: 'spread 1.0', tone: 'warning', own: 4 },
  { id: 'xavier', title: 'Xavier', sub: 'spread 1/16', tone: 'success', own: 5 },
];
const RY = (i: number) => 150 + i * 132;
const RH = 120;
const COLS = [325, 445, 565, 685, 805];
const HW = 108;
const HH = 62;
const BIN = HW / 15;

function Hist({ data, cx, base, tone, delay }: { data: number[]; cx: number; base: number; tone: Tone; delay: number }) {
  return (
    <>
      <Box x={cx} y={base + 1} w={HW + 8} h={2} radius={1} tone="faint" fill="solid" delay={delay} />
      <Box x={cx} y={base + 1} w={2} h={8} radius={1} tone="faint" fill="solid" delay={delay} />
      {data.map((v, j) =>
        v > 0.005 ? <Box key={j} x={cx - HW / 2 + (j + 0.5) * BIN} y={base - (Math.max(v, 0.04) * HH) / 2} w={BIN - 1.5} h={Math.max(v, 0.04) * HH} radius={1.5} tone={tone} fill="solid" delay={delay} strokeWidth="hair" /> : null,
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 6;
  return (
    <>
      <SceneTitle sub="histograms of each layer's outputs, 5 tanh layers of 256 neurons">Weight initialization</SceneTitle>
      {COLS.map((x, k) => (
        <Label key={k} x={x} y={135} size="xs" tone="faint" show={!card}>
          {`layer ${k + 1}`}
        </Label>
      ))}
      <Label x={960} y={135} anchor="end" size="xs" tone="faint" show={!card && s >= 3}>
        spread
      </Label>

      {ROWS.map((r, i) => {
        const shown = s >= r.own || s === 0;
        const mine = s === r.own || (r.id === 'zero' && s === 2);
        const dim = card || (s >= 1 && s <= 5 && !mine);
        const y = RY(i);
        return (
          <g key={r.id}>
            <Swimlane x={30} y={y} w={940} h={RH} title={r.title} sub={r.sub} tone={r.tone} active={mine} dim={dim} show={shown} />
            <Place show={s >= r.own} opacity={dim ? 0.3 : 1}>
              {COLS.map((x, k) => (
                <Hist key={k} data={HIST[r.id]![k]!} cx={x} base={y + 92} tone={r.tone} delay={s === r.own ? 0.3 + k * 0.45 : 0} />
              ))}
              <Label x={960} y={y + 62} anchor="end" size="xs" mono tone={r.tone} delay={s === r.own ? 2.6 : 0}>
                {`${SPREAD[r.id]![0]!.toFixed(2)}→${SPREAD[r.id]![4]!.toFixed(2)}`}
              </Label>
            </Place>
          </g>
        );
      })}

      <Label x={500} y={715} size="sm" tone="muted" show={s === 0} wrap={920}>
        each panel: how a layer’s 256 outputs spread out between −1 and 1
      </Label>
      <Label x={500} y={715} size="sm" tone="danger" show={s === 2} delay={0.4} wrap={920}>
        same output → same gradient → same update: 256 copies of one neuron
      </Label>
      <Label x={500} y={715} size="sm" tone="info" show={s === 3} delay={2.8} wrap={920}>
        the spread shrinks every layer: signals and gradients vanish
      </Label>
      <Label x={500} y={715} size="sm" tone="warning" show={s === 4} delay={2.8} wrap={920}>
        pinned at −1 and +1, where tanh is flat: gradients vanish too
      </Label>
      <Label x={500} y={715} size="sm" tone="success" show={s === 5} delay={2.8} wrap={920}>
        Xavier: variance 1/n (tanh, sigmoid) · He: variance 2/n (ReLU)
      </Label>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={780} h={270} tone="ink" fill="surface" />
        <Label x={140} y={335} anchor="start" size="sm" tone="ink" weight={650}>
          Two rules for the starting weights
        </Label>
        <Label x={140} y={385} anchor="start" size="sm" tone="danger">
          random, never all equal: breaks the symmetry
        </Label>
        <Label x={140} y={430} anchor="start" size="sm" tone="success">
          scaled by n, the inputs per neuron:
        </Label>
        <Label x={160} y={475} anchor="start" size="sm" mono tone="success">
          Xavier variance 1/n · He variance 2/n
        </Label>
        <Label x={140} y={520} anchor="start" size="sm" tone="muted">
          biases can start at zero
        </Label>
      </Place>
      <Label x={500} y={715} size="sm" tone="ink" wrap={920} show={s === 7}>
        random to break symmetry · scaled to keep the spread steady
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Start at the right scale',
  steps: [
    { caption: 'A network of 5 layers, each with 256 neurons using **tanh**, an activation that squashes numbers into −1 to 1. We push 1,000 random inputs through and draw a **histogram** of each layer’s outputs: how widely they spread.', duration: 11500 },
    { caption: 'Start every weight at **zero**. Each neuron’s weighted sum is 0, so every output in every layer is exactly 0: one spike in the middle. Every neuron in a layer is doing exactly the same thing.', duration: 10000 },
    {
      caption: 'Worse, it never recovers. Identical neurons get **identical gradients**, so they make identical updates and stay copies forever: the layer acts like one neuron. Random starting weights **break this symmetry**.',
      checkpoint: {
        prompt: 'All weights in a layer start equal. After many training steps, will its neurons have learned different features?',
        options: ['Yes, the gradients will push them apart', 'No, they stay identical copies', 'Only if the learning rate is large'],
        answer: 1,
        explanation: 'Equal weights give equal outputs, equal gradients and equal updates, at every step. Nothing ever makes them differ, so weights must start random.',
      },
      duration: 11000,
    },
    { caption: 'Random but **too small**, spread 0.01. Each layer adds up 256 tiny products, so its outputs are narrower than its inputs: spread 0.16, then 0.03, then almost 0. Signals, and the gradients that flow back, **vanish**.', duration: 11500 },
    { caption: 'Random but **too large**, spread 1.0. The sums are huge, so tanh pins almost every output at −1 or +1. There tanh is flat, its slope is about 0, and the gradients vanish again.', duration: 10500 },
    { caption: '**Xavier** initialization scales the weights to the number of inputs n: variance 1/n, here a spread of 1/16. The histograms keep a healthy shape layer after layer. For ReLU, **He** initialization uses variance 2/n, because ReLU zeroes half its inputs.', duration: 12000 },
    { caption: 'So the two rules: start **random**, never all equal, and **scale by n**, the number of inputs per neuron. Biases can simply start at zero.', duration: 8000 },
    { caption: 'Interview answer: equal weights make every neuron in a layer identical forever, so weights start random. Their scale keeps each layer’s output spread steady: too small vanishes, too large explodes or saturates. Xavier uses variance 1/n, He 2/n for ReLU.', duration: 10500 },
  ],
  Scene,
});
