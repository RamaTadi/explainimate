'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input x info · the layers' branch F(x) warning · the skip connection (shortcut) success
 *   gradient in flight accent · a vanished gradient danger
 * Gradient numbers are illustrative: plain layers multiply by 0.5 each (0.5^k computed below);
 * along the shortcut route each block passes the gradient back multiplied by exactly 1.
 */

const Y = 340;
const XIN = 90;
const L1 = 300;
const L2 = 500;
const PLUS = 690;
const OUT = 870;
const SHORT: readonly [number, number][] = [
  [XIN + 30, Y - 30],
  [200, 225],
  [400, 205],
  [600, 225],
  [PLUS - 12, Y - 30],
];

const NL = 8;
const gx = (k: number) => 150 + (k - 1) * 100; // layer 1 (left) … layer 8 (right, next to the loss)
const plainGrad = (k: number) => 0.5 ** (NL + 1 - k);
const fmt = (v: number) => (v >= 0.1 ? v.toFixed(2).replace(/0$/, '') : v.toFixed(3));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hook = s === 0;
  const block = s >= 1 && s <= 4;
  const grads = s === 5 || s === 6;
  const card = s >= 7;

  return (
    <>
      <SceneTitle sub="output = F(x) + x">Skip connections (ResNet)</SceneTitle>

      {/* hook: deeper plain nets train worse */}
      <Place show={hook}>
        <Label x={500} y={230} size="sm" tone="muted" wrap={820}>
          training error of plain networks (illustrative)
        </Label>
        <Meter x={250} y={340} w={500} h={28} value={0.35} tone="info" label="plain, 20 layers" valueLabel="lower" />
        <Meter x={250} y={460} w={500} h={28} value={0.55} tone="danger" label="plain, 56 layers" valueLabel="higher" delay={0.6} />
        <Label x={500} y={580} size="sm" tone="danger" wrap={820} delay={1.6}>
          more layers, worse even on the training data: not overfitting
        </Label>
      </Place>

      {/* the residual block */}
      <Place show={block}>
        <Box x={XIN} y={Y} w={70} h={60} tone="info" fill="soft" label="x" mono labelSize="md" />
        <Arrow from={[XIN + 35, Y]} to={[L1 - 75, Y]} tone="faint" />
        <Box x={L1} y={Y} w={150} h={70} tone="warning" fill="soft" label="layer" sub="conv + ReLU" labelSize="sm" />
        <Arrow from={[L1 + 75, Y]} to={[L2 - 75, Y]} tone="faint" />
        <Box x={L2} y={Y} w={150} h={70} tone="warning" fill="soft" label="layer" sub="conv" labelSize="sm" />
        <Arrow from={[L2 + 75, Y]} to={[PLUS - 30, Y]} tone="warning" />
        <Label x={(L2 + 75 + PLUS - 30) / 2} y={Y + 32} size="sm" mono tone="warning">
          F(x)
        </Label>
        <Box x={PLUS} y={Y} w={60} h={60} radius={30} tone={s >= 3 ? 'accent' : 'ink'} fill="surface" label="+" labelSize="lg" glow={s === 3 || s === 4} />
        <Arrow from={[PLUS + 30, Y]} to={[OUT - 80, Y]} tone="faint" />
        <Box x={OUT} y={Y} w={150} h={70} tone="ink" fill="surface" label="F(x) + x" mono labelSize="sm" show={s >= 3} glow={s === 3} />
        <Label x={OUT} y={Y + 60} size="xs" tone="muted" show={s >= 3}>
          then ReLU
        </Label>
        <Travel key={`branch${s}`} path={[[XIN + 35, Y], [PLUS - 30, Y]]} duration={1.6} tone="warning" w={18} h={18} absorb show={s === 1} delay={0.4} />
      </Place>
      <Place show={block && s >= 2}>
        {SHORT.slice(1).map((p, i) => (
          <Arrow key={i} from={SHORT[i]!} to={p} tone="success" head={i === SHORT.length - 2 ? 'end' : 'none'} width="bold" />
        ))}
        <Label x={400} y={180} size="sm" tone="success" weight={650}>
          skip connection: x, unchanged
        </Label>
        <Travel key={`skip${s}`} path={SHORT} duration={1.4} tone="info" w={18} h={18} absorb show={s === 2} delay={0.4} />
      </Place>

      <Label x={500} y={510} size="sm" tone="warning" wrap={860} show={s === 1} delay={1}>
        the layers compute F(x)
      </Label>
      <Label x={500} y={510} size="sm" tone="ink" wrap={860} show={s === 3} delay={0.6}>
        the layers only learn the change: F(x) = wanted − x
      </Label>
      <Place show={s === 4}>
        <Label x={500} y={500} size="md" mono tone="ink">
          F(x) = 0  →  output = x
        </Label>
        <Label x={500} y={570} size="sm" tone="success" wrap={860} delay={0.8}>
          an unneeded block just passes its input through: adding blocks does no harm
        </Label>
      </Place>

      {/* the gradient, plain vs residual */}
      <Place show={grads}>
        <Swimlane x={40} y={190} w={920} h={200} title="plain network: each layer × 0.5 (illustrative)" tone="danger" active={s === 5} dim={s === 6} />
        <Swimlane x={40} y={420} w={920} h={240} title="residual network: shortcut route × 1 per block" tone="success" active={s === 6} dim={s === 5} />
        <Label x={500} y={700} size="sm" tone="muted" show>
          gradient travels from the loss (right) back to layer 1 (left)
        </Label>
        {Array.from({ length: NL }, (_, i) => i + 1).map((k) => {
          const g = plainGrad(k);
          return (
            <Box key={`p${k}`} x={gx(k)} y={300} w={80} h={60} tone={g < 0.02 ? 'danger' : 'warning'} fill="soft" opacity={Math.max(0.25, Math.min(1, (Math.log10(g) + 3) / 3))} label={fmt(g)} mono labelSize="xs" delay={(NL - k) * 0.25} />
          );
        })}
        <Travel key={`gp${s}`} path={[[960, 300], [gx(1), 300]]} duration={2.4} tone="accent" w={16} h={16} absorb show={s === 5} />
        <Place show={s === 6}>
          <Arrow from={[gx(NL) + 40, 500]} to={[gx(1) - 40, 500]} tone="success" width="bold" />
          {Array.from({ length: NL }, (_, i) => i + 1).map((k) => (
            <Box key={`r${k}`} x={gx(k)} y={600} w={80} h={60} tone="warning" fill="soft" label="layer" labelSize="xs" opacity={0.6} />
          ))}
          {Array.from({ length: NL }, (_, i) => i + 1).map((k) => (
            <Label key={`v${k}`} x={gx(k)} y={535} size="xs" mono tone="success" delay={(NL - k) * 0.25}>
              1
            </Label>
          ))}
          <Travel key="gr" path={[[960, 500], [gx(1), 500]]} duration={2.4} tone="accent" w={16} h={16} glow />
        </Place>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={380} tone="ink" fill="surface" />
        <Label x={140} y={290} anchor="start" size="md" mono tone="ink">
          output = F(x) + x
        </Label>
        <Label x={140} y={360} anchor="start" size="sm" tone="warning">
          layers learn only the change; zero change = identity
        </Label>
        <Label x={140} y={410} anchor="start" size="sm" tone="success">
          gradient flows back through the shortcuts unchanged
        </Label>
        <Label x={140} y={460} anchor="start" size="sm" tone="muted">
          shapes must match: else a 1 × 1 conv reshapes x
        </Label>
        <Label x={140} y={530} anchor="start" size="sm" tone="ink" show={s >= 8}>
          result: 50 to 100+ layers train well (ResNet)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Add the input back',
  steps: [
    { caption: 'A puzzle: a deeper network should do at least as well as a shallower one. Yet stacking more plain layers often made even the **training** error worse. Not overfitting: the deep network simply failed to train.', duration: 11000 },
    { caption: 'A **residual block** starts like any block: the input x goes through two layers, here a convolution with ReLU and another convolution. Call their result **F(x)**.', duration: 9500 },
    { caption: 'The twist: a **skip connection** carries x around the layers, **unchanged**.', duration: 6500 },
    { caption: 'The two are **added**: output = F(x) + x, then ReLU. Now the layers only have to learn the **change** to x, called the residual, not the whole output.', duration: 10000 },
    {
      caption: 'If a block isn’t useful, its weights can shrink to zero. Then F(x) = 0 and the block outputs **x unchanged**. So adding blocks should never make the network worse.',
      checkpoint: {
        prompt: 'The two layers inside a residual block learn to output all zeros. What does the block output?',
        options: ['Zeros', 'Its input x, unchanged', 'Random noise'],
        answer: 1,
        explanation: 'Output = F(x) + x = 0 + x = x. The block becomes the identity, which is easy to learn.',
      },
      duration: 10500,
    },
    { caption: 'Now training. In a **plain** network, the gradient from the loss is multiplied by every layer’s factor on its way back. At 0.5 per layer (illustrative) it shrinks to 0.004 by layer 1: it **vanishes**.', duration: 11500 },
    { caption: 'In a **residual** network, at each addition one copy of the gradient goes back through the **shortcut** multiplied by exactly 1. So there is always a route to the early layers where the gradient arrives intact.', duration: 11500 },
    { caption: 'One practical detail: adding needs F(x) and x to have the same shape. When a block changes the number of channels or the size, the shortcut uses a small 1 × 1 convolution to reshape x.', duration: 10000 },
    { caption: 'Interview answer: a residual block outputs F(x) + x. The layers only learn the change, a block can easily become the identity, and the gradient flows back through the shortcuts unchanged, so networks with 50 to 100+ layers train well.', duration: 11000 },
  ],
  Scene,
});
