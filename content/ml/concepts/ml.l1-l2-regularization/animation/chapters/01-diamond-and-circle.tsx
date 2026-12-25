'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   loss contours muted, the growing contour accent · best fit without a penalty (star) ink
 *   L2 / Ridge circle info · L1 / Lasso diamond success · a weight forced to exactly 0 warning
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Illustrative loss over two weights: (w1 − 2.4)² + 1.5 (w2 − 0.5)², best fit at (2.4, 0.5).
const C1 = 2.4;
const C2 = 0.5;
const A = 1;
const B = 1.5;
const T = 1.2; // the weight budget
const ring = (level: number) =>
  Array.from({ length: 73 }, (_, i) => {
    const th = (i / 72) * Math.PI * 2;
    return [C1 + Math.sqrt(level / A) * Math.cos(th), C2 + Math.sqrt(level / B) * Math.sin(th)] as const;
  });
const CIRCLE = Array.from({ length: 73 }, (_, i) => {
  const th = (i / 72) * Math.PI * 2;
  return [T * Math.cos(th), T * Math.sin(th)] as const;
});
const DIAMOND = [[T, 0], [0, T], [-T, 0], [0, -T], [T, 0]] as const;
// first touch points (grid search): circle at (1.16, 0.29), loss 1.59; diamond at the corner (1.2, 0), loss 1.82
const L2_HIT = [1.164, 0.293] as const;
const L2_LEVEL = 1.593;
const L1_HIT = [1.2, 0] as const;
const L1_LEVEL = 1.815;

const PX = 70;
const PY = 190;
const PW = 450;
const PH = 405;
const XD = [-1.4, 3.8] as const;
const YD = [-1.6, 3.08] as const;
const sx = (w: number) => PX + ((w - XD[0]) / (XD[1] - XD[0])) * PW;
const sy = (w: number) => PY + PH - ((w - YD[0]) / (YD[1] - YD[0])) * PH;

const RX = 570;
const RW = 390;
// the pull, step by step: L2 shrinks by half each time, L1 subtracts a fixed 0.3 and stops at 0
const L2_PULL = [1, 0.5, 0.25, 0.125, 0.06];
const L1_PULL = [1, 0.7, 0.4, 0.1, 0];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 7;
  const plot = !card;
  const level = c.pick<number[]>({ 0: [0.3], 2: [0.15, L2_LEVEL], 3: [L2_LEVEL], 4: [0.15, L1_LEVEL], 5: [L1_LEVEL] });
  const l2 = s >= 1 && s <= 2;
  const l1 = s >= 3;
  return (
    <>
      <SceneTitle sub="a penalty is a budget on the weights; its shape decides the answer">L1 vs L2 regularization</SceneTitle>

      <Place show={plot}>
        <LineChart
          series={[
            { id: 'r1', points: ring(0.3), tone: 'muted', dashed: true },
            { id: 'r2', points: ring(0.9), tone: 'muted', dashed: true },
            { id: 'r3', points: ring(1.5), tone: 'muted', dashed: true },
          ]}
          x={PX}
          y={PY}
          w={PW}
          h={PH}
          xDomain={XD}
          yDomain={YD}
          draw={false}
        />
        <Arrow from={[sx(XD[0]), sy(0)]} to={[sx(XD[1]), sy(0)]} tone="faint" head="end" width="hair" draw={false} />
        <Arrow from={[sx(0), sy(YD[0])]} to={[sx(0), sy(YD[1])]} tone="faint" head="end" width="hair" draw={false} />
        <Label x={sx(XD[1]) - 4} y={sy(0) + 26} anchor="end" size="xs" tone="faint">
          w1
        </Label>
        <Label x={sx(0) + 14} y={sy(YD[1]) + 10} anchor="start" size="xs" tone="faint">
          w2
        </Label>
        <Box x={sx(C1)} y={sy(C2)} w={18} h={18} radius={9} tone="ink" fill="solid" />
        <Label x={sx(C1)} y={sy(C2) - 28} size="xs" tone="ink">
          best fit, no penalty
        </Label>
      </Place>
      <LineChart series={[{ id: 'l2', points: CIRCLE, tone: 'info' }]} x={PX} y={PY} w={PW} h={PH} xDomain={XD} yDomain={YD} show={plot && l2} delay={0.3} />
      <LineChart series={[{ id: 'l1', points: DIAMOND, tone: 'success' }]} x={PX} y={PY} w={PW} h={PH} xDomain={XD} yDomain={YD} show={plot && l1} delay={0.3} />

      <Sweep values={level} duration={3.5} delay={0.6} ease="out">
        {(lv) => (
          <LineChart series={[{ id: 'grow', points: ring(lv), tone: 'accent' }]} x={PX} y={PY} w={PW} h={PH} xDomain={XD} yDomain={YD} draw={false} show={plot && (s === 2 || s === 4)} />
        )}
      </Sweep>
      <Box x={sx(L2_HIT[0])} y={sy(L2_HIT[1])} w={20} h={20} radius={10} tone="info" fill="solid" glow glowTone="info" show={plot && s === 2} delay={4} />
      <Box x={sx(L1_HIT[0])} y={sy(L1_HIT[1])} w={22} h={22} radius={11} tone="warning" fill="solid" glow glowTone="warning" show={plot && (s === 4 || s === 5)} delay={s === 4 ? 4 : 0} />

      {/* right lane: what each penalty does */}
      <Swimlane x={RX} y={130} w={RW} h={560} title={l1 ? 'L1 (Lasso)' : l2 ? 'L2 (Ridge)' : 'two weights, one loss'} sub={l1 ? 'penalty λ × (|w1| + |w2|)' : l2 ? 'penalty λ × (w1² + w2²)' : 'each ring: equal loss'} tone={l1 ? 'success' : l2 ? 'info' : 'muted'} active={s >= 1 && s <= 5} show={plot && s !== 6} />
      <Label x={RX + RW / 2} y={260} size="sm" tone="muted" wrap={RW - 40} show={s === 0}>
        any point is a pair of weights; the centre ring is the lowest loss
      </Label>
      <Label x={RX + RW / 2} y={260} size="sm" tone="info" wrap={RW - 40} show={s === 1}>
        budget w1² + w2² ≤ 1.44: a circle
      </Label>
      <Label x={RX + RW / 2} y={260} size="sm" mono tone="info" wrap={RW - 40} show={s === 2} delay={4}>
        w1 = 1.16, w2 = 0.29
      </Label>
      <Label x={RX + RW / 2} y={320} size="sm" tone="info" wrap={RW - 40} show={s === 2} delay={4.2}>
        both shrink, neither is zero
      </Label>
      <Label x={RX + RW / 2} y={260} size="sm" tone="success" wrap={RW - 40} show={s === 3}>
        budget |w1| + |w2| ≤ 1.2: a diamond, corners on the axes
      </Label>
      <Label x={RX + RW / 2} y={260} size="sm" mono tone="warning" wrap={RW - 40} show={s === 4} delay={4}>
        w1 = 1.2, w2 = 0
      </Label>
      <Label x={RX + RW / 2} y={320} size="sm" tone="warning" wrap={RW - 40} show={s === 4} delay={4.2}>
        a corner: w2 is exactly zero
      </Label>

      {/* the pull on one weight, step by step */}
      <Sweep values={s === 5 ? [0, 1, 2, 3, 4] : [0]} duration={5} delay={0.6}>
        {(v) => {
          const a = alongValue(L2_PULL, v);
          const b = alongValue(L1_PULL, v);
          return (
            <Place show={s === 5}>
              <Label x={RX + 30} y={250} anchor="start" size="sm" tone="info">
                L2 pull ∝ weight: halves it
              </Label>
              <Box x={RX + 30 + (a * 300) / 2} y={295} w={Math.max(a * 300, 2)} h={30} radius={4} tone="info" fill="soft" />
              <Label x={RX + 30} y={340} anchor="start" size="xs" mono tone="info">
                {`w = ${a.toFixed(2)}`}
              </Label>
              <Label x={RX + 30} y={420} anchor="start" size="sm" tone="success">
                L1 pull is constant: −0.3
              </Label>
              <Box x={RX + 30 + (b * 300) / 2} y={465} w={Math.max(b * 300, 2)} h={30} radius={4} tone={b < 0.01 ? 'warning' : 'success'} fill="soft" />
              <Label x={RX + 30} y={510} anchor="start" size="xs" mono tone={b < 0.01 ? 'warning' : 'success'}>
                {`w = ${b.toFixed(2)}`}
              </Label>
            </Place>
          );
        }}
      </Sweep>
      <Label x={RX + RW / 2} y={610} size="sm" tone="warning" wrap={RW - 40} show={s === 5} delay={5.8}>
        L1 reaches 0 and stays; L2 never quite does
      </Label>

      <Place show={s === 6} delay={0.2}>
        <Box x={RX + RW / 2} y={410} w={RW} h={500} tone="ink" fill="surface" />
        <Label x={RX + 24} y={210} anchor="start" size="sm" weight={650}>
          Names
        </Label>
        <Label x={RX + 24} y={270} anchor="start" size="sm" tone="info">
          Ridge = L2: squares
        </Label>
        <Label x={RX + 24} y={320} anchor="start" size="sm" tone="success">
          Lasso = L1: absolute values
        </Label>
        <Label x={RX + 24} y={370} anchor="start" size="sm" tone="accent">
          Elastic Net = a mix of both
        </Label>
        <Label x={RX + 24} y={450} anchor="start" size="xs" tone="muted" wrap={RW - 50}>
          L2 shrinks every weight smoothly; L1 sets some to exactly zero, so it also selects features
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={250} tone="ink" fill="surface" />
        <Label x={130} y={340} anchor="start" size="sm" weight={650}>
          loss + λ × penalty
        </Label>
        <Label x={130} y={390} anchor="start" size="sm" tone="info">
          L2 (Ridge): Σ w², small weights, none exactly zero
        </Label>
        <Label x={130} y={440} anchor="start" size="sm" tone="success">
          L1 (Lasso): Σ |w|, sparse: some weights exactly zero
        </Label>
        <Label x={130} y={485} anchor="start" size="xs" tone="muted">
          why: the diamond has corners on the axes, the circle does not
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The diamond and the circle',
  steps: [
    { caption: 'A model with two weights, w1 and w2: every point on this plane is one choice of weights. The dashed rings are **contours**: all points on a ring have the same loss. The dot in the middle is the best fit with no penalty, w1 = 2.4, w2 = 0.5.', duration: 12000 },
    { caption: 'Regularization adds λ (lambda) × a penalty on weight size to the loss. Equivalently, it limits the weights to a **budget**. **L2** penalizes the sum of squares, w1² + w2², so the budget is a **circle**.', duration: 11000 },
    { caption: 'The answer is the lowest-loss point inside the budget. Grow a contour out from the best fit until it first **touches** the circle: w1 = 1.16, w2 = 0.29. Both weights shrink, but **neither is zero**.', duration: 11000 },
    { caption: '**L1** penalizes the sum of absolute values, |w1| + |w2|. Its budget is a **diamond**, with sharp corners sitting on the axes, where one weight is exactly zero.', duration: 9500 },
    {
      caption: 'Grow the contour again. It first touches the diamond **at a corner**: w1 = 1.2, w2 = **exactly 0**. The feature behind w2 is switched off. L1 gives **sparse** weights.',
      checkpoint: {
        prompt: 'The growing contour is about to touch the diamond. Where does it touch first?',
        options: ['At a corner, where w2 = 0', 'In the middle of a flat edge', 'At the best-fit point'],
        answer: 0,
        explanation: 'The corners stick out toward the contours, so they are usually reached first. A corner lies on an axis, which means one weight is exactly zero.',
      },
      duration: 12000,
    },
    { caption: 'Another view: the pull on one weight. The L2 pull is proportional to the weight, so it halves a weight again and again, 1, 0.5, 0.25… but **never reaches zero**. The L1 pull is a **constant** size, so it drives a small weight all the way to **0**, and it stays there.', duration: 12500 },
    { caption: 'The names: **Ridge** regression is L2, **Lasso** is L1, and **Elastic Net** mixes both. Because Lasso zeroes weights, it also does **feature selection**.', duration: 9000 },
    { caption: 'Interview answer: L2 (Ridge) adds the sum of squared weights and shrinks all weights smoothly; L1 (Lasso) adds the sum of absolute weights and sets some exactly to zero, giving sparse models. The L1 diamond has corners on the axes, the L2 circle does not.', duration: 11500 },
  ],
  Scene,
});
