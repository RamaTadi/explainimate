'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   houses (data) ink · the model's prediction accent · residuals (leftover error) danger
 *   the newest tree info · the settled fit success
 */

// 8 houses: size and price (illustrative units). Real gradient boosting with
// one-split trees on squared error, learning rate 0.5.
const X = [1, 2, 3, 4, 5, 6, 7, 8];
const Y = [1.0, 1.5, 1.2, 3.0, 3.4, 3.2, 5.0, 5.6];
const LR = 0.5;
interface Tree { t: number; left: number; right: number }
const F: number[][] = [X.map(() => Y.reduce((a, b) => a + b, 0) / Y.length)];
const TREES: Tree[] = [];
for (let r = 0; r < 10; r++) {
  const prev = F[r]!;
  const res = Y.map((y, i) => y - prev[i]!);
  let best: (Tree & { sse: number }) | null = null;
  for (let t = 1.5; t < 8; t++) {
    const L = res.filter((_, i) => X[i]! < t);
    const G = res.filter((_, i) => X[i]! > t);
    const ml = L.reduce((a, b) => a + b, 0) / L.length;
    const mg = G.reduce((a, b) => a + b, 0) / G.length;
    const sse = L.reduce((a, b) => a + (b - ml) ** 2, 0) + G.reduce((a, b) => a + (b - mg) ** 2, 0);
    if (!best || sse < best.sse) best = { t, left: ml, right: mg, sse };
  }
  TREES.push(best!);
  F.push(prev.map((f, i) => f + LR * (X[i]! < best!.t ? best!.left : best!.right)));
}
const mse = (f: readonly number[]) => f.reduce((a, v, i) => a + (Y[i]! - v) ** 2, 0) / Y.length;
const COLS = X.map((_, i) => F.map((f) => f[i]!));

const px = (x: number) => 90 + x * 62;
const py = (v: number) => 640 - v * 70;
const RX = 660;

const ROUND: Record<number, number[]> = { 0: [0], 3: [0, 1], 4: [1], 5: [1, 2], 6: [2, 10], 7: [10] };
const TREE_ON: Record<number, number> = { 0: -1, 2: 0, 4: -1, 5: 1, 6: -1 };
const fmt = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 7;
  const tk = c.pick(TREE_ON);
  const tree = tk >= 0 ? TREES[tk] : undefined;
  return (
    <>
      <SceneTitle sub="each new tree learns the error that is left">Gradient boosting</SceneTitle>

      <Place opacity={card ? 0.2 : 1}>
        <Arrow from={[px(0.3), py(0)]} to={[px(8.7), py(0)]} tone="faint" head="none" draw={false} />
        <Arrow from={[px(0.3), py(0)]} to={[px(0.3), py(6.2)]} tone="faint" head="none" draw={false} />
        <Label x={px(8.7)} y={py(0) + 30} anchor="end" size="xs" tone="faint">house size →</Label>
        <Label x={px(0.3)} y={py(6.2) - 20} anchor="start" size="xs" tone="faint">price</Label>
      </Place>

      <Sweep values={c.pick(ROUND)} duration={s === 6 ? 4 : 1.6} delay={s === 3 || s === 5 ? 1 : 0.4} ease={s === 6 ? 'linear' : 'inOut'}>
        {(v) => {
          const f = COLS.map((col) => alongValue(col, v));
          const o = card ? 0.2 : 1;
          return (
            <>
              {/* residual bars */}
              {X.map((x, i) => (
                <Arrow key={`r${x}`} from={[px(x), py(f[i]!)]} to={[px(x), py(Y[i]!)]} tone="danger" head="none" width="bold" draw={false} show={s >= 1 && s <= 6 && Math.abs(Y[i]! - f[i]!) > 0.03} />
              ))}
              {/* the prediction: one flat step per house */}
              {X.map((x, i) => (
                <Arrow key={`p${x}`} from={[px(x - 0.5), py(f[i]!)]} to={[px(x + 0.5), py(f[i]!)]} tone={s >= 7 ? 'success' : 'accent'} head="none" width="bold" draw={false} />
              ))}
              {X.slice(1).map((x, i) => (
                <Arrow key={`j${x}`} from={[px(x - 0.5), py(f[i]!)]} to={[px(x - 0.5), py(f[i + 1]!)]} tone={s >= 7 ? 'success' : 'accent'} head="none" width="hair" draw={false} />
              ))}
              <Place opacity={o}>
                <Label x={RX} y={200} anchor="start" size="sm" mono tone="accent">{`trees added: ${Math.floor(v + 0.001)}`}</Label>
                <Label x={RX} y={245} anchor="start" size="sm" mono>{`MSE ${mse(f).toFixed(2)}`}</Label>
              </Place>
            </>
          );
        }}
      </Sweep>

      {X.map((x, i) => (
        <Box key={x} x={px(x)} y={py(Y[i]!)} w={22} h={22} radius={11} tone="ink" fill="solid" opacity={card ? 0.2 : 1} />
      ))}

      {/* the current tree, trained on residuals */}
      {tree && (
        <>
          <Box key={`root${tk}`} x={RX + 150} y={350} w={220} h={56} label={`size < ${tree.t}?`} labelSize="sm" mono tone="info" fill="soft" tag={`tree ${tk + 1} (fits residuals)`} />
          <Arrow key={`al${tk}`} from={[RX + 110, 378]} to={[RX + 60, 440]} tone="info" label="yes" labelSize="xs" />
          <Arrow key={`ar${tk}`} from={[RX + 190, 378]} to={[RX + 240, 440]} tone="info" label="no" labelSize="xs" labelOffset={-22} />
          <Box key={`ll${tk}`} x={RX + 60} y={475} w={120} h={56} label={fmt(tree.left)} labelSize="sm" mono tone="info" fill="surface" delay={0.4} />
          <Box key={`lr${tk}`} x={RX + 240} y={475} w={120} h={56} label={fmt(tree.right)} labelSize="sm" mono tone="info" fill="surface" delay={0.4} />
          <Label x={RX + 150} y={550} size="xs" tone="muted" show={s === 3 || s === 5} delay={0.3}>{`prediction += ${LR} × tree ${tk + 1}`}</Label>
        </>
      )}

      <Label x={RX} y={350} anchor="start" size="sm" tone="muted" wrap={320} show={s === 0} delay={0.5}>Start simple: predict the average price for every house.</Label>
      <Label x={RX} y={350} anchor="start" size="sm" tone="danger" wrap={320} show={s === 1} delay={0.3}>residual = actual − predicted</Label>
      <Label x={RX} y={350} anchor="start" size="sm" tone="info" wrap={320} show={s === 4}>The next tree needs a target. Which one?</Label>
      <Label x={RX} y={350} anchor="start" size="sm" tone="success" wrap={320} show={s === 6} delay={4.4}>Ten small trees, each fixing what was left.</Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={440} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={320} anchor="start" size="sm" weight={650}>Why &quot;gradient&quot;?</Label>
        <Label x={130} y={380} anchor="start" size="sm" mono tone="danger">residual = −gradient of the squared error</Label>
        <Label x={130} y={430} anchor="start" size="sm" tone="muted" wrap={740}>so each tree is one gradient-descent step on the predictions</Label>
        <Label x={130} y={500} anchor="start" size="sm" mono tone="accent">learning rate = step size</Label>
        <Label x={130} y={550} anchor="start" size="sm" tone="muted" wrap={740}>other losses: each tree fits their negative gradient</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Fit the leftovers',
  steps: [
    { caption: 'Eight houses: size and price, illustrative numbers. **Gradient boosting** starts with the simplest possible model: predict the average price, 2.99, for every house. Its mean squared error (MSE) is 2.56.', duration: 9500 },
    { caption: 'The vertical gaps are the **residuals**: actual price minus prediction. Small houses sit below the line, big ones above. This leftover error is what the next tree will learn.', duration: 9000 },
    { caption: 'Tree 1 is a small tree trained on the **residuals**, not on the prices. Its one question, "size < 3.5?", gives −1.75 for small houses and +1.05 for the rest.', duration: 9000 },
    { caption: 'Add the tree to the model, scaled by a **learning rate** of 0.5. The prediction moves halfway towards the tree\'s correction and the residuals shrink. MSE falls to 1.17.', duration: 9500 },
    {
      caption: 'Time for tree 2.',
      duration: 4500,
    },
    { caption: 'Tree 2 fits the **new** residuals. The biggest leftover error is now in the largest houses, so it splits at "size < 6.5?". Add half of it: MSE 0.37.', checkpoint: { prompt: 'What does tree 2 learn to predict?', options: ['The original prices', 'The residuals of the current model', 'The same residuals tree 1 saw'], answer: 1, explanation: 'Each tree fits what is still wrong now: the gaps between the prices and the current prediction, after tree 1 was added.', }, duration: 9000 },
    { caption: 'Keep going. Each tree is small and fixes only part of what is left, but together ten of them bring the MSE down to about 0.01.', duration: 8500 },
    { caption: 'Why **gradient**: for squared error, the residual is exactly the negative gradient of the loss with respect to the prediction. So each tree is a gradient-descent step on the predictions, and the learning rate is the step size.', duration: 11000 },
    { caption: 'Interview answer: gradient boosting adds small trees one at a time. Each fits the residuals, the negative gradient of the loss, and is added scaled by a learning rate. Too many trees overfit, so stop early on validation data.', duration: 10000 },
  ],
  Scene,
});
