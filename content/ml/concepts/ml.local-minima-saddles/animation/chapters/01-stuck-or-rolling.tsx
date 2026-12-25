'use client';
import { Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, along, alongValue, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the loss curve muted · ball A (stuck start) warning · ball B (lucky start) accent
 *   flat-but-not-bottom points (saddle) info · the convex bowl and its single bottom success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Illustrative bumpy loss over one weight: a shallow dip on the left, the deepest dip on the right.
const loss = (w: number) => 0.08 * w ** 4 - 0.9 * w ** 2 - 0.45 * w + 4.2;
const grad = (w: number) => 0.32 * w ** 3 - 1.8 * w - 0.45;
const LR = 0.08;
function run(start: number, n: number): number[] {
  const ws = [start];
  for (let i = 0; i < n; i++) ws.push(ws[i]! - LR * grad(ws[i]!));
  return ws;
}
const WA = run(-3.1, 10); // settles at the shallow dip, w ≈ −2.24, loss ≈ 2.71
const WB = run(0.3, 10); // settles at the deepest dip, w ≈ 2.49, loss ≈ 0.57

// left lane: the bumpy curve
const PX = 90;
const PY = 230;
const PW = 440;
const PH = 360;
const W_LO = -3.4;
const W_HI = 3.4;
const L_HI = 6.5;
const sx = (w: number) => PX + ((w - W_LO) / (W_HI - W_LO)) * PW;
const sy = (l: number) => PY + PH - (l / L_HI) * PH;
const on = (w: number): Point => [sx(w), sy(loss(w)) - 14];
const CURVE = Array.from({ length: 69 }, (_, i) => {
  const w = W_LO + i * 0.1;
  return [w, loss(w)] as const;
});

// right lane: small plots (saddle cross-sections, then the convex bowl)
const RX = 600;
const RW = 360;
const U = Array.from({ length: 21 }, (_, i) => {
  const u = -1 + i * 0.1;
  return [u, u * u] as const;
});
const CAP = U.map(([u, v]) => [u, -v] as const);
// convex bowl: 0.5 w², three starts all reach w = 0
const bowl = (w: number) => 0.5 * w * w;
const BOWL = Array.from({ length: 31 }, (_, i) => {
  const w = -3 + i * 0.2;
  return [w, bowl(w)] as const;
});
const bowlRun = (start: number) => Array.from({ length: 9 }, (_, i) => start * 0.6 ** i);
const BOWL_STARTS = [-2.8, 1.2, 2.9];
const BX = RX + 40;
const BY = 260;
const BW = RW - 80;
const BH = 240;
const bx = (w: number) => BX + ((w + 3) / 6) * BW;
const by = (l: number) => BY + BH - (l / 4.5) * BH;

const HOPS: Record<number, number[]> = { 0: [0], 1: [0, 10], 2: [0, 10], 3: [10] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showA = s >= 1 && s <= 3;
  const showB = s >= 2 && s <= 3;
  const saddle = s === 4;
  const convex = s === 5 || s === 6;
  const card = s === 7;
  return (
    <>
      <SceneTitle sub="gradient descent only knows the slope where it stands">Local minima, saddles and convexity</SceneTitle>

      <Swimlane x={40} y={130} w={530} h={540} title="a bumpy loss" sub="one weight w, illustrative" tone="muted" active={s >= 1 && s <= 3} dim={saddle || convex || card} />
      <LineChart series={[{ id: 'bumpy', points: CURVE, tone: 'muted', dashed: true }]} x={PX} y={PY} w={PW} h={PH} xDomain={[W_LO, W_HI]} yDomain={[0, L_HI]} draw={false} />
      <Label x={PX + PW} y={PY + PH + 62} anchor="end" size="xs" tone="faint">
        weight w →
      </Label>
      <Label x={PX - 8} y={PY - 24} anchor="start" size="xs" tone="faint">
        loss
      </Label>
      <Label x={sx(-2.24)} y={PY + PH + 28} size="xs" tone="warning" show={s === 0 || s >= 2} delay={s === 0 ? 0.6 : 0}>
        local minimum
      </Label>
      <Label x={sx(2.49)} y={PY + PH + 28} size="xs" tone="accent" show={s === 0 || s >= 2} delay={s === 0 ? 0.9 : 0}>
        global minimum
      </Label>

      <Sweep values={c.pick(HOPS)} duration={4.5} delay={0.5} ease="inOut">
        {(v) => {
          const wa = s >= 2 ? WA[10]! : alongValue(WA, v);
          const pb = along(WB.map(on), v);
          return (
            <>
              <Box x={on(wa)[0]} y={on(wa)[1]} w={26} h={26} radius={13} tone="warning" fill="solid" show={showA} glow={s === 1 && v > 9.9} glowTone="warning" />
              <Box x={pb[0]} y={pb[1]} w={26} h={26} radius={13} tone="accent" fill="solid" show={showB} glow={s === 2 && v > 9.9} />
              <Label x={RX + 20} y={260} anchor="start" size="sm" mono tone="warning" show={showA}>
                {`start A: loss ${loss(wa).toFixed(2)}`}
              </Label>
              <Label x={RX + 20} y={300} anchor="start" size="sm" mono tone="warning" show={showA}>
                {`slope ${grad(wa).toFixed(2)}`}
              </Label>
              <Label x={RX + 20} y={380} anchor="start" size="sm" mono tone="accent" show={showB}>
                {`start B: loss ${loss(alongValue(WB, v)).toFixed(2)}`}
              </Label>
            </>
          );
        }}
      </Sweep>
      <Label x={RX + RW / 2} y={470} size="sm" tone="warning" wrap={RW - 40} show={s === 1} delay={5.2}>
        slope 0: no step left to take. Stuck in a dip that is not the lowest.
      </Label>
      <Label x={RX + RW / 2} y={470} size="sm" tone="ink" wrap={RW - 40} show={s === 2 || s === 3} delay={s === 2 ? 5.2 : 0}>
        same rule, different start, different answer
      </Label>
      <Label x={RX + RW / 2} y={570} size="sm" tone="muted" wrap={RW - 40} show={s === 3}>
        fixes: several random starts, noisy mini-batches, momentum
      </Label>

      {/* saddle: two cross-sections through the same flat point */}
      <Place show={saddle}>
        <Swimlane x={RX - 20} y={130} w={RW + 20} h={540} title="a saddle point" sub="two weights, slope 0 in both" tone="info" active />
        <LineChart series={[{ id: 'u', points: U, tone: 'info' }]} x={RX + 30} y={250} w={RW - 80} h={130} xDomain={[-1, 1]} yDomain={[0, 1]} />
        <Label x={RX + RW / 2} y={410} size="xs" tone="muted">
          along w1: a valley floor
        </Label>
        <LineChart series={[{ id: 'cap', points: CAP, tone: 'info' }]} x={RX + 30} y={460} w={RW - 80} h={130} xDomain={[-1, 1]} yDomain={[-1, 0]} />
        <Label x={RX + RW / 2} y={620} size="xs" tone="muted">
          along w2: a hilltop
        </Label>
        <Box x={RX + 30 + (RW - 80) / 2} y={250 + 130} w={22} h={22} radius={11} tone="info" fill="solid" glow glowTone="info" delay={0.8} />
        <Box x={RX + 30 + (RW - 80) / 2} y={460} w={22} h={22} radius={11} tone="info" fill="solid" glow glowTone="info" delay={0.8} />
      </Place>

      {/* convex: one bowl, every start ends at the same bottom */}
      <Place show={convex}>
        <Swimlane x={RX - 20} y={130} w={RW + 20} h={540} title="a convex loss" sub="one bowl, one bottom" tone="success" active />
        <LineChart series={[{ id: 'bowl', points: BOWL, tone: 'success' }, { id: 'chord', points: [[-2.4, bowl(-2.4)], [2, bowl(2)]], tone: 'faint', dashed: true }]} x={BX} y={BY} w={BW} h={BH} xDomain={[-3, 3]} yDomain={[0, 4.5]} />
        <Label x={RX + RW / 2} y={560} size="xs" tone="muted" wrap={RW - 40}>
          any straight chord stays above the curve
        </Label>
      </Place>
      <Sweep values={s === 6 ? [0, 8] : [0]} duration={3} delay={0.4}>
        {(v) => (
          <>
            {BOWL_STARTS.map((st, i) => {
              const w = alongValue(bowlRun(st), v);
              return <Box key={st} x={bx(w)} y={by(bowl(w)) - 12} w={22} h={22} radius={11} tone="success" fill={i === 1 ? 'soft' : 'solid'} show={s === 6} glow={v > 7.9} glowTone="success" />;
            })}
          </>
        )}
      </Sweep>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={760} h={250} tone="ink" fill="surface" />
        <Label x={150} y={340} anchor="start" size="sm" tone="ink" weight={650}>
          Flat (slope 0) does not mean best
        </Label>
        <Label x={150} y={390} anchor="start" size="sm" tone="warning">
          local minimum: lowest nearby, not lowest overall
        </Label>
        <Label x={150} y={435} anchor="start" size="sm" tone="info">
          saddle: down one way, up the other
        </Label>
        <Label x={150} y={480} anchor="start" size="sm" tone="success">
          convex: one bowl, so any start finds the bottom
        </Label>
      </Place>

      <Label x={500} y={712} size="sm" tone="muted" wrap={940} show={s === 0}>
        two dips: which one gradient descent finds depends on where it starts
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={940} show={s === 5}>
        linear regression with squared error has a convex loss
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stuck, rolling, or guaranteed',
  steps: [
    { caption: 'A loss curve is not always one smooth bowl. This one has two dips. The deepest is the **global minimum**, the best weights. The shallow one is a **local minimum**: lower than its neighbours, but not the lowest.', duration: 10000 },
    {
      caption: 'Start A begins on the far left and follows the slope downhill. It lands in the shallow dip, where the slope is **zero**, so every step is zero. It stops at loss 2.71.',
      checkpoint: {
        prompt: 'Ball A sits at the bottom of the shallow dip, where the slope is 0. What does gradient descent do next?',
        options: ['It stays there', 'It climbs over the hill to the deeper dip', 'It jumps to the global minimum'],
        answer: 0,
        explanation: 'Each step is the learning rate times the slope. With slope 0 the step is 0, so plain gradient descent stays put even though a better dip exists.',
      },
      duration: 11000,
    },
    { caption: 'Start B uses the same rule from a different point. It rolls into the deep dip and stops at loss **0.57**. With a bumpy loss, **where you start decides where you end**.', duration: 10000 },
    { caption: 'Common remedies: train from several random starts and keep the best, or let noise from mini-batches and **momentum** (steps that keep some of their previous speed) carry the ball over small bumps.', duration: 10000 },
    { caption: 'A **saddle point** is another flat trap. With two weights, the surface can be a valley floor along one weight and a hilltop along the other, like a horse saddle. The slope is zero, so steps stall, yet it is not a minimum. In large networks most flat points are saddles; a small push rolls off them.', duration: 13000 },
    { caption: 'A **convex** loss has a single bowl: any straight line between two points on the curve stays above it. Then there are no false bottoms. Linear regression with squared error is convex.', duration: 10000 },
    { caption: 'Drop three balls anywhere in the bowl. Every one rolls to the **same bottom**. On a convex loss, gradient descent with a small enough learning rate finds the best weights from any start.', duration: 9500 },
    { caption: 'Interview answer: gradient descent stops wherever the slope is zero. On a convex loss that is the global minimum; on a non-convex loss, like a neural network, it can stall in a local minimum or at a saddle, so the start and the optimizer matter.', duration: 11000 },
  ],
  Scene,
});
