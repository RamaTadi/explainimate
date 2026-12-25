'use client';
import { Arrow, Label, Matrix, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   batch norm (down a column) info · layer norm (along a row) success
 *   input grid ink · not-yet-computed cells faint
 * Colour says WHO; brightness says WHERE TO LOOK.
 * All outputs are computed from the grid below (population standard deviation), rounded to 1 decimal.
 */

const X = [
  [1, 3, 5, 7],
  [2, 2, 8, 8],
  [9, 1, 3, 3],
  [0, 6, 4, 2],
];
const BN = [
  [-0.6, 0, 0, 0.8],
  [-0.3, -0.5, 1.6, 1.2],
  [1.7, -1.1, -1.1, -0.8],
  [-0.8, 1.6, -0.5, -1.2],
];
const LN = [
  [-1.3, -0.4, 0.4, 1.3],
  [-1, -1, 1, 1],
  [1.7, -1, -0.3, -0.3],
  [-1.3, 1.3, 0.4, -0.4],
];
const ROWS = ['A', 'B', 'C', 'D'];
const CELL = 78;
const IX = 120;
const OX = 590;
const MY = 250;

const f1 = (v: number | string) => (typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(1)) : v);
// output grid: only the cells computed so far
const partial = (src: number[][], keep: (r: number, c: number) => boolean) => src.map((row, r) => row.map((v, c) => (keep(r, c) ? v : '·')));

const NOTE: Record<number, [string, Tone]> = {
  0: ['rows: 4 examples in a batch · columns: 4 features', 'ink'],
  1: ['f1 over the batch: mean 3, spread ≈ 3.54', 'info'],
  2: ['each feature’s stats depend on the other examples', 'info'],
  3: ['example A alone: mean 4, spread ≈ 2.24', 'success'],
  4: ['each example uses only its own values', 'success'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bnMode = s === 1 || s === 2;
  const lnMode = s === 3 || s === 4;
  const out = s === 1 ? partial(BN, (_, col) => col === 0) : s === 2 ? BN : s === 3 ? partial(LN, (r) => r === 0) : LN;
  const note = NOTE[s];
  const single = s === 5;
  return (
    <>
      <SceneTitle sub="same formula, different direction">Batch norm vs layer norm</SceneTitle>

      <Place show={s <= 4}>
        {/* input grid with labels */}
        {['f1', 'f2', 'f3', 'f4'].map((f, i) => (
          <Label key={f} x={IX + i * CELL + CELL / 2} y={MY - 30} size="xs" tone={bnMode && (s === 2 || i === 0) ? 'info' : 'faint'} mono>
            {f}
          </Label>
        ))}
        {ROWS.map((r, i) => (
          <Label key={r} x={IX - 34} y={MY + i * CELL + CELL / 2} size="sm" tone={lnMode && (s === 4 || i === 0) ? 'success' : 'faint'} mono>
            {r}
          </Label>
        ))}
        <Matrix data={X} x={IX} y={MY} cell={CELL} format={f1} colHighlight={s === 1 ? { 0: 'info' } : s === 2 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info' } : {}} rowHighlight={s === 3 ? { 0: 'success' } : s === 4 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {}} />
        <Arrow from={[IX + 4 * CELL + 20, MY + 2 * CELL]} to={[OX - 20, MY + 2 * CELL]} tone={bnMode ? 'info' : lnMode ? 'success' : 'faint'} label={bnMode ? 'down each column' : lnMode ? 'along each row' : ''} labelSize="xs" show={s >= 1} />
        <Matrix key={bnMode ? 'bn' : 'ln'} data={out} x={OX} y={MY} cell={CELL} format={f1} show={s >= 1} colHighlight={bnMode ? (s === 1 ? { 0: 'info' } : { 0: 'info', 1: 'info', 2: 'info', 3: 'info' }) : {}} rowHighlight={lnMode ? (s === 3 ? { 0: 'success' } : { 0: 'success', 1: 'success', 2: 'success', 3: 'success' }) : {}} />
        <Label x={OX + 2 * CELL} y={MY - 30} size="sm" tone={bnMode ? 'info' : 'success'} weight={650} show={s >= 1}>
          {bnMode ? 'batch norm' : 'layer norm'}
        </Label>
        {note && (
          <Label key={`n${s}`} x={500} y={640} size="sm" tone={note[1]} delay={0.5}>
            {note[0]}
          </Label>
        )}
      </Place>

      {/* batch of one */}
      <Place show={single}>
        <Label x={500} y={190} size="sm" tone="ink">
          a batch of ONE example: A = 1, 3, 5, 7
        </Label>
        <Swimlane x={60} y={240} w={420} h={380} title="batch norm" sub="each column holds one value" tone="info" active />
        <Swimlane x={520} y={240} w={420} h={380} title="layer norm" sub="the row still has four values" tone="success" active />
        <Matrix data={[[0, 0, 0, 0]]} x={114} y={390} cell={78} format={f1} rowHighlight={{ 0: 'info' }} />
        <Label x={270} y={540} size="sm" tone="info" wrap={360}>
          spread 0: no information, so it needs saved running averages
        </Label>
        <Matrix data={[LN[0]!]} x={574} y={390} cell={78} format={f1} rowHighlight={{ 0: 'success' }} delay={0.4} />
        <Label x={730} y={540} size="sm" tone="success" wrap={360} delay={0.4}>
          works the same in training and inference
        </Label>
      </Place>

      <Place show={s === 6}>
        <Swimlane x={60} y={190} w={420} h={430} title="batch norm" sub="per feature, across the batch" tone="info" active />
        <Swimlane x={520} y={190} w={420} h={430} title="layer norm" sub="per example, across features" tone="success" active />
        {['convolutional image nets', 'needs decent batch sizes', 'running averages at inference'].map((t, i) => (
          <Label key={t} x={270} y={350 + i * 80} size="sm" tone="ink" wrap={360} delay={0.2 * i}>
            {t}
          </Label>
        ))}
        {['transformers and RNNs', 'batch size 1 is fine', 'identical at train and inference'].map((t, i) => (
          <Label key={t} x={730} y={350 + i * 80} size="sm" tone="ink" wrap={360} delay={0.2 * i + 0.3}>
            {t}
          </Label>
        ))}
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Columns vs rows',
  steps: [
    { caption: 'One layer’s activations for a mini-batch as a grid: each **row** is an example (A to D), each **column** is a feature (f1 to f4). Both normalizations rescale numbers to mean 0 and spread 1. The only question is: which numbers are grouped together?', duration: 11500 },
    { caption: '**Batch norm goes down a column.** Feature f1 across the batch is 1, 2, 9, 0: mean 3, standard deviation ≈ 3.54. Each value becomes (x − 3) / 3.54.', duration: 10000 },
    { caption: 'Every column is done the same way, one feature at a time. Notice that example A’s new values depend on B, C and D: change the batch and A’s output changes.', duration: 10000 },
    { caption: '**Layer norm goes along a row.** Example A alone is 1, 3, 5, 7: mean 4, spread ≈ 2.24, giving −1.3, −0.4, 0.4, 1.3. No other example is involved.', duration: 10000 },
    { caption: 'Every row is done the same way, each example on its own. Both methods then apply a learned scale γ and shift β per feature.', duration: 8500 },
    {
      caption: 'Now a **batch of one**. Batch norm’s columns each hold a single value: spread 0, so the batch statistics are useless and it must rely on running averages saved in training. Layer norm still has a whole row to work with.',
      checkpoint: {
        prompt: 'You must run with batch size 1, or on sentences of different lengths. Which normalization works without any saved statistics?',
        options: ['Batch norm', 'Layer norm', 'Neither'],
        answer: 1,
        explanation: 'Layer norm uses only the example’s own features, so it needs no other examples and no running averages. It behaves identically in training and inference.',
      },
      duration: 12000,
    },
    { caption: 'Interview answer: batch norm normalizes each feature across the batch; layer norm normalizes each example across its features. Layer norm needs no batch statistics, so it works at batch size 1 and on variable-length sequences: the default in transformers and RNNs. Batch norm is common in CNNs.', duration: 12500 },
  ],
  Scene,
});
