'use client';
import { Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Illustrative data: 10 noisy training points from a smooth wave, 9 new (test) points
// from the same wave. Curves are least-squares fits with 2, 4 and 10 adjustable
// numbers (polynomials of degree 1, 3, 9). Errors = average squared error.
const TRAIN: readonly (readonly [number, number])[] = [[0.045, 0.089], [0.176, 1.025], [0.236, 1.082], [0.324, 0.733], [0.439, 0.876], [0.563, -0.186], [0.667, -1.162], [0.752, -1.247], [0.839, -0.769], [0.975, -0.079]];
const TEST: readonly (readonly [number, number])[] = [[0.082, 0.419], [0.184, 1.067], [0.310, 0.607], [0.398, 0.676], [0.511, -0.365], [0.602, -0.637], [0.698, -1.077], [0.818, -1.213], [0.895, -0.751]];
const FITS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[0.045, 0.925], [0.057, 0.902], [0.068, 0.880], [0.080, 0.857], [0.092, 0.834], [0.103, 0.812], [0.115, 0.789], [0.127, 0.766], [0.138, 0.744], [0.150, 0.721], [0.161, 0.699], [0.173, 0.676], [0.185, 0.653], [0.196, 0.631], [0.208, 0.608], [0.220, 0.585], [0.231, 0.563], [0.243, 0.540], [0.254, 0.517], [0.266, 0.495], [0.278, 0.472], [0.289, 0.450], [0.301, 0.427], [0.313, 0.404], [0.324, 0.382], [0.336, 0.359], [0.347, 0.336], [0.359, 0.314], [0.371, 0.291], [0.382, 0.269], [0.394, 0.246], [0.406, 0.223], [0.417, 0.201], [0.429, 0.178], [0.440, 0.155], [0.452, 0.133], [0.464, 0.110], [0.475, 0.087], [0.487, 0.065], [0.498, 0.042], [0.510, 0.020], [0.522, -0.003], [0.533, -0.026], [0.545, -0.048], [0.557, -0.071], [0.568, -0.094], [0.580, -0.116], [0.591, -0.139], [0.603, -0.162], [0.615, -0.184], [0.626, -0.207], [0.638, -0.229], [0.650, -0.252], [0.661, -0.275], [0.673, -0.297], [0.684, -0.320], [0.696, -0.343], [0.708, -0.365], [0.719, -0.388], [0.731, -0.411], [0.743, -0.433], [0.754, -0.456], [0.766, -0.478], [0.777, -0.501], [0.789, -0.524], [0.801, -0.546], [0.812, -0.569], [0.824, -0.592], [0.836, -0.614], [0.847, -0.637], [0.859, -0.659], [0.870, -0.682], [0.882, -0.705], [0.894, -0.727], [0.905, -0.750], [0.917, -0.773], [0.928, -0.795], [0.940, -0.818], [0.952, -0.841], [0.963, -0.863], [0.975, -0.886]],
  3: [[0.045, 0.043], [0.057, 0.181], [0.068, 0.308], [0.080, 0.424], [0.092, 0.531], [0.103, 0.628], [0.115, 0.716], [0.127, 0.795], [0.138, 0.865], [0.150, 0.926], [0.161, 0.979], [0.173, 1.024], [0.185, 1.061], [0.196, 1.090], [0.208, 1.112], [0.220, 1.128], [0.231, 1.136], [0.243, 1.138], [0.254, 1.134], [0.266, 1.124], [0.278, 1.109], [0.289, 1.088], [0.301, 1.062], [0.313, 1.031], [0.324, 0.995], [0.336, 0.955], [0.347, 0.911], [0.359, 0.864], [0.371, 0.812], [0.382, 0.758], [0.394, 0.700], [0.406, 0.640], [0.417, 0.578], [0.429, 0.513], [0.440, 0.447], [0.452, 0.378], [0.464, 0.309], [0.475, 0.238], [0.487, 0.167], [0.498, 0.094], [0.510, 0.022], [0.522, -0.050], [0.533, -0.122], [0.545, -0.194], [0.557, -0.265], [0.568, -0.335], [0.580, -0.403], [0.591, -0.470], [0.603, -0.535], [0.615, -0.598], [0.626, -0.659], [0.638, -0.717], [0.650, -0.772], [0.661, -0.823], [0.673, -0.872], [0.684, -0.916], [0.696, -0.957], [0.708, -0.993], [0.719, -1.025], [0.731, -1.052], [0.743, -1.074], [0.754, -1.091], [0.766, -1.102], [0.777, -1.107], [0.789, -1.106], [0.801, -1.099], [0.812, -1.085], [0.824, -1.064], [0.836, -1.036], [0.847, -1.000], [0.859, -0.956], [0.870, -0.905], [0.882, -0.845], [0.894, -0.777], [0.905, -0.700], [0.917, -0.614], [0.928, -0.518], [0.940, -0.413], [0.952, -0.298], [0.963, -0.173], [0.975, -0.038]],
  9: [[0.045, 0.089], [0.057, -0.843], [0.068, -1.246], [0.080, -1.290], [0.092, -1.106], [0.103, -0.793], [0.115, -0.424], [0.127, -0.049], [0.138, 0.296], [0.150, 0.591], [0.161, 0.825], [0.173, 0.996], [0.185, 1.107], [0.196, 1.164], [0.208, 1.177], [0.220, 1.155], [0.231, 1.108], [0.243, 1.047], [0.254, 0.979], [0.266, 0.911], [0.278, 0.851], [0.289, 0.801], [0.301, 0.764], [0.313, 0.741], [0.324, 0.733], [0.336, 0.738], [0.347, 0.754], [0.359, 0.777], [0.371, 0.805], [0.382, 0.834], [0.394, 0.860], [0.406, 0.880], [0.417, 0.891], [0.429, 0.889], [0.440, 0.873], [0.452, 0.841], [0.464, 0.793], [0.475, 0.727], [0.487, 0.645], [0.498, 0.547], [0.510, 0.435], [0.522, 0.311], [0.533, 0.178], [0.545, 0.039], [0.557, -0.105], [0.568, -0.249], [0.580, -0.391], [0.591, -0.528], [0.603, -0.658], [0.615, -0.778], [0.626, -0.887], [0.638, -0.983], [0.650, -1.065], [0.661, -1.134], [0.673, -1.188], [0.684, -1.230], [0.696, -1.258], [0.708, -1.275], [0.719, -1.281], [0.731, -1.277], [0.743, -1.264], [0.754, -1.243], [0.766, -1.214], [0.777, -1.175], [0.789, -1.128], [0.801, -1.069], [0.812, -0.997], [0.824, -0.909], [0.836, -0.802], [0.847, -0.675], [0.859, -0.525], [0.870, -0.352], [0.882, -0.158], [0.894, 0.052], [0.905, 0.266], [0.917, 0.468], [0.928, 0.632], [0.940, 0.721], [0.952, 0.682], [0.963, 0.446], [0.975, -0.079]],
};
const ERR: Record<number, { train: number; test: number }> = {
  1: { train: 0.383, test: 0.211 },
  3: { train: 0.046, test: 0.042 },
  9: { train: 0.000, test: 0.481 },
};

const PX = 70;
const PY = 175;
const PW = 560;
const PH = 360;
const Y0 = -1.6;
const Y1 = 1.6;
const sx = (v: number) => PX + v * PW;
const sy = (v: number) => PY + PH - ((v - Y0) / (Y1 - Y0)) * PH;

const MODELS = [
  { deg: 1, name: 'straight line', knobs: 2 },
  { deg: 3, name: 'gentle curve', knobs: 4 },
  { deg: 9, name: 'very bendy curve', knobs: 10 },
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  // which fit is on screen
  const deg = c.pick<number>({ 0: 0, 1: 1, 2: 3, 3: 9, 6: 9 });
  const model = MODELS.find((m) => m.deg === deg);
  const showTest = c.during(4, 7);
  const chart = c.during(5, 5);
  const fitTone: Tone = deg === 9 && s >= 4 ? 'danger' : 'accent';
  const err = deg ? ERR[deg] : undefined;

  return (
    <>
      <SceneTitle sub="fits the training data, fails on new data">Overfitting</SceneTitle>

      {!final && (
        <>
          <LineChart
            x={PX}
            y={PY}
            w={PW}
            h={PH}
            xDomain={[0, 1]}
            yDomain={[Y0, Y1]}
            xLabel="input"
            yLabel="output"
            series={deg ? [{ id: 'fit', points: FITS[deg]!, tone: fitTone }] : []}
            draw={false}
          />
          {TRAIN.map(([a, b], i) => (
            <Box key={`tr-${i}`} x={sx(a)} y={sy(b)} w={18} h={18} radius={9} fill="solid" tone="ink" delay={i * 0.04} />
          ))}
          {TEST.map(([a, b], i) => (
            <Box key={`te-${i}`} x={sx(a)} y={sy(b)} w={18} h={18} radius={9} fill="soft" tone="info" strokeWidth="bold" show={showTest} delay={i * 0.05} />
          ))}

          {/* legend */}
          <Box x={PX + 20} y={PY + PH + 60} w={18} h={18} radius={9} fill="solid" tone="ink" />
          <Label x={PX + 40} y={PY + PH + 60} anchor="start" size="sm" tone="muted">
            training data
          </Label>
          <Box x={PX + 260} y={PY + PH + 60} w={18} h={18} radius={9} fill="soft" tone="info" strokeWidth="bold" show={showTest} />
          <Label x={PX + 280} y={PY + PH + 60} anchor="start" size="sm" tone="info" show={showTest}>
            new data (test set)
          </Label>

          {/* current model + errors */}
          <Label x={PX} y={PY + PH + 115} anchor="start" size="sm" weight={650} tone={fitTone} show={!!model}>
            {model ? `${model.name}: ${model.knobs} adjustable numbers` : ''}
          </Label>
          <Label x={PX} y={PY + PH + 160} anchor="start" size="sm" mono show={!!err}>
            {err ? `train error ${err.train.toFixed(2)}` : ''}
          </Label>
          <Label x={PX + 290} y={PY + PH + 160} anchor="start" size="sm" mono tone={deg === 9 ? 'danger' : 'info'} show={!!err && showTest}>
            {err ? `test error ${err.test.toFixed(2)}` : ''}
          </Label>
        </>
      )}

      {/* right panel: train vs test error as the model gets more flexible */}
      <LineChart
        x={700}
        y={230}
        w={210}
        h={260}
        xDomain={[0, 2]}
        yDomain={[0, 0.5]}
        yLabel="error"
        series={[
          { id: 'train', points: MODELS.map((m, i) => [i, ERR[m.deg]!.train] as const), tone: 'ink', label: 'train' },
          { id: 'test', points: MODELS.map((m, i) => [i, ERR[m.deg]!.test] as const), tone: 'info', label: 'test' },
        ]}
        show={chart}
      />
      {['line', 'gentle', 'bendy'].map((t, i) => (
        <Label key={t} x={700 + i * 105} y={518} size="xs" tone="muted" show={chart}>
          {t}
        </Label>
      ))}
      <Label x={805} y={580} size="sm" tone="danger" wrap={250} show={chart}>
        the gap opens: overfitting
      </Label>

      <Box x={840} y={300} w={250} h={150} fill="soft" tone="warning" show={c.during(6, 6)} />
      <Label x={840} y={300} size="sm" wrap={220} show={c.during(6, 6)}>
        it learned the noise: random wobble that will not repeat
      </Label>

      <Box x={840} y={340} w={260} h={300} fill="soft" tone="success" show={c.during(7, 7)} />
      <Label x={840} y={225} size="sm" weight={650} tone="success" show={c.during(7, 7)}>
        fixes
      </Label>
      <Label x={840} y={355} size="sm" wrap={230} lineHeight={1.45} show={c.during(7, 7)}>
        {'more data\nsimpler model\npenalize complexity\nstop training earlier'}
      </Label>

      {/* summary */}
      <Box x={500} y={330} w={760} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={700} show={final}>
        Low training error + high test error = overfitting
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Detect it by comparing error on data the model never saw. Fix it with more data or a less flexible model.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Memorizing the noise',
  steps: [
    { caption: 'Ten training points. They follow a smooth wave, plus a little random **noise**: wobble from measurement and chance. A good model should learn the wave, not the wobble.', duration: 8000 },
    { caption: 'A **straight line** has only 2 adjustable numbers. It cannot bend, so it misses the shape. Training error: 0.38.', duration: 7000 },
    { caption: 'A **gentle curve** with 4 adjustable numbers follows the wave. Training error drops to 0.05.', duration: 6500 },
    { caption: 'A **very bendy curve** with 10 adjustable numbers, one per point, threads through every dot. Training error: 0.00. Perfect?', duration: 7500 },
    {
      caption: 'New points from the same wave arrive: the **test set**. The bendy curve swings between its training dots and misses them. Test error 0.48, worse than the straight line.',
      checkpoint: {
        prompt: 'New data arrives from the same wave. Which model will predict it best?',
        options: ['The bendy curve: its training error is 0', 'The gentle curve', 'The straight line'],
        answer: 1,
        explanation: 'The bendy curve copied the noise of its 10 dots. The gentle curve learned the wave, which is what new data shares.',
      },
      duration: 9500,
    },
    { caption: 'Plot both errors as the model gets more flexible. Training error keeps falling. Test error falls, then **rises**. That widening gap is **overfitting**.', duration: 8500 },
    { caption: 'Why: with enough knobs, the model fits the **noise** in its training points. The noise is random, so it does not repeat in new data, and every bend it caused becomes an error.', duration: 9000 },
    { caption: 'Fixes: more training data, a simpler model, a penalty that discourages extreme fits (**regularization**), or stopping training before the model starts memorizing.', duration: 8500 },
    { caption: 'Interview answer: overfitting means the model learned the noise in its training data. You spot it as low training error with much higher test or validation error.', duration: 8000 },
  ],
  Scene,
});
