'use client';
import { Box, Callout, Dim, Label, LineChart, Meter, SceneTitle, Tree, defineChapter, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree ink · training error ink · test error info · memorising leaves danger
 *   pruned / chosen depth success
 * Error numbers are illustrative (typical shape of a tree on noisy data).
 */

// Full binary tree of a given depth; `keep` lists nodes that still split past `depth` (uneven, post-pruned tree).
function build(depth: number, leafTone?: TreeNode['tone'], keep: readonly string[] = [], extra = 0, id = 'r', d = 0): TreeNode {
  const deeper = keep.some((k) => id.startsWith(k));
  const limit = deeper ? depth + extra : depth;
  if (d >= limit) return { id, label: '', tone: leafTone };
  return { id, label: '', children: [build(depth, leafTone, keep, extra, `${id}0`, d + 1), build(depth, leafTone, keep, extra, `${id}1`, d + 1)] };
}

const ERR: Record<number, { train: number; test: number }> = {
  1: { train: 0.3, test: 0.32 },
  2: { train: 0.18, test: 0.21 },
  3: { train: 0.1, test: 0.15 },
  4: { train: 0.0, test: 0.27 },
};
const TRAIN_CURVE = [0.3, 0.18, 0.1, 0.06, 0.03, 0.01, 0, 0].map((v, i) => [i + 1, v] as const);
const TEST_CURVE = [0.32, 0.21, 0.15, 0.16, 0.19, 0.23, 0.26, 0.27].map((v, i) => [i + 1, v] as const);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const depth = c.pick<number>({ 0: 1, 1: 2, 2: 3, 3: 4, 6: 3 });
  const full = depth === 4;
  const root =
    s === 7 ? build(2, 'success', ['r0', 'r10'], 1) : build(depth, full ? 'danger' : s >= 6 ? 'success' : undefined);
  const err = ERR[depth]!;
  const chart = c.during(5, 5);

  return (
    <>
      <SceneTitle sub="a tree that keeps growing memorises its data">Tree depth and pruning</SceneTitle>

      <Dim when={final} to={0.12}>
        <Tree root={root} x={330} y={200} levelGap={85} nodeR={15} nodeGap={s === 7 ? 30 : c.pick<number>({ 0: 120, 1: 60, 2: 30, 3: 10, 6: 30 })} />
        <Label x={330} y={600} size="sm" tone={full ? 'danger' : s >= 6 ? 'success' : 'muted'} wrap={600}>
          {s === 7 ? 'post-pruned: depth kept only where it helps' : full ? '…and on, until each leaf holds one training row' : `max depth ${depth}`}
        </Label>
        <Callout target={[30, 555]} at={[200, 690]} text="this leaf = one row, noise and all" tone="danger" width={320} show={c.during(4, 4)} />

        {/* error meters */}
        <Meter x={700} y={260} w={260} value={err.train / 0.35} tone="ink" label="train error" valueLabel={err.train.toFixed(2)} show={!chart && s <= 6} duration={1} />
        <Meter x={700} y={350} w={260} value={err.test / 0.35} tone={full ? 'danger' : 'info'} label="test error" valueLabel={err.test.toFixed(2)} show={!chart && s <= 6} duration={1} delay={0.3} />
        <Label x={830} y={430} size="sm" tone="success" show={c.during(2, 2) || c.during(6, 6)} delay={0.6}>
          lowest test error
        </Label>
        <Label x={830} y={430} size="sm" tone="danger" wrap={260} show={c.during(3, 4)} delay={0.6}>
          perfect on training, worse on new data
        </Label>

        <LineChart
          x={690}
          y={210}
          w={220}
          h={250}
          xDomain={[1, 8]}
          yDomain={[0, 0.35]}
          xLabel="depth →"
          yLabel="error"
          series={[
            { id: 'train', points: TRAIN_CURVE, tone: 'ink', label: 'train' },
            { id: 'test', points: TEST_CURVE, tone: 'info', label: 'test' },
          ]}
          show={chart}
        />
        <Label x={690 + (2 / 7) * 220} y={520} size="xs" tone="success" show={chart} delay={0.8}>
          ↑ best depth
        </Label>

        <Box x={830} y={540} w={270} h={170} fill="soft" tone="success" show={c.during(6, 7)} />
        <Label x={830} y={540} size="xs" wrap={240} lineHeight={1.45} show={c.during(6, 6)}>
          {'pre-pruning:\nmax depth\nmin rows per leaf\nmin gain per split'}
        </Label>
        <Label x={830} y={540} size="xs" wrap={240} lineHeight={1.45} show={c.during(7, 7)}>
          {'post-pruning:\ngrow fully, then cut\nbranches that do not\nlower validation error'}
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Deeper trees: train error ↓ always, test error ↓ then ↑
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Limit depth or prune, and pick the setting on validation data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow, overfit, prune',
  steps: [
    { caption: 'A tree with one question: two leaves, each holding many training rows. It is too simple, so both training and test error are high.', duration: 7500 },
    { caption: 'Allow two levels of questions. Four leaves, smaller groups, and both errors drop.', duration: 6500 },
    { caption: 'Depth three: eight leaves. Test error, measured on houses the tree never saw, reaches its **lowest** point.', duration: 7500 },
    {
      caption: 'Let it keep going until every leaf holds a **single training row**. Training error hits zero. Test error climbs back up to 0.27.',
      checkpoint: {
        prompt: 'The tree keeps splitting until every leaf holds one training row. What happens to test error?',
        options: ['It drops to zero too', 'It keeps falling slowly', 'It rises'],
        answer: 2,
        explanation: 'Training error must reach zero, but the deepest questions describe noise in this sample, so predictions on new rows get worse.',
      },
      duration: 9500,
    },
    { caption: 'Why: deep splits are decided by very few rows. A leaf with one row repeats that row\'s answer, including its **noise**, such as a mislabelled or unusual house. New data has different noise.', duration: 10000 },
    { caption: 'Plot both errors against depth. Training error only falls. Test error falls, then **rises**. The best depth sits at the bottom of the test curve.', duration: 8500 },
    { caption: '**Pre-pruning** stops growth early: a maximum depth, a minimum number of rows per leaf, or a minimum gain per split. Here, max depth 3 cuts the tree back.', duration: 9000 },
    { caption: '**Post-pruning** grows the full tree, then removes branches that do not lower validation error. Depth survives only where it helps, so the tree is uneven.', duration: 9000 },
    { caption: 'Interview answer: trees overfit because they can split until each leaf holds one row and memorise noise. Control depth with max depth, minimum leaf size or pruning, chosen on validation data.', duration: 9500 },
  ],
  Scene,
});
