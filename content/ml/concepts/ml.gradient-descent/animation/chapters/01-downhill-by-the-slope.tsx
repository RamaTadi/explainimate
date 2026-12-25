'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, along, alongValue, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the weight w (the ball, its trail, the line it draws) accent · the loss curve muted
 *   the slope (tangent, gradient) info · students (data dots) ink · the settled answer success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const XS = [1, 2, 3, 4, 5];
const YS = [2, 4, 5, 4, 6];
const LR = 0.02;
const loss = (w: number) => 0.48 + 11 * (w - 0.8) ** 2; // MSE of score = w × hours + 1.8
const grad = (w: number) => 22 * (w - 0.8);
const WS: number[] = [0];
for (let i = 0; i < 9; i++) WS.push(WS[i]! - LR * grad(WS[i]!));

// left lane: the loss curve over w
const LX = 40;
const LW = 530;
const PX0 = 90;
const PW = 450;
const PY0 = 250;
const PH = 350;
const W_LO = -0.1;
const W_HI = 1.7;
const L_HI = 10;
const sx = (w: number) => PX0 + ((w - W_LO) / (W_HI - W_LO)) * PW;
const sy = (l: number) => PY0 + PH - (l / L_HI) * PH;
const onCurve = (w: number): Point => [sx(w), sy(loss(w))];
const CURVE = Array.from({ length: 37 }, (_, i) => {
  const w = W_LO + i * 0.05;
  return [w, loss(w)] as const;
});
const PTS = WS.map(onCurve);

// right lane: the line that this w draws through the data
const RX = 590;
const RW = 370;
const dx = (h: number) => RX + 30 + h * 52;
const dy = (v: number) => 600 - v * 40;

/** Sweep value (hop index along WS) per step. */
const HOPS: Record<number, number[]> = { 0: [0], 1: [0], 2: [0, 1], 3: [1, 2], 4: [2, 3, 4, 5, 6, 7], 5: [7, 8, 9] };

function Tangent({ w }: { w: number }) {
  const g = grad(w);
  const ux = PW / (W_HI - W_LO);
  const uy = -(PH / L_HI) * g;
  const len = Math.hypot(ux, uy);
  const half = 80;
  const [cx, cy] = onCurve(w);
  return <Arrow from={[cx - (ux / len) * half, cy - (uy / len) * half]} to={[cx + (ux / len) * half, cy + (uy / len) * half]} tone="info" head="none" width="bold" draw={false} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hops = c.pick(HOPS);
  const card = s === 6;
  return (
    <>
      <SceneTitle sub="feel the slope, step the other way, repeat">Gradient descent</SceneTitle>

      <Swimlane x={LX} y={130} w={LW} h={570} title="the loss for each w" sub="it only feels the slope where it stands" tone="muted" active={s >= 1 && s <= 5} />
      <Swimlane x={RX} y={130} w={RW} h={570} title="the line w draws" sub="score = w × hours + 1.8" tone="accent" dim={s === 0 || card} />
      <LineChart series={[{ id: 'loss', points: CURVE, tone: 'muted', dashed: true }]} x={PX0} y={PY0} w={PW} h={PH} xDomain={[W_LO, W_HI]} yDomain={[0, L_HI]} draw={false} />
      <Label x={PX0 + PW} y={PY0 + PH + 30} anchor="end" size="xs" tone="faint">
        weight w →
      </Label>
      <Label x={PX0 - 8} y={PY0 - 22} anchor="start" size="xs" tone="faint">
        loss (MSE)
      </Label>
      {XS.map((x, i) => (
        <Box key={x} x={dx(x)} y={dy(YS[i]!)} w={16} h={16} radius={8} tone="ink" fill="solid" opacity={s === 0 || card ? 0.3 : 1} />
      ))}

      <Sweep values={hops} duration={s === 4 ? 6 : s === 5 ? 2.6 : 1.4} delay={s === 2 ? 1.2 : 0.6} ease="inOut">
        {(v) => {
          const w = alongValue(WS, v);
          const [bx, by] = along(PTS, v);
          const done = Math.floor(v + 0.001);
          const settled = s === 5 && v > 8.98;
          return (
            <>
              {/* trail: a dot lands at each visited point */}
              {PTS.slice(1, done + 1).map((p, i) => (
                <Box key={`t${i}`} x={p[0]} y={p[1]} w={12} h={12} radius={6} tone="accent" fill="soft" opacity={card ? 0.3 : 1} />
              ))}
              <Place show={s >= 1 && s <= 4} opacity={card ? 0.3 : 1}>
                <Tangent w={w} />
              </Place>
              <Box x={bx} y={by} w={28} h={28} radius={14} tone={settled || s >= 6 ? 'success' : 'accent'} fill="solid" glow={settled} glowTone="success" opacity={card ? 0.3 : 1} />
              <Label x={PX0 - 20} y={662} anchor="start" size="sm" mono tone="accent" opacity={card ? 0.3 : 1}>
                {`w ${w.toFixed(2)} · loss ${loss(w).toFixed(2)}`}
              </Label>
              <Label x={LX + LW - 20} y={662} anchor="end" size="sm" mono tone="info" show={s >= 1} opacity={card ? 0.3 : 1}>
                {`slope ${grad(w).toFixed(1)}`}
              </Label>
              {/* the line on the data follows the same w */}
              <Arrow from={[dx(0), dy(1.8)]} to={[dx(6.3), dy(6.3 * w + 1.8)]} tone={settled || s >= 6 ? 'success' : 'accent'} head="none" width="bold" draw={false} show={s >= 1} />
            </>
          );
        }}
      </Sweep>

      {/* the update rule, once it is introduced */}
      <Place show={s >= 2 && !card} delay={0.2}>
        <Box x={RX + RW / 2} y={655} w={RW - 40} h={58} label="w ← w − 0.02 × slope" labelSize="sm" mono tone="accent" fill="soft" />
      </Place>
      <Label x={RX + RW / 2} y={250} size="sm" tone="info" show={s === 1} delay={0.6} wrap={RW - 40}>
        slope −17.6: the loss falls to the right, so step right
      </Label>
      <Label x={RX + RW / 2} y={250} size="sm" mono tone="accent" show={s === 2} delay={2.6} wrap={RW - 40}>
        step = −0.02 × −17.6 = +0.35
      </Label>
      <Label x={RX + RW / 2} y={250} size="sm" mono tone="accent" show={s === 3} delay={2.2} wrap={RW - 40}>
        step = −0.02 × −9.9 = +0.20
      </Label>
      <Label x={RX + RW / 2} y={250} size="sm" tone="accent" show={s === 4} delay={6.6} wrap={RW - 40}>
        steps: 0.35, 0.20, 0.11, 0.06, 0.03 …
      </Label>
      <Label x={RX + RW / 2} y={250} size="sm" tone="success" show={s === 5} delay={3.3} wrap={RW - 40}>
        slope ≈ 0, step ≈ 0: settled near w = 0.8
      </Label>

      {/* step 6: many weights at once */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={640} h={220} tone="ink" fill="surface" />
        <Label x={210} y={350} anchor="start" size="sm" tone="ink" weight={650}>
          Many weights: one slope each, the gradient
        </Label>
        <Label x={210} y={400} anchor="start" size="sm" mono tone="accent">
          every w  ←  w − learning rate × its slope
        </Label>
        <Label x={210} y={450} anchor="start" size="sm" tone="muted">
          b too, and millions of weights in a network
        </Label>
        <Label x={210} y={490} anchor="start" size="sm" tone="muted">
          no formula needed, only the gradient
        </Label>
      </Place>

      <Label x={500} y={728} size="sm" tone="muted" wrap={940} show={s === 0}>
        we want the bottom, but cannot see the whole curve
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s >= 7}>
        step against the gradient, scaled by the learning rate
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Downhill by the slope',
  steps: [
    { caption: 'Fit score = **w** × hours + 1.8 by mean squared error. Every w gives a loss; the dashed curve shows them all. We want its lowest point, but the model **cannot see the curve**. It can only measure the slope where it stands.', duration: 10500 },
    { caption: 'Start at w = 0, loss 7.52. The **slope** of the loss there is **−17.6**: negative means the loss falls to the right. So the way downhill is to make w bigger.', duration: 9000 },
    { caption: 'The rule: **w ← w − learning rate × slope**. With a learning rate of 0.02 the step is −0.02 × −17.6 = **+0.35**. The ball hops to w = 0.35, the line tilts up, and the loss drops to **2.69**.', duration: 10500 },
    {
      caption: 'At w = 0.35 the curve is flatter: slope −9.9. The step is **+0.20**, smaller than before, and the loss drops to 1.17.',
      checkpoint: {
        prompt: 'At the new point the slope is −9.9 instead of −17.6. Will the next step be bigger or smaller?',
        options: ['Bigger', 'Smaller', 'The same size'],
        answer: 1,
        explanation: 'The step is the learning rate times the slope. A smaller slope gives a smaller step: 0.02 × 9.9 ≈ 0.20, against 0.35 before.',
      },
      duration: 9000,
    },
    { caption: 'Repeat. Each step is proportional to the slope, so the steps **shrink by themselves** as the curve flattens: 0.11, 0.06, 0.03… The line on the right swings toward the data.', duration: 10500 },
    { caption: 'Near the bottom the slope is almost zero, so the steps almost vanish. The weight settles near **0.8**, loss 0.48: the same answer least squares gives. Stop when the loss stops improving, or after a set number of steps.', duration: 10000 },
    { caption: 'Real models have many weights. Each gets its own slope; together they are the **gradient**. One rule updates them all at once, which is why gradient descent trains networks with millions of weights where no formula exists.', duration: 10500 },
    { caption: 'Interview answer: gradient descent computes the gradient of the loss at the current weights and moves each weight a small step against it, scaled by the learning rate. Steps are big where the loss is steep and shrink as it flattens.', duration: 9500 },
  ],
  Scene,
});
