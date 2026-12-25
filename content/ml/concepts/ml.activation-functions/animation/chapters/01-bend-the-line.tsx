'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   linear (no activation) info · with ReLU / the bend accent
 *   sigmoid warning · tanh success · ReLU accent · the signal z = 2 ink
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const sig = (z: number) => 1 / (1 + Math.exp(-z));
const relu = (z: number) => Math.max(0, z);
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

// collapse demo: h = 2x + 1, y = 3h − 2
const lin = (x: number) => 3 * (2 * x + 1) - 2; // = 6x + 1
const bent = (x: number) => 3 * relu(2 * x + 1) - 2;
const XS = range(-2, 2, 80);

// three activation panels, z from −4 to 4
const Z = range(-4, 4, 80);
const PANELS: { id: string; name: string; f: (z: number) => number; y: [number, number]; tone: Tone; formula: string; range: string }[] = [
  { id: 'sig', name: 'sigmoid', f: sig, y: [-1, 1.2], tone: 'warning', formula: '1 / (1 + e^−z)', range: '0 to 1' },
  { id: 'tanh', name: 'tanh', f: Math.tanh, y: [-1, 1.2], tone: 'success', formula: 'S-shape, centred', range: '−1 to 1' },
  { id: 'relu', name: 'ReLU', f: relu, y: [-1, 4], tone: 'accent', formula: 'max(0, z)', range: '0 to ∞' },
];
const PW = 220;
const PH = 220;
const PY = 250;
const PXS = [90, 400, 710];
const ZIN = 2;

// slopes for the "why ReLU" step
const dsig = (z: number) => sig(z) * (1 - sig(z));
const drelu = (z: number) => (z > 0 ? 1 : 0);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const collapse = s <= 2;
  const panels = s >= 3 && s <= 5;
  const slopes = s === 6;
  const final = s === 7;
  return (
    <>
      <SceneTitle sub="a fixed curve applied to every neuron’s weighted sum">Activation functions</SceneTitle>

      {/* ── why we need them: layers without activations collapse ── */}
      <Place show={collapse}>
        <LineChart
          x={90}
          y={200}
          w={420}
          h={400}
          xDomain={[-2, 2]}
          yDomain={[-12, 14]}
          xLabel="input x"
          yLabel="output y"
          series={[
            { id: 'lin', points: XS.map((x) => [x, lin(x)] as const), tone: 'info', dashed: s >= 2 },
            ...(s >= 2 ? [{ id: 'bent', points: XS.map((x) => [x, bent(x)] as const), tone: 'accent' as Tone }] : []),
          ]}
        />
        <Label x={185} y={575} anchor="start" size="xs" mono tone="info" show={s >= 1}>
          6x + 1
        </Label>
        <Label x={100} y={418} anchor="start" size="xs" tone="accent" show={s >= 2} delay={1}>
          with ReLU: flat, then rising
        </Label>
        <Swimlane x={580} y={170} w={380} h={460} title={s >= 2 ? 'add ReLU in between' : 'two layers, no activation'} tone={s >= 2 ? 'accent' : 'info'} />
        <Label x={770} y={260} size="sm" mono tone="info">
          {s >= 2 ? 'h = ReLU(2x + 1)' : 'h = 2x + 1'}
        </Label>
        <Label x={770} y={310} size="sm" mono tone="info">
          y = 3h − 2
        </Label>
        <Label x={770} y={390} size="sm" mono tone={s >= 2 ? 'accent' : 'info'} show={s >= 1} delay={0.6}>
          {s >= 2 ? 'a bend at x = −0.5' : '= 3(2x + 1) − 2'}
        </Label>
        <Label x={770} y={440} size="sm" mono tone="info" weight={650} show={s === 1} delay={1.2}>
          = 6x + 1
        </Label>
        <Label x={770} y={530} size="sm" tone="muted" wrap={340} show={s >= 1} delay={1.6}>
          {s >= 2 ? 'many bends together can follow almost any curve' : 'still one straight line: depth added nothing'}
        </Label>
      </Place>

      {/* ── sigmoid, tanh, ReLU with the same signal z = 2 ── */}
      <Place show={panels}>
        {PANELS.map((p, i) => {
          const px = PXS[i]!;
          const visible = s >= 3 + i;
          const on = s === 3 + i;
          const sx = (z: number) => px + ((z + 4) / 8) * PW;
          const sy = (v: number) => PY + PH - ((v - p.y[0]) / (p.y[1] - p.y[0])) * PH;
          const out = p.f(ZIN);
          const path: Point[] = [
            [sx(ZIN), PY + PH],
            [sx(ZIN), sy(out)],
            [px, sy(out)],
          ];
          return (
            <Fragment key={p.id}>
              <Place show={visible} opacity={on ? 1 : 0.45}>
                <LineChart x={px} y={PY} w={PW} h={PH} xDomain={[-4, 4]} yDomain={p.y} series={[{ id: p.id, points: Z.map((z) => [z, p.f(z)] as const), tone: p.tone }]} />
                <Arrow from={[px, sy(0)]} to={[px + PW, sy(0)]} head="none" tone="faint" dashed width="hair" draw={false} />
                <Label x={px + PW / 2} y={PY - 40} size="md" weight={650} tone={p.tone}>
                  {p.name}
                </Label>
                <Label x={px + PW / 2} y={PY + PH + 50} size="sm" mono tone="muted">
                  {p.formula}
                </Label>
                <Label x={px + PW / 2} y={PY + PH + 90} size="sm" tone={p.tone}>
                  {`range ${p.range}`}
                </Label>
                <Label x={px + PW / 2} y={PY + PH + 140} size="sm" mono weight={650} tone={p.tone} delay={on ? 1.8 : 0}>
                  {`z = 2 → ${Number.isInteger(out) ? out : out.toFixed(2)}`}
                </Label>
              </Place>
              {on && <Travel key={`sig-${p.id}`} path={path} delay={0.5} duration={1.6} label="2" tone="ink" absorb />}
            </Fragment>
          );
        })}
      </Place>

      {/* ── why ReLU: slopes ── */}
      <Place show={slopes}>
        <LineChart
          x={110}
          y={210}
          w={490}
          h={380}
          xDomain={[-6, 6]}
          yDomain={[0, 1.1]}
          xLabel="neuron input z"
          yLabel="slope of the activation"
          series={[
            { id: 'ds', points: range(-6, 6, 120).map((z) => [z, dsig(z)] as const), tone: 'warning', label: 'sigmoid' },
            { id: 'dr', points: range(-6, 6, 120).map((z) => [z, drelu(z)] as const), tone: 'accent', label: 'ReLU' },
          ]}
        />
        <Box x={830} y={300} w={290} h={130} tone="warning" fill="soft" />
        <Label x={830} y={280} size="sm" tone="warning" weight={650}>
          sigmoid: at most 0.25
        </Label>
        <Label x={830} y={320} size="xs" tone="muted" wrap={270}>
          near 0 where the curve is flat
        </Label>
        <Box x={830} y={480} w={290} h={130} tone="accent" fill="soft" delay={0.4} />
        <Label x={830} y={460} size="sm" tone="accent" weight={650} delay={0.4}>
          ReLU: exactly 1
        </Label>
        <Label x={830} y={500} size="xs" tone="muted" wrap={270} delay={0.4}>
          for every positive input
        </Label>
        <Label x={500} y={690} size="sm" tone="muted" wrap={900} delay={1}>
          four sigmoid layers keep at most 0.25⁴ ≈ 0.004 of the signal
        </Label>
      </Place>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={840} h={320} tone="ink" fill="surface" />
        <Label x={120} y={300} anchor="start" size="sm" weight={650}>
          Activation functions
        </Label>
        <Label x={120} y={360} anchor="start" size="sm" tone="info" wrap={760}>
          without them, any stack of layers is one linear layer
        </Label>
        <Label x={120} y={415} anchor="start" size="sm" tone="warning" wrap={760}>
          sigmoid 0 to 1 · tanh −1 to 1 · ReLU max(0, z)
        </Label>
        <Label x={120} y={470} anchor="start" size="sm" tone="accent" wrap={760}>
          hidden layers: ReLU, slope 1, the learning signal survives
        </Label>
        <Label x={120} y={525} anchor="start" size="sm" tone="muted" wrap={760}>
          output: sigmoid for a probability, none for a number
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Bend the line',
  steps: [
    { caption: 'Why does each neuron need an **activation function**? Take two layers with none: the first computes h = 2x + 1, the second y = 3h − 2. Each is a straight-line function.', duration: 9000 },
    {
      caption: 'Substitute one into the other: y = 3(2x + 1) − 2 = **6x + 1**. Two layers gave one straight line. This holds for any depth: without activations, a deep network is no better than one linear layer.',
      checkpoint: {
        prompt: 'Two layers with no activation: h = 2x + 1, then y = 3h − 2. What does the pair compute?',
        options: ['A curve with one bend', 'One straight line, y = 6x + 1', 'Nothing useful at all'],
        answer: 1,
        explanation: 'A linear function of a linear function is linear: 3(2x + 1) − 2 = 6x + 1. Depth adds nothing without a nonlinearity.',
      },
      duration: 11500,
    },
    { caption: 'Now put a **nonlinear** activation between them, here ReLU, which turns negatives into 0. The line **bends** at x = −0.5. Many neurons, many bends, and the network can follow almost any curve.', duration: 10500 },
    { caption: '**Sigmoid** squashes any number into 0 to 1, an S-shaped curve. Send in z = 2 and out comes **0.88**. It is the natural choice at the output when you want a probability.', duration: 9500 },
    { caption: '**Tanh** (hyperbolic tangent) has the same S-shape but runs from −1 to 1 and is centred on 0. z = 2 gives **0.96**.', duration: 8500 },
    { caption: '**ReLU** (rectified linear unit) is simply max(0, z): negatives become 0, positives pass unchanged. z = 2 gives **2**.', duration: 8500 },
    { caption: 'Why ReLU in hidden layers? Training sends a learning signal backwards through every layer, scaled by each activation’s **slope**. Sigmoid’s slope is at most 0.25 and near 0 where it flattens, so the signal fades. ReLU’s slope is **1** for every positive input.', duration: 13000 },
    { caption: 'Interview answer: without activations, stacked layers collapse into one linear function. Activations add the nonlinearity that lets networks fit curves. Hidden layers use ReLU because its slope is 1 for positive inputs, so learning signals don’t fade.', duration: 10500 },
  ],
  Scene,
});
