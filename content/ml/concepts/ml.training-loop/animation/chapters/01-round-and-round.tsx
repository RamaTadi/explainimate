'use client';
import { Arrow, Box, Brace, Counter, Label, LineChart, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training examples and the batch in flight warning · the four stages ink, the active one accent
 *   counters (iteration, epoch) info · training loss success · a full epoch done success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * 12 examples, batch size 4 → 3 iterations per epoch. Loss values are illustrative.
 */

const N = 12;
const BX = (slot: number) => 140 + slot * 66;
const DATA_Y = 225;
// order of the examples in each epoch (reshuffled every epoch)
const ORDER: number[][] = [
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [7, 2, 11, 4, 9, 1, 12, 5, 3, 10, 6, 8],
  [5, 12, 1, 8, 3, 10, 6, 2, 11, 7, 4, 9],
];
const STAGES = ['forward', 'loss', 'backward', 'update'];
const SX = [170, 400, 630, 860];
const SY = 400;
const LOSS = [2.3, 1.9, 1.62, 1.41, 1.25, 1.12, 1.02, 0.95, 0.9]; // illustrative

// per step: iterations done, epoch shown, iterations animated this step
const ITERS: Record<number, number> = { 0: 0, 1: 1, 2: 3, 3: 6, 5: 9 };
const EPOCH: Record<number, number> = { 0: 0, 1: 1, 3: 2, 5: 3 };
const RUN: Record<number, number[]> = { 0: [], 1: [1], 2: [2, 3], 3: [4, 5, 6], 4: [], 5: [7, 8, 9], 6: [] };
const PER: Record<number, number> = { 1: 4.2, 2: 2.6, 3: 1.8, 5: 1.8 }; // seconds per iteration

/** The route a batch takes in iteration `it` (1-based). */
function route(it: number): Point[] {
  const b = (it - 1) % 3;
  const cx = (BX(b * 4) + BX(b * 4 + 3)) / 2;
  return [[cx, DATA_Y + 30], [SX[0]!, SY - 50], [SX[0]!, SY], [SX[1]!, SY], [SX[2]!, SY], [SX[3]!, SY]];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const iters = c.pick(ITERS);
  const epoch = c.pick(EPOCH);
  const order = ORDER[Math.max(0, epoch - 1)]!;
  const run = RUN[s] ?? [];
  const per = PER[s] ?? 2;
  const card = s === 4;
  const pts = LOSS.slice(0, Math.max(1, iters)).map((v, i) => [i + 1, v] as const);
  return (
    <>
      <SceneTitle sub="batch → forward → loss → backward → update, again and again">The training loop</SceneTitle>

      <Place opacity={card ? 0.25 : 1}>
        <Swimlane x={40} y={130} w={920} h={185} title={s === 3 ? 'epoch 2: reshuffled, so the batches differ' : 'training data: 12 examples'} tone="warning" active={s === 0 || s === 3} />
        <Label x={940} y={164} anchor="end" size="sm" tone="muted">
          batch size 4
        </Label>
        {Array.from({ length: N }, (_, k) => {
          const id = k + 1;
          const slot = order.indexOf(id);
          return <Box key={id} x={BX(slot)} y={DATA_Y} w={54} h={46} label={String(id)} mono labelSize="sm" tone="warning" fill="soft" />;
        })}
        {[0, 1, 2].map((b) => (
          <Brace key={b} x1={BX(b * 4) - 27} x2={BX(b * 4 + 3) + 27} y={257} label={`batch ${b + 1}`} tone="warning" show={s >= 1} />
        ))}

        {/* the four stages of one iteration */}
        {STAGES.map((st, i) => (
          <Box key={st} x={SX[i]!} y={SY} w={170} h={70} label={st} labelSize="sm" tone={run.length ? 'accent' : 'ink'} fill="surface" />
        ))}
        {[0, 1, 2].map((i) => (
          <Arrow key={i} from={[SX[i]! + 85, SY]} to={[SX[i + 1]! - 85, SY]} tone="muted" draw={false} />
        ))}
        <Arrow from={[SX[3]!, SY + 35]} to={[SX[0]!, SY + 35]} bend={-0.12} tone="info" dashed label="next iteration" draw={false} />
        {run.map((it, j) => (
          <Travel key={`it${it}`} path={route(it)} delay={0.4 + j * per} duration={per - 0.3} label={`batch ${((it - 1) % 3) + 1}`} size="xs" absorb />
        ))}

        {/* counters */}
        <Counter x={760} y={560} value={iters} size="xl" tone="info" label="ITERATIONS" show={s >= 1} />
        <Counter x={900} y={560} value={epoch} size="xl" tone="info" label="EPOCH" show={s >= 1} />
        <Label x={830} y={650} size="sm" tone="success" show={s === 2} delay={0.4 + 2 * per}>
          epoch 1 done: 3 iterations
        </Label>
        <Label x={830} y={650} size="sm" tone="success" show={s === 5} delay={0.4 + 3 * per} wrap={300}>
          check validation loss after each epoch
        </Label>

        {/* training loss, one point per iteration */}
        <Place show={s >= 1}>
          <LineChart series={[{ id: 'loss', points: pts, tone: 'success' }]} x={90} y={500} w={500} h={150} xDomain={[1, 9]} yDomain={[0, 2.5]} xLabel="iteration" yLabel="training loss (illustrative)" draw={false} />
        </Place>
      </Place>

      {/* checkpoint reveal */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={700} h={210} tone="info" fill="surface" glow glowTone="info" />
        <Label x={500} y={360} size="sm" tone="ink" weight={650}>
          1,000 examples · batch size 100 · 5 epochs
        </Label>
        <Label x={500} y={415} size="md" mono tone="info">
          1,000 ÷ 100 = 10 per epoch
        </Label>
        <Label x={500} y={470} size="md" mono tone="info" weight={700}>
          10 × 5 = 50 iterations
        </Label>
      </Place>

      <Label x={500} y={725} size="sm" tone="ink" wrap={940} show={s === 6}>
        iteration = one batch, one update · epoch = one full pass
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Round and round the loop',
  steps: [
    { caption: 'Twelve training examples. The model never learns from all of them at once: it takes a **batch**, a small group, here 4 examples.', duration: 7500 },
    { caption: 'One **iteration**: batch 1 goes through the **forward** pass to get predictions, the **loss** measures how wrong they are, the **backward** pass (backpropagation) finds every gradient, and the **update** nudges the weights. Iteration count: 1.', duration: 12000 },
    { caption: 'Batches 2 and 3 go round the same loop. Now every example has been used once: that is one **epoch**. With 12 examples and batch size 4, an epoch is 12 ÷ 4 = **3 iterations**.', duration: 11000 },
    { caption: 'Epoch 2 starts by **reshuffling** the data, so the batches differ and the updates do not repeat the same order. Three more iterations; the training loss keeps falling.', duration: 10000 },
    {
      caption: 'The rule: iterations per epoch = examples ÷ batch size. So 1,000 examples with batch size 100 give 10 iterations per epoch, and 5 epochs give **50** weight updates.',
      checkpoint: {
        prompt: 'You have 1,000 examples, a batch size of 100 and train for 5 epochs. How many iterations (weight updates) is that?',
        options: ['5', '50', '500', '5,000'],
        answer: 1,
        explanation: 'Each epoch is 1,000 ÷ 100 = 10 iterations, and 5 epochs are 10 × 5 = 50. One iteration is one batch and one update.',
      },
      duration: 10000,
    },
    { caption: 'Epoch 3. After each epoch, measure the loss on a **validation set** the model never trains on. When it stops improving, the model is starting to overfit: stop and keep the best weights.', duration: 11000 },
    { caption: 'Interview answer: an iteration is one weight update from one batch, forward, loss, backward, update. An epoch is one full pass over the training data, examples ÷ batch size iterations. Shuffle each epoch; let validation loss decide when to stop.', duration: 10500 },
  ],
  Scene,
});
