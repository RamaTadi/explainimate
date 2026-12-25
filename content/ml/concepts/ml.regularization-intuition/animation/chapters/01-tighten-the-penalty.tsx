'use client';
import { BarChart, Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const PTS: [number, number][] = [[0.05, 0.35], [0.15, 0.7], [0.25, 0.92], [0.35, 0.32], [0.45, 0.67], [0.55, -0.08], [0.65, -0.87], [0.75, -0.85], [0.85, -0.75], [0.95, -0.42]];
const NONE: [number, number][] = [[0.05, 0.345], [0.07, -0.077], [0.09, -0.062], [0.11, 0.167], [0.13, 0.458], [0.15, 0.722], [0.17, 0.909], [0.19, 1.006], [0.21, 1.017], [0.23, 0.96], [0.25, 0.86], [0.27, 0.741], [0.29, 0.626], [0.31, 0.53], [0.33, 0.465], [0.35, 0.433], [0.37, 0.431], [0.39, 0.453], [0.41, 0.485], [0.43, 0.515], [0.45, 0.527], [0.47, 0.511], [0.49, 0.457], [0.51, 0.359], [0.53, 0.218], [0.55, 0.04], [0.57, -0.167], [0.59, -0.386], [0.61, -0.6], [0.63, -0.792], [0.65, -0.942], [0.67, -1.037], [0.69, -1.069], [0.71, -1.036], [0.73, -0.947], [0.75, -0.82], [0.77, -0.685], [0.79, -0.577], [0.81, -0.533], [0.83, -0.588], [0.85, -0.758], [0.87, -1.03], [0.89, -1.337], [0.91, -1.535], [0.93, -1.366], [0.95, -0.419]];
const RIGHT: [number, number][] = [[0.05, 0.369], [0.07, 0.439], [0.09, 0.505], [0.11, 0.565], [0.13, 0.619], [0.15, 0.667], [0.17, 0.709], [0.19, 0.742], [0.21, 0.769], [0.23, 0.787], [0.25, 0.796], [0.27, 0.796], [0.29, 0.787], [0.31, 0.768], [0.33, 0.739], [0.35, 0.701], [0.37, 0.652], [0.39, 0.594], [0.41, 0.527], [0.43, 0.45], [0.45, 0.365], [0.47, 0.273], [0.49, 0.174], [0.51, 0.071], [0.53, -0.037], [0.55, -0.147], [0.57, -0.258], [0.59, -0.367], [0.61, -0.473], [0.63, -0.573], [0.65, -0.665], [0.67, -0.746], [0.69, -0.816], [0.71, -0.871], [0.73, -0.909], [0.75, -0.93], [0.77, -0.932], [0.79, -0.914], [0.81, -0.878], [0.83, -0.824], [0.85, -0.756], [0.87, -0.677], [0.89, -0.594], [0.91, -0.515], [0.93, -0.451], [0.95, -0.414]];
const STRONG: [number, number][] = [[0.05, 0.453], [0.07, 0.442], [0.09, 0.432], [0.11, 0.421], [0.13, 0.41], [0.15, 0.398], [0.17, 0.386], [0.19, 0.373], [0.21, 0.36], [0.23, 0.346], [0.25, 0.332], [0.27, 0.317], [0.29, 0.301], [0.31, 0.285], [0.33, 0.268], [0.35, 0.251], [0.37, 0.233], [0.39, 0.214], [0.41, 0.194], [0.43, 0.174], [0.45, 0.152], [0.47, 0.13], [0.49, 0.107], [0.51, 0.083], [0.53, 0.057], [0.55, 0.031], [0.57, 0.004], [0.59, -0.024], [0.61, -0.054], [0.63, -0.084], [0.65, -0.116], [0.67, -0.149], [0.69, -0.183], [0.71, -0.218], [0.73, -0.255], [0.75, -0.292], [0.77, -0.331], [0.79, -0.371], [0.81, -0.413], [0.83, -0.455], [0.85, -0.498], [0.87, -0.542], [0.89, -0.587], [0.91, -0.632], [0.93, -0.678], [0.95, -0.724]];
const TRUTH: [number, number][] = [[0.05, 0.309], [0.07, 0.426], [0.09, 0.536], [0.11, 0.637], [0.13, 0.729], [0.15, 0.809], [0.17, 0.876], [0.19, 0.93], [0.21, 0.969], [0.23, 0.992], [0.25, 1.0], [0.27, 0.992], [0.29, 0.969], [0.31, 0.93], [0.33, 0.876], [0.35, 0.809], [0.37, 0.729], [0.39, 0.637], [0.41, 0.536], [0.43, 0.426], [0.45, 0.309], [0.47, 0.187], [0.49, 0.063], [0.51, -0.063], [0.53, -0.187], [0.55, -0.309], [0.57, -0.426], [0.59, -0.536], [0.61, -0.637], [0.63, -0.729], [0.65, -0.809], [0.67, -0.876], [0.69, -0.93], [0.71, -0.969], [0.73, -0.992], [0.75, -1.0], [0.77, -0.992], [0.79, -0.969], [0.81, -0.93], [0.83, -0.876], [0.85, -0.809], [0.87, -0.729], [0.89, -0.637], [0.91, -0.536], [0.93, -0.426], [0.95, -0.309]];

// Illustrative: 10 noisy points from a sine wave, a 10-weight polynomial fitted with
// a squared-weight penalty λ = 0, 1e-5 and 1. Test errors measured on 200 fresh points.
const PX = 70;
const PY = 180;
const PW = 520;
const PH = 380;
const YD: [number, number] = [-1.8, 1.8];
const sx = (v: number) => PX + PW * v;
const sy = (v: number) => PY + PH * (1 - (v - YD[0]) / (YD[1] - YD[0]));

const SETTINGS = {
  none: { curve: NONE, knob: 0, lam: 'λ = 0', train: 0.01, test: 0.21, weights: 'enormous' },
  right: { curve: RIGHT, knob: 0.35, lam: 'λ small', train: 0.03, test: 0.06, weights: 'moderate' },
  strong: { curve: STRONG, knob: 1, lam: 'λ very large', train: 0.18, test: 0.3, weights: 'tiny' },
} as const;

const DX = 680; // dial left
const DW = 270;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const key = c.pick<'none' | 'right' | 'strong'>({ 0: 'none', 4: 'right', 5: 'strong', 6: 'right' });
  const st = SETTINGS[key];
  const showErr = c.at(1) && s !== 6 && !final;
  const dial = c.at(3) && !final;

  return (
    <>
      <SceneTitle sub="trade a little training fit for a simpler model">Regularization</SceneTitle>

      {/* the fit */}
      <LineChart
        x={PX}
        y={PY}
        w={PW}
        h={PH}
        xDomain={[0, 1]}
        yDomain={YD}
        xLabel="input"
        yLabel="output"
        draw={false}
        series={[
          ...(c.at(1) ? [{ id: 'truth', points: TRUTH, tone: 'faint' as const, dashed: true }] : []),
          { id: 'fit', points: st.curve, tone: 'accent' as const },
        ]}
        show={!final}
      />
      {PTS.map(([x, y], i) => (
        <Box key={i} x={sx(x)} y={sy(y)} w={18} h={18} radius={9} fill="solid" tone="ink" show={!final} delay={i * 0.03} />
      ))}
      <Label x={sx(0.5)} y={PY + PH + 60} size="xs" tone="faint" show={c.at(1) && !final}>
        dashed = the real pattern · dots = noisy training data
      </Label>

      {/* the penalty formula */}
      <Box x={815} y={200} w={300} h={100} tone="accent" fill="soft" glow={s === 3} show={dial}>
        <Label y={-22} size="sm" weight={650}>
          loss = fit error
        </Label>
        <Label y={18} size="sm" weight={650} tone="accent">
          + λ × weight size
        </Label>
      </Box>

      {/* the λ dial */}
      <Label x={DX} y={300} anchor="start" size="xs" tone="muted" show={dial}>
        penalty strength
      </Label>
      <Box x={DX + DW / 2} y={340} w={DW} h={8} radius={4} fill="soft" tone="faint" show={dial} />
      <Box x={DX + DW * st.knob} y={340} w={30} h={30} radius={15} fill="solid" tone="accent" glow={s === 4 || s === 5} show={dial} />
      <Label x={DX + DW} y={382} anchor="end" size="xs" weight={650} tone="accent" mono show={dial}>
        {st.lam}
      </Label>

      {/* errors */}
      <BarChart
        x={700}
        y={450}
        w={240}
        h={140}
        max={0.32}
        format={(v) => v.toFixed(2)}
        bars={[
          { label: 'train error', value: st.train, tone: 'muted' },
          { label: 'test error', value: st.test, tone: st.test < 0.1 ? 'success' : 'danger' },
        ]}
        show={showErr}
      />
      <Label x={820} y={660} size="xs" tone="muted" show={showErr && c.at(2)}>
        {`weights: ${st.weights}`}
      </Label>

      {/* choosing λ */}
      <Label x={820} y={425} size="sm" weight={650} show={s === 6}>
        test error by λ
      </Label>
      <BarChart
        x={680}
        y={480}
        w={280}
        h={130}
        max={0.32}
        format={(v) => v.toFixed(2)}
        bars={[
          { label: 'none', value: 0.21, tone: 'danger' },
          { label: 'small', value: 0.06, tone: 'success' },
          { label: 'large', value: 0.3, tone: 'danger' },
        ]}
        show={s === 6}
      />
      <Label x={820} y={690} size="xs" tone="muted" wrap={300} show={s === 6}>
        pick λ on a validation set
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          loss = fit error + λ × weight size
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          Large weights become expensive, so the model settles for a smoother fit that generalises.
        </Label>
        <Label y={70} size="sm" wrap={760} tone="muted">
          Tune λ on validation data: too small overfits, too large underfits.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'A penalty that pulls a wiggly fit smooth',
  steps: [
    { caption: 'Ten noisy points follow a gentle wave. A very flexible curve, with 10 weights to tune, bends through **every single point**. It looks like a perfect fit.', duration: 7500 },
    { caption: 'On fresh points it never saw, it does badly: training error 0.01, **test error 0.21**. The wiggles chase noise, not the real pattern (dashed). This is overfitting.', duration: 8500 },
    { caption: 'How does a curve make bends that sharp? With **enormous weights** that cancel each other out. Wild weights are the signature of a model memorising noise.', duration: 7500 },
    { caption: '**Regularization** changes what training minimises: the loss becomes the fit error **plus a penalty** for large weights. λ (lambda) is the penalty strength, a knob you set before training.', duration: 9000 },
    {
      caption: 'Turn λ up a little. Large weights now cost too much, so training settles for a **smooth wave**. Training error rises slightly to 0.03, while **test error drops to 0.06**.',
      checkpoint: {
        prompt: 'With the penalty switched on, what happens to the error on the training points?',
        options: ['It rises a little', 'It falls to zero', 'It stays exactly the same'],
        answer: 0,
        explanation: 'The model no longer bends through every point, so it fits the training data slightly worse. In exchange it fits new data much better.',
      },
      duration: 9000,
    },
    { caption: 'Turn λ up too far and the curve can hardly bend: it goes **almost flat**. Training and test error are both high. Too much penalty causes **underfitting**.', duration: 8000 },
    { caption: 'So λ is a hyperparameter with a sweet spot. Try several values and keep the one with the lowest error on a **validation set** (data held back from training).', duration: 8000 },
    { caption: 'The interview line: regularization adds a complexity penalty, usually on weight size, to the loss. The model trades a little training error for a simpler fit that generalises better; tune its strength on validation data.', duration: 9000 },
  ],
  Scene,
});
