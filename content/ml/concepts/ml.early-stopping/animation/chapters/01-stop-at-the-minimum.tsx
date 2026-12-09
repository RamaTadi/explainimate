'use client';
import { Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const TRAIN: [number, number][] = [[0, 0.93], [1, 0.817], [2, 0.719], [3, 0.634], [4, 0.56], [5, 0.496], [6, 0.441], [7, 0.393], [8, 0.351], [9, 0.315], [10, 0.284], [11, 0.257], [12, 0.233], [13, 0.213], [14, 0.195], [15, 0.18], [16, 0.166], [17, 0.155], [18, 0.145], [19, 0.136], [20, 0.129], [21, 0.122], [22, 0.117], [23, 0.112], [24, 0.108], [25, 0.104], [26, 0.101], [27, 0.098], [28, 0.096], [29, 0.093], [30, 0.092], [31, 0.09], [32, 0.089], [33, 0.088], [34, 0.087], [35, 0.086]];
const VAL: [number, number][] = [[0, 1.07], [1, 0.94], [2, 0.829], [3, 0.736], [4, 0.656], [5, 0.589], [6, 0.533], [7, 0.485], [8, 0.444], [9, 0.411], [10, 0.384], [11, 0.364], [12, 0.349], [13, 0.34], [14, 0.335], [15, 0.334], [16, 0.337], [17, 0.343], [18, 0.352], [19, 0.365], [20, 0.38], [21, 0.398], [22, 0.418], [23, 0.441], [24, 0.466], [25, 0.493], [26, 0.523], [27, 0.554], [28, 0.588], [29, 0.624], [30, 0.661], [31, 0.701], [32, 0.743], [33, 0.786], [34, 0.831], [35, 0.879]];

// Illustrative curves. Validation loss is lowest at epoch 15; with patience 5, training stops at epoch 20.
const PX = 80;
const PY = 190;
const PW = 560;
const PH = 380;
const XD: [number, number] = [0, 35];
const YD: [number, number] = [0, 1.1];
const sx = (v: number) => PX + (PW * (v - XD[0])) / (XD[1] - XD[0]);
const sy = (v: number) => PY + PH * (1 - (v - YD[0]) / (YD[1] - YD[0]));
const upTo = (pts: [number, number][], n: number) => pts.map((p, i) => pts[Math.min(i, n)] ?? p);
const BEST = 15;
const STOP = 20;
const RX = 700; // right panel

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const n = c.pick<number>({ 0: 10, 2: BEST, 3: STOP, 5: 35, 6: STOP });
  const bestVal = VAL[BEST]?.[1] ?? 0;
  const since = Math.max(0, n - BEST);

  return (
    <>
      <SceneTitle sub="stop when validation loss stops improving">Early stopping</SceneTitle>

      <LineChart
        x={PX}
        y={PY}
        w={PW}
        h={PH}
        xDomain={XD}
        yDomain={YD}
        xLabel="epoch (one pass over the training data)"
        yLabel="loss"
        draw={false}
        series={[
          { id: 'train', points: upTo(TRAIN, n), tone: 'info' },
          ...(c.at(1) ? [{ id: 'val', points: upTo(VAL, n), tone: 'accent' as const }] : []),
        ]}
        show={!final}
      />
      <Label x={sx(n) + 12} y={sy(TRAIN[n]?.[1] ?? 0) + 22} anchor="start" size="xs" weight={650} tone="info" show={!final}>
        training
      </Label>
      <Label x={sx(n) + 12} y={sy(VAL[n]?.[1] ?? 0) - 18} anchor="start" size="xs" weight={650} tone="accent" show={c.at(1) && !final}>
        validation
      </Label>

      {/* best epoch marker and stop line */}
      <Box x={sx(BEST)} y={(PY + PY + PH) / 2} w={3} h={PH} radius={1} fill="solid" tone="success" show={c.at(2) && !final} />
      <Box x={sx(BEST)} y={sy(bestVal)} w={22} h={22} radius={11} fill="solid" tone="success" glow={s === 2 || s === 4} show={c.at(2) && !final} />
      <Label x={sx(BEST)} y={PY - 18} size="xs" weight={650} tone="success" show={c.at(2) && !final}>
        best: epoch 15
      </Label>
      <Box x={sx(STOP)} y={(PY + PY + PH) / 2} w={3} h={PH} radius={1} fill="solid" tone="danger" show={c.at(3) && s !== 5 && !final} />
      <Label x={sx(STOP) + 8} y={PY + 20} anchor="start" size="xs" weight={650} tone="danger" show={c.at(3) && s !== 5 && !final}>
        stop
      </Label>

      {/* status panel */}
      <Label x={RX} y={220} anchor="start" size="sm" mono weight={650} show={c.during(0, 4)}>
        {`epoch ${n}`}
      </Label>
      <Label x={RX} y={270} anchor="start" size="sm" tone="success" weight={650} wrap={280} show={c.during(2, 4)}>
        {`best so far: ${bestVal.toFixed(2)}, weights saved`}
      </Label>
      <Label x={RX} y={340} anchor="start" size="sm" tone={since >= 5 ? 'danger' : 'muted'} weight={650} wrap={280} show={c.during(2, 4)}>
        {`no improvement for ${since} of 5 epochs`}
      </Label>
      <Box x={830} y={450} w={260} h={90} tone="success" fill="soft" glow show={s === 4}>
        <Label y={-16} size="sm" weight={650}>
          restore epoch 15
        </Label>
        <Label y={20} size="xs" tone="muted">
          not the last one
        </Label>
      </Box>
      <Label x={RX} y={430} anchor="start" size="sm" weight={650} tone="danger" wrap={280} show={s === 5}>
        Kept going: validation loss climbs while training loss still falls.
      </Label>
      <Label x={RX} y={250} anchor="start" size="sm" weight={600} wrap={280} show={s === 6}>
        Fewer steps keep the weights from fitting noise: a cheap form of regularization.
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" weight={600} tone="muted" wrap={280} show={s === 6}>
        Validation picked the stop, so report on a separate test set.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          watch validation loss, keep the best weights
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          Stop after a patience window with no improvement, then restore the best checkpoint.
        </Label>
        <Label y={70} size="sm" wrap={760} tone="muted">
          It halts training where overfitting begins: cheap regularization.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Stop where validation loss bottoms out',
  steps: [
    { caption: 'Training runs in **epochs**: one epoch is one full pass over the training data. After each one we measure the **training loss**. For the first 10 epochs it falls steadily. (Illustrative numbers.)', duration: 9000 },
    { caption: 'We also measure loss on a **validation set**: data held back from training, used only to check progress. Early on, it falls too. The model is learning the real pattern.', duration: 8500 },
    { caption: 'At epoch 15 validation loss reaches its **lowest point**. Each time it hits a new best, we save a copy of the weights: a **checkpoint**.', duration: 7500 },
    {
      caption: 'Training loss keeps falling, but validation loss now **rises**: the model has started fitting noise. After 5 epochs with no improvement (the **patience**), training stops at epoch 20.',
      duration: 9500,
    },
    {
      caption: 'We do not keep the last weights. We **restore the checkpoint from epoch 15**, where the model generalised best.',
      checkpoint: {
        prompt: 'Training stopped at epoch 20 after 5 epochs without improvement. Which weights should the final model use?',
        options: ['Epoch 20, the latest', 'Epoch 15, the best validation loss', 'Epoch 35, after training longer'],
        answer: 1,
        explanation: 'The checkpoint saved at the validation minimum (epoch 15) is the one that generalised best. Epoch 20 is already overfitting a little.',
      },
      duration: 7000,
    },
    { caption: 'Had we kept going to epoch 35, training loss would keep improving while validation loss **climbs steeply**. That gap is overfitting, growing epoch by epoch.', duration: 8000 },
    { caption: 'Fewer training steps give the weights less time to bend around noise, so early stopping works as cheap **regularization** and saves compute. Patience absorbs noisy epochs. Because validation chose the stop, report the final score on a separate test set.', duration: 11000 },
    { caption: 'The interview line: early stopping monitors validation loss, saves the best weights, stops once it has not improved for a patience window, and restores the best checkpoint. It halts training where overfitting begins.', duration: 9000 },
  ],
  Scene,
});
