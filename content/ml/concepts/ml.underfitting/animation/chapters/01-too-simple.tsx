'use client';
import { Arrow, Box, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

// Illustrative data: 12 noisy points from a U-shaped curve. FIT1 = best straight
// line (least squares), FIT2 = best curve with an x-squared term. Errors are
// average squared error on these points (train) and on 10 new points (test).
const TRAIN: readonly (readonly [number, number])[] = [[0.047, 8.49], [0.149, 4.42], [0.205, 5.09], [0.278, 2.62], [0.370, -0.27], [0.468, -0.75], [0.552, 0.36], [0.624, 0.87], [0.697, 0.97], [0.803, 4.65], [0.885, 6.02], [0.947, 7.32]];
const FIT1: readonly (readonly [number, number])[] = [[0.000, 3.41], [0.025, 3.41], [0.050, 3.40], [0.075, 3.40], [0.100, 3.39], [0.125, 3.39], [0.150, 3.38], [0.175, 3.38], [0.200, 3.37], [0.225, 3.37], [0.250, 3.36], [0.275, 3.36], [0.300, 3.35], [0.325, 3.35], [0.350, 3.34], [0.375, 3.34], [0.400, 3.33], [0.425, 3.33], [0.450, 3.32], [0.475, 3.32], [0.500, 3.32], [0.525, 3.31], [0.550, 3.31], [0.575, 3.30], [0.600, 3.30], [0.625, 3.29], [0.650, 3.29], [0.675, 3.28], [0.700, 3.28], [0.725, 3.27], [0.750, 3.27], [0.775, 3.26], [0.800, 3.26], [0.825, 3.25], [0.850, 3.25], [0.875, 3.24], [0.900, 3.24], [0.925, 3.23], [0.950, 3.23], [0.975, 3.22], [1.000, 3.22]];
const PRED1 = [3.40, 3.38, 3.37, 3.36, 3.34, 3.32, 3.31, 3.29, 3.28, 3.26, 3.24, 3.23];
// deg 1: train 8.85 test 8.40
const FIT2: readonly (readonly [number, number])[] = [[0.000, 10.43], [0.025, 9.42], [0.050, 8.46], [0.075, 7.56], [0.100, 6.70], [0.125, 5.90], [0.150, 5.15], [0.175, 4.45], [0.200, 3.80], [0.225, 3.20], [0.250, 2.65], [0.275, 2.15], [0.300, 1.71], [0.325, 1.31], [0.350, 0.97], [0.375, 0.68], [0.400, 0.43], [0.425, 0.24], [0.450, 0.10], [0.475, 0.02], [0.500, -0.02], [0.525, -0.01], [0.550, 0.06], [0.575, 0.17], [0.600, 0.34], [0.625, 0.56], [0.650, 0.82], [0.675, 1.14], [0.700, 1.52], [0.725, 1.94], [0.750, 2.41], [0.775, 2.93], [0.800, 3.51], [0.825, 4.14], [0.850, 4.81], [0.875, 5.54], [0.900, 6.32], [0.925, 7.15], [0.950, 8.03], [0.975, 8.96], [1.000, 9.95]];
const PRED2 = [8.58, 5.18, 3.68, 2.10, 0.73, 0.04, 0.06, 0.55, 1.47, 3.58, 5.86, 7.94];
// deg 2: train 0.54 test 0.63
const ERR = { line: { train: 8.85, test: 8.4 }, curve: { train: 0.54, test: 0.63 } };

const PX = 70;
const PY = 175;
const PW = 520;
const PH = 380;
const Y0 = -2;
const Y1 = 11;
const sx = (v: number) => PX + v * PW;
const sy = (v: number) => PY + PH - ((v - Y0) / (Y1 - Y0)) * PH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const curve = s >= 3;
  const fit = s === 0 ? [] : [{ id: 'fit', points: curve ? FIT2 : FIT1, tone: curve ? ('success' as const) : ('warning' as const) }];
  const pred = curve ? PRED2 : PRED1;
  const residuals = s >= 1 && s <= 3;
  const e = curve ? ERR.curve : ERR.line;

  return (
    <>
      <SceneTitle sub="too simple to capture the pattern">Underfitting</SceneTitle>

      {!final && (
        <>
          <LineChart x={PX} y={PY} w={PW} h={PH} xDomain={[0, 1]} yDomain={[Y0, Y1]} xLabel="input" yLabel="output" series={fit} draw={false} />
          {TRAIN.map(([a, b], i) => (
            <Arrow key={`r-${i}`} from={[sx(a), sy(b)]} to={[sx(a), sy(pred[i]!)]} head="none" tone={curve ? 'success' : 'warning'} width="base" dashed show={residuals && Math.abs(b - pred[i]!) > 0.25} />
          ))}
          {TRAIN.map(([a, b], i) => (
            <Box key={`p-${i}`} x={sx(a)} y={sy(b)} w={18} h={18} radius={9} fill="solid" tone="ink" delay={i * 0.04} />
          ))}
          <Label x={PX + PW / 2} y={PY + PH + 70} size="sm" weight={650} tone={curve ? 'success' : 'warning'} show={s >= 1 && s <= 5}>
            {curve ? 'a curve (adds an x-squared feature)' : 'a straight line'}
          </Label>
        </>
      )}

      {/* error readout */}
      <Label x={660} y={250} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 3}>
        average squared error
      </Label>
      <Label x={660} y={310} anchor="start" size="md" mono tone={curve ? 'success' : 'warning'} show={s >= 1 && s <= 3}>
        {`train  ${e.train.toFixed(2)}`}
      </Label>
      <Label x={660} y={370} anchor="start" size="md" mono tone={curve ? 'success' : 'warning'} show={s >= 2 && s <= 3}>
        {`test   ${e.test.toFixed(2)}`}
      </Label>
      <Label x={660} y={450} anchor="start" size="sm" wrap={300} tone="warning" show={c.during(2, 2)}>
        both high, almost no gap: the model is too simple
      </Label>
      <Label x={660} y={450} anchor="start" size="sm" wrap={300} tone="success" show={c.during(3, 3)}>
        both low: the shape is captured
      </Label>

      {/* diagnosis table */}
      <Table
        x={610}
        y={210}
        label="read the two errors"
        columns={['', 'train', 'test']}
        colW={[150, 90, 90]}
        rowH={56}
        rows={[
          ['underfit', 'high', 'high'],
          ['good fit', 'low', 'low'],
          ['overfit', 'low', 'high'],
        ]}
        highlightRows={{ 0: 'warning' }}
        show={c.during(4, 4)}
      />

      <Box x={790} y={360} w={340} h={300} fill="soft" tone="success" show={c.during(5, 5)} />
      <Label x={790} y={240} size="sm" weight={650} tone="success" show={c.during(5, 5)}>
        fixes for underfitting
      </Label>
      <Label x={790} y={370} size="sm" wrap={300} lineHeight={1.45} show={c.during(5, 5)}>
        {'a more flexible model\nbetter features\nless regularization\ntrain longer'}
      </Label>
      <Label x={790} y={540} size="sm" tone="danger" wrap={320} show={c.during(5, 5)}>
        more data alone will not help
      </Label>

      <Box x={500} y={330} w={780} h={150} fill="soft" tone="warning" show={final} />
      <Label x={500} y={330} size="md" wrap={720} show={final}>
        High training error + similar test error = underfitting
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        The model cannot represent the pattern. Give it more capacity or better features.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Too simple to learn',
  steps: [
    { caption: 'Twelve training points with a clear **U shape**: high on both ends, low in the middle.', duration: 6000 },
    { caption: 'Fit a **straight line**. The best it can do is nearly flat, far from the points at both ends and in the middle. The vertical bars are its errors. Training error: 8.85.', duration: 9000 },
    {
      caption: 'On new test points the error is 8.40, about the **same** as on training data. Both are high. The model is not memorizing anything; it simply cannot bend. That is **underfitting**.',
      checkpoint: {
        prompt: 'Training error is high (8.85). What will error on new test data look like?',
        options: ['Much lower', 'About as high', 'Near zero'],
        answer: 1,
        explanation: 'An underfit model is equally wrong everywhere: it never learned the pattern, so new data is no harder for it.',
      },
      duration: 9500,
    },
    { caption: 'Give the model a feature it needs, x squared, so it can bend. The curve follows the U. Train 0.54, test 0.63: both low.', duration: 8000 },
    { caption: 'Read the two errors together. **Underfit**: both high, small gap. **Overfit**: training low, test much higher. A good fit: both low and close.', duration: 9000 },
    { caption: 'Underfitting is fixed by giving the model more ability to fit: a more flexible model, better features, less regularization, or more training. **More data does not help**: the line stays a line.', duration: 9500 },
    { caption: 'Interview answer: underfitting means the model is too simple to capture the pattern, so error is high on training and test data alike. Fix it with a more flexible model or better features.', duration: 8500 },
  ],
  Scene,
});
