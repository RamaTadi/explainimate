'use client';
import { Box, Label, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   vanishing (factor 0.25, sigmoid) info · exploding (factor 1.5) danger · healthy (factor 1) success
 *   the gradient in flight from the loss warning
 * Colour says WHO; brightness (opacity of each layer's box) says HOW MUCH GRADIENT IT GETS.
 * Values: gradient at layer k (counting back from the loss) = factor^(11 − k); layer 1 gets factor^10.
 * 0.25^10 = 9.5e-7, 1.5^10 = 57.7 (checked in Python).
 */

const LAYERS = Array.from({ length: 10 }, (_, i) => i + 1); // 1 = input side, 10 = output side
const LX = (k: number) => 110 + (k - 1) * 84;
type Row = { id: string; title: string; factor: number; tone: Tone; y: number; own: number[] };
const ROWS: Row[] = [
  { id: 'v', title: 'sigmoid layers: each × 0.25 (at most)', factor: 0.25, tone: 'info', y: 150, own: [1, 2, 3] },
  { id: 'e', title: 'large weights: each × 1.5', factor: 1.5, tone: 'danger', y: 330, own: [4] },
  { id: 'h', title: 'ReLU and good init: each × about 1', factor: 1, tone: 'success', y: 510, own: [5] },
];
const RH = 160;
const grad = (f: number, k: number) => f ** (11 - k);
function fmt(v: number) {
  if (v >= 10) return v.toFixed(0);
  if (v >= 0.1) return v.toFixed(2).replace(/0$/, '');
  let e = Math.floor(Math.log10(v));
  let m = Math.round(v / 10 ** e);
  if (m === 10) {
    m = 1;
    e += 1;
  }
  return `${m}e${e}`;
}
/** Brightness of a box: how much gradient arrives (log scale, 1e-6 → faint, ≥1 → full). */
const level = (v: number) => Math.max(0.12, Math.min(1, (Math.log10(v) + 6) / 6));

// sweep target per step: reveal layers from 10 down to `v`
const SWEEP: Record<string, Record<number, number[]>> = {
  v: { 0: [11], 1: [11, 7], 2: [7, 1], 3: [1] },
  e: { 0: [11], 4: [11, 1] },
  h: { 0: [11], 5: [11, 1] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 6;
  return (
    <>
      <SceneTitle sub="backprop multiplies the gradient once per layer">Vanishing and exploding gradients</SceneTitle>
      <Label x={LX(1)} y={135} size="xs" tone="faint" show={!card}>
        layer 1 (input side)
      </Label>
      <Label x={LX(10)} y={135} size="xs" tone="faint" show={!card}>
        layer 10 ← loss
      </Label>

      {ROWS.map((r) => {
        const started = s >= r.own[0]! || (r.id === 'v' && s >= 1);
        const mine = r.own.includes(s);
        const dim = card || (s >= 1 && s <= 5 && !mine);
        const values = c.pick(SWEEP[r.id]!);
        return (
          <g key={r.id}>
            <Swimlane x={30} y={r.y} w={940} h={RH} title={r.title} tone={r.tone} active={mine} dim={dim} show={started || s === 0} />
            {mine && values.length > 1 && values[0] === 11 && (
              <Travel path={[[985, r.y + 105], [LX(10) + 40, r.y + 105]]} duration={0.5} tone="warning" w={22} h={22} absorb />
            )}
            <Sweep values={values} duration={values.length > 1 ? (values[0]! - values[1]!) * 0.55 : 0} delay={0.5} ease="linear">
              {(v) => (
                <Place opacity={dim ? 0.3 : 1}>
                  {LAYERS.map((k) => {
                    const g = grad(r.factor, k);
                    const on = k >= v - 0.001 && started;
                    return (
                      <Box key={k} x={LX(k)} y={r.y + 105} w={74} h={56} tone={on ? r.tone : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} opacity={on ? level(g) : 0.5}>
                        {on && (
                          <Label size="xs" mono weight={650}>
                            {fmt(g)}
                          </Label>
                        )}
                      </Box>
                    );
                  })}
                </Place>
              )}
            </Sweep>
          </g>
        );
      })}

      <Label x={500} y={700} size="sm" tone="info" show={s === 2} delay={4} wrap={900}>
        layer 1 gets about one millionth of the gradient
      </Label>
      <Label x={500} y={700} size="sm" tone="info" show={s === 3} wrap={900}>
        early weights barely move: they stop learning, the loss stalls
      </Label>
      <Label x={500} y={700} size="sm" tone="danger" show={s === 4} delay={5.5} wrap={900}>
        × 58 at layer 1: huge updates, loss jumps, can become NaN
      </Label>
      <Label x={500} y={700} size="sm" tone="success" show={s === 5} delay={5.5} wrap={900}>
        every layer gets a usable gradient
      </Label>

      {/* fixes */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={800} h={330} tone="ink" fill="surface" />
        <Label x={130} y={305} anchor="start" size="sm" tone="ink" weight={650}>
          Fixes: keep each layer’s factor close to 1
        </Label>
        <Label x={130} y={355} anchor="start" size="sm" tone="success">
          ReLU: slope exactly 1 for positive inputs
        </Label>
        <Label x={130} y={400} anchor="start" size="sm" tone="success">
          Xavier / He initialization: weights at the right scale
        </Label>
        <Label x={130} y={445} anchor="start" size="sm" tone="success">
          normalization layers (batch norm): steady scale
        </Label>
        <Label x={130} y={490} anchor="start" size="sm" tone="success">
          skip (residual) connections: a path with factor 1
        </Label>
        <Label x={130} y={535} anchor="start" size="sm" tone="danger">
          gradient clipping: cap the size when it explodes
        </Label>
      </Place>

      <Label x={500} y={720} size="sm" tone="ink" wrap={940} show={s === 7}>
        many factors below 1 → vanishes · above 1 → explodes
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Multiplied layer by layer',
  steps: [
    { caption: 'A deep network with 10 layers. In backpropagation the gradient starts at the loss, on the right, and travels back to layer 1. At every layer it is **multiplied by that layer’s local slope**: roughly its weight times its activation’s slope.', duration: 11500 },
    { caption: 'Sigmoid layers. The sigmoid’s slope is **at most 0.25**, so with weights near 1 each layer cuts the gradient to a quarter or less: 0.25, 0.06, 0.016, 0.004…', duration: 10000 },
    {
      caption: 'By layer 1 the gradient is 0.25¹⁰ ≈ **0.000001**, shown as 1e-6: one millionth. That is the **vanishing gradient**: the signal fades to almost nothing on its way back.',
      checkpoint: {
        prompt: 'Each of 10 layers multiplies the gradient by 0.25. Roughly how much of it reaches layer 1?',
        options: ['About 0.025', 'About 0.001', 'About 0.000001'],
        answer: 2,
        explanation: 'Repeated multiplication compounds: 0.25¹⁰ ≈ 9.5 × 10⁻⁷, about a millionth. Ten times 0.25 would be 2.5, but the factors multiply, they do not add.',
      },
      duration: 10500,
    },
    { caption: 'Consequence: a weight’s update is proportional to its gradient, so the **early layers barely change**. They stop learning, and the loss stalls although the network is deep.', duration: 9500 },
    { caption: 'The opposite: with large weights each factor is above 1, say 1.5. Now the gradient **explodes**: 1.5¹⁰ ≈ **58** at layer 1. Updates are huge, the loss jumps around and can overflow to NaN (not a number).', duration: 11000 },
    { caption: 'Healthy training keeps each factor **close to 1**. ReLU has slope 1 for positive inputs, and good initialization keeps the weights at the right scale, so every layer gets a usable gradient.', duration: 10000 },
    { caption: 'The fixes all aim at that: **ReLU**, **Xavier/He initialization**, **normalization** layers, **skip connections** that give the gradient a factor-1 shortcut, and **gradient clipping** to cap an exploding gradient.', duration: 11000 },
    { caption: 'Interview answer: backprop multiplies the gradient by each layer’s local slope, so over many layers it vanishes when the factors are below 1, as with sigmoid, or explodes when above 1. Fix with ReLU, Xavier/He init, normalization, residual connections and clipping.', duration: 10500 },
  ],
  Scene,
});
