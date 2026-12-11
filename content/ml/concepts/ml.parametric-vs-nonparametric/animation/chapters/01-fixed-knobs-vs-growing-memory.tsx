'use client';
import { Box, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training points muted · parametric model (linear regression) info · non-parametric model (kNN) warning
 *   storage counters in their model's tone · the step's key change glows
 * Data: 40 illustrative points on a curve (generated in Python); the line (least squares)
 * and the kNN curve (k = 3, average of the 3 nearest) are computed below from the shown points.
 */

const XS = [5.48, 3.06, 5.67, 0.65, 3.6, 2.31, 4.69, 1.18, 5.08, 3.25, 5.25, 2.87, 2.61, 4.62, 5.71, 2.27, 5.63, 5.4, 1.2, 3.61, 4.15, 5.48, 3.93, 0.95, 2.99, 2.96, 3.0, 5.57, 2.16, 1.45, 3.12, 3.79, 5.46, 3.46, 1.7, 5.41, 2.95, 3.98, 2.87, 1.42];
const YS = [2.38, 2.08, 2.65, 3.81, 1.12, 3.22, 0.82, 3.86, 1.41, 1.79, 2.34, 2.32, 2.84, 1.14, 2.21, 3.35, 2.35, 2.2, 3.65, 1.73, 0.81, 2.15, 1.28, 4.08, 2.59, 2.36, 2.24, 2.34, 3.31, 4.46, 1.8, 0.75, 2.68, 1.47, 3.68, 2.53, 2.23, 1.3, 2.23, 4.03];

function fitLine(n: number) {
  const xs = XS.slice(0, n), ys = YS.slice(0, n);
  const mx = xs.reduce((a, v) => a + v, 0) / n, my = ys.reduce((a, v) => a + v, 0) / n;
  const w = xs.reduce((a, v, i) => a + (v - mx) * (ys[i]! - my), 0) / xs.reduce((a, v) => a + (v - mx) ** 2, 0);
  return { w, b: my - w * mx };
}
function knnCurve(n: number, k = 3) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 56; i++) {
    const t = 0.2 + i * 0.1;
    const near = XS.slice(0, n).map((x, j) => [Math.abs(x - t), YS[j]!] as const).sort((a, b) => a[0] - b[0]).slice(0, k);
    pts.push([t, near.reduce((a, p) => a + p[1], 0) / k]);
  }
  return pts;
}

const N: Record<number, number> = { 0: 10, 2: 20, 3: 40 };
const PW = 400, PH = 320, PY = 250;
const LX = 70, RX = 540;
const px = (o: number, x: number) => o + (x / 6) * PW;
const py = (y: number) => PY + PH - (y / 5) * PH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = c.pick(N);
  const card = s >= 5;
  const { w, b } = fitLine(n);
  const line = [[0, b], [6, w * 6 + b]] as const;
  const grown = s >= 2;

  const panel = (o: number) =>
    XS.slice(0, 40).map((x, i) => <Box key={`${o}-${i}`} x={px(o, x)} y={py(YS[i]!)} w={13} h={13} radius={7} fill="solid" tone="muted" show={i < n} delay={i >= 10 ? 0.2 + (i % 20) * 0.03 : 0} />);

  return (
    <>
      <SceneTitle sub="what each model keeps as the data grows">Parametric vs non-parametric</SceneTitle>

      <Place show={!card}>
        <Label x={LX + PW / 2} y={190} size="sm" weight={650} tone="info">parametric: linear regression</Label>
        <Label x={RX + PW / 2} y={190} size="sm" weight={650} tone="warning" show={s >= 1}>non-parametric: kNN (k = 3)</Label>

        {panel(LX)}
        <LineChart x={LX} y={PY} w={PW} h={PH} xDomain={[0, 6]} yDomain={[0, 5]} series={[{ id: 'lin', points: line, tone: 'info' }]} delay={0.4} />

        <Place show={s >= 1}>
          {panel(RX)}
          <LineChart x={RX} y={PY} w={PW} h={PH} xDomain={[0, 6]} yDomain={[0, 5]} series={[{ id: 'knn', points: knnCurve(n), tone: 'warning' }]} delay={0.4} />
        </Place>

        <Box x={LX + PW / 2} y={650} w={340} h={64} tone="info" fill="soft" label="stores 2 numbers" labelSize="sm" sub={`w = ${w.toFixed(2)}, b = ${b.toFixed(2)}`} mono glow={s === 3} glowTone="info" />
        <Box x={RX + PW / 2} y={650} w={340} h={64} tone="warning" fill="soft" label={`stores ${n} points`} labelSize="sm" sub="all training data" mono show={s >= 1} glow={grown && s <= 3} glowTone="warning" />
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={440} w={860} h={420} tone="ink" fill="surface" />
        <Label x={300} y={275} size="md" weight={650} tone="info">parametric</Label>
        <Label x={720} y={275} size="md" weight={650} tone="warning">non-parametric</Label>
        {[
          ['fixed size', 'grows with data'],
          ['assumes a shape', 'any shape'],
          ['works with less data', 'needs more data'],
          ['fast predictions', 'slower predictions'],
          ['linear, logistic, naive Bayes', 'kNN, decision trees'],
        ].map(([a, z], i) => (
          <g key={a}>
            <Label x={300} y={340 + i * 60} size="sm">{a}</Label>
            <Label x={720} y={340 + i * 60} size="sm">{z}</Label>
          </g>
        ))}
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Fixed knobs vs growing memory',
  steps: [
    { caption: 'Ten training points on a curve. **Linear regression** fits a line, y = w·x + b. It is **parametric**: its size is fixed in advance, two knobs, w and b, whatever data arrives.', duration: 9500 },
    { caption: '**kNN** (k-nearest neighbours) keeps the training points themselves and predicts the average of the 3 nearest. It is **non-parametric**: no fixed size, so what it stores is the data.', duration: 9500 },
    { caption: 'Double the data to 20 points. The line moves a little but is still **2 numbers**. kNN now stores **20 points**, and its curve follows the data more closely.', duration: 9000 },
    {
      caption: 'Double again to 40. Linear regression: still 2 numbers. kNN: **40 points**. A parametric model stays the same size; a non-parametric one grows with the data.',
      checkpoint: {
        prompt: 'The data doubles from 20 to 40 points. How much does each model store now?',
        options: ['Line: 4 numbers, kNN: 40 points', 'Line: 2 numbers, kNN: 40 points', 'Both stay the same size'],
        answer: 1,
        explanation: 'The line always has two knobs. kNN keeps every training point, so it doubles too.',
      },
      duration: 9500,
    },
    { caption: 'The consequence: the line can **never bend**, so on curved data its error stays however much data arrives. kNN keeps getting closer to the curve, but costs more memory, slower predictions, and can overfit small data.', duration: 11500 },
    { caption: 'Summary: parametric models are small, fast and need less data, but assume a shape. Non-parametric models grow with the data and fit any shape. "Non-parametric" means the size is not fixed, not "no parameters".', duration: 11000 },
    { caption: 'Interview answer: a parametric model has a fixed number of parameters, like linear regression; a non-parametric model, like kNN, grows with the data: more flexible, but slower and hungrier for data.', duration: 9000 },
  ],
  Scene,
});
