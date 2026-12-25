'use client';
import { Box, Label, Matrix, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input row(s) info · weights warning · bias muted · results ink, with the cell
 *   being computed in accent · ReLU zeroing danger · output success
 * Colour says WHO; brightness (highlight) says WHERE TO LOOK.
 */

// Illustrative small integers so the arithmetic can be checked by hand.
const x = [1, 2, 1];
const W1 = [
  [1, -1, 0, 2],
  [0, 1, -2, 1],
  [1, 0, 1, -1],
];
const b1 = [0, 1, 0, -1];
const W2 = [
  [1, 0],
  [0, 1],
  [2, -1],
  [1, 1],
];
const b2 = [0, 1];
const X = [
  [1, 2, 1],
  [0, 1, 3],
];
const matmul = (A: number[][], B: number[][]) => A.map((r) => B[0]!.map((_, j) => r.reduce((acc, v, k) => acc + v * B[k]![j]!, 0)));
const relu = (v: number) => Math.max(0, v);
const xW = matmul([x], W1)[0]!; // [2, 1, -3, 3]
const z = xW.map((v, j) => v + b1[j]!); // [2, 2, -3, 2]
const h = z.map(relu); // [2, 2, 0, 2]
const hW = matmul([h], W2)[0]!; // [4, 4]
const y = hW.map((v, j) => v + b2[j]!); // [4, 5]
const H = matmul(X, W1).map((r) => r.map((v, j) => relu(v + b1[j]!))); // [[2,2,0,2],[3,2,1,0]]
const neg = (v: number) => String(v).replace('-', '−');

const C = 60; // cell size
const RX = 620; // right-hand stack of 1×4 vectors

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const one = s <= 4;
  const final = s === 7;
  return (
    <>
      <SceneTitle sub="every layer is activation(x · W + b)">The forward pass, shape by shape</SceneTitle>

      {/* ── layer 1 for one example ── */}
      <Place show={one}>
        <Matrix data={[x]} x={60} y={260} cell={C} label="x" rowHighlight={s === 2 ? { 0: 'info' } : {}} />
        <Label x={150} y={350} size="sm" mono tone="info">
          1×3
        </Label>
        <Label x={270} y={290} size="md" tone="muted" show={s >= 1}>
          ·
        </Label>
        <Matrix data={W1} x={300} y={200} cell={C} label="W1" colHighlight={s === 1 || s === 2 ? { 0: s === 2 ? 'accent' : 'warning' } : {}} format={(v) => neg(Number(v))} show={s >= 1} />
        <Label x={420} y={410} size="sm" mono tone="warning" show={s >= 1}>
          3×4
        </Label>
        <Label x={420} y={470} size="xs" tone="muted" wrap={320} show={s === 1} delay={0.6}>
          {'one row per input,\none column per neuron'}
        </Label>
        <Label x={580} y={230} size="md" tone="muted" show={s >= 2}>
          =
        </Label>
        <Matrix data={[xW]} x={RX} y={200} cell={C} label="x · W1" format={(v) => neg(Number(v))} highlight={s === 2 ? [{ r: 0, c: 0, tone: 'accent' }] : []} show={s >= 2} delay={1.2} />
        <Matrix data={[b1]} x={RX} y={320} cell={C} label="+ b1" format={(v) => neg(Number(v))} show={s >= 3} />
        <Matrix data={[z]} x={RX} y={440} cell={C} label="z" format={(v) => neg(Number(v))} highlight={s === 4 ? [{ r: 0, c: 2, tone: 'danger' }] : []} show={s >= 3} delay={0.6} />
        <Matrix data={[h]} x={RX} y={560} cell={C} label="h = ReLU(z)" highlight={s === 4 ? [{ r: 0, c: 2, tone: 'danger' }] : []} show={s >= 4} delay={0.6} />
        {[200, 320, 440, 560].map((yy, i) => (
          <Label key={yy} x={RX + 4 * C + 16} y={yy + C / 2} anchor="start" size="xs" mono tone="faint" show={s >= [2, 3, 3, 4][i]!}>
            1×4
          </Label>
        ))}
      </Place>
      {s === 2 && <Travel key="col0" path={[[330, 200], [330, 160], [RX + C / 2, 160], [RX + C / 2, 200]]} delay={0.3} duration={1.4} label="2" tone="accent" absorb />}
      <Label x={60} y={520} anchor="start" size="sm" mono tone="accent" show={s === 2} delay={1.2}>
        1·1 + 2·0 + 1·1 = 2
      </Label>
      <Label x={60} y={560} anchor="start" size="xs" tone="muted" wrap={480} show={s === 2} delay={1.4}>
        each cell = x dotted with one neuron’s column
      </Label>
      <Label x={60} y={520} anchor="start" size="sm" tone="danger" wrap={540} show={s === 4} delay={0.6}>
        ReLU: negatives become 0, positives pass
      </Label>

      {/* ── layer 2 ── */}
      <Place show={s === 5}>
        <Matrix data={[h]} x={60} y={290} cell={C} label="h" />
        <Label x={180} y={380} size="sm" mono tone="info">
          1×4
        </Label>
        <Label x={335} y={320} size="md" tone="muted">
          ·
        </Label>
        <Matrix data={W2} x={370} y={200} cell={C} label="W2" format={(v) => neg(Number(v))} />
        <Label x={430} y={470} size="sm" mono tone="warning">
          4×2
        </Label>
        <Label x={575} y={320} size="md" tone="muted">
          + b2 =
        </Label>
        <Matrix data={[y]} x={660} y={290} cell={C} label="y" highlight={[{ r: 0, c: 0, tone: 'success' }, { r: 0, c: 1, tone: 'success' }]} delay={1.2} />
        <Label x={720} y={380} size="sm" mono tone="success" delay={1.2}>
          1×2
        </Label>
        <Label x={500} y={560} size="sm" mono tone="muted" delay={0.6}>
          {`h·W2 = [${hW.join(', ')}],  + b2 [${b2.join(', ')}]  →  [${y.join(', ')}]`}
        </Label>
      </Place>

      {/* ── a batch ── */}
      <Place show={s === 6}>
        <Matrix data={X} x={60} y={260} cell={C} label="X" rowHighlight={{ 0: 'info', 1: 'info' }} />
        <Label x={150} y={410} size="sm" mono tone="info">
          B×3
        </Label>
        <Label x={270} y={320} size="md" tone="muted">
          ·
        </Label>
        <Matrix data={W1} x={300} y={230} cell={C} label="W1 (unchanged)" format={(v) => neg(Number(v))} />
        <Label x={420} y={440} size="sm" mono tone="warning">
          3×4
        </Label>
        <Label x={580} y={320} size="md" tone="muted">
          →
        </Label>
        <Matrix data={H} x={RX} y={260} cell={C} label="ReLU(X·W1 + b1)" delay={1} />
        <Label x={RX + 2 * C} y={410} size="sm" mono delay={1}>
          B×4
        </Label>
        <Label x={500} y={540} size="sm" tone="muted" wrap={880} delay={1.4}>
          one row per example; B never appears in a weight shape
        </Label>
      </Place>

      {/* shape chain along the bottom */}
      <Label x={500} y={690} size="sm" mono tone="muted" show={s >= 4 && s <= 5} delay={0.8}>
        (1×3)·(3×4) → 1×4 → (1×4)·(4×2) → 1×2
      </Label>
      <Label x={500} y={690} size="sm" mono tone="muted" show={s === 0}>
        one house, three features: a 1×3 row
      </Label>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={840} h={320} tone="ink" fill="surface" />
        <Label x={120} y={300} anchor="start" size="sm" weight={650}>
          The shape rule
        </Label>
        <Label x={120} y={360} anchor="start" size="sm" mono tone="warning">
          W: (previous layer) × (this layer)
        </Label>
        <Label x={120} y={415} anchor="start" size="sm" mono tone="muted">
          b: one bias per neuron
        </Label>
        <Label x={120} y={470} anchor="start" size="sm" mono tone="info">
          X: batch × inputs  →  batch × neurons
        </Label>
        <Label x={120} y={525} anchor="start" size="sm" mono tone="success">
          layer 1: 3×4 + 4 = 16 parameters
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Follow the shapes',
  steps: [
    { caption: 'A network with 3 inputs, a hidden layer of 4 neurons and 2 outputs. Write one example as a **row** x of three numbers: shape **1×3**.', duration: 8000 },
    { caption: 'Stack the 4 hidden neurons’ weights side by side into a matrix **W1** of shape **3×4**: one row per input, one **column per neuron**. Column 1 holds neuron 1’s three weights.', duration: 10000 },
    {
      caption: 'Multiply: (1×3)·(3×4). Each output cell is x dotted with one neuron’s column, which is exactly that neuron’s weighted sum. Column 1 gives 1·1 + 2·0 + 1·1 = **2**.',
      checkpoint: {
        prompt: 'x is 1×3 and W1 is 3×4. What shape is x · W1?',
        options: ['3×4', '1×4', '1×3'],
        answer: 1,
        explanation: 'Inner sizes (3 and 3) must match and disappear; the result keeps the outer sizes, 1×4: one weighted sum per neuron.',
      },
      duration: 11000,
    },
    { caption: 'Add the bias vector **b1**, one number per neuron, cell by cell. The shape stays 1×4: z = [2, 2, −3, 2].', duration: 8500 },
    { caption: 'Apply the activation to each cell on its own. Here it is **ReLU** (rectified linear unit): negatives become 0, positives pass unchanged. −3 becomes 0, so **h = [2, 2, 0, 2]**, still 1×4.', duration: 10000 },
    { caption: 'The next layer repeats the same formula. 4 values come in and 2 neurons go out, so **W2 is 4×2**. (1×4)·(4×2) plus b2 gives the output, **1×2**: [4, 5].', duration: 10500 },
    { caption: 'Now a **batch**: stack B examples as rows, X is **B×3**. The very same W1 works: (B×3)·(3×4) = **B×4**, one row of hidden values per example. That is why one set of weights serves 1 example or 1,000.', duration: 11000 },
    { caption: 'Interview answer: each layer computes activation(X·W + b). With examples as rows, W is (previous layer size) × (this layer size) and b has one bias per neuron, so a batch × inputs matrix becomes batch × neurons.', duration: 10500 },
  ],
  Scene,
});
