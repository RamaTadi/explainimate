'use client';
import { BarChart, Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the true label (spam) ink · probability given to the true class accent
 *   log loss curve and its value danger · squared error (for comparison) muted
 *   accuracy info
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const ll = (p: number) => -Math.log(p);
const P_MIN = 0.01;
const CURVE = Array.from({ length: 100 }, (_, i) => {
  const p = P_MIN + (i * (1 - P_MIN)) / 99;
  return [p, ll(p)] as const;
});
const MSE_CURVE = CURVE.map(([p]) => [p, (1 - p) ** 2] as const);

const PX = 90;
const PY = 200;
const PW = 420;
const PH = 400;
const sx = (p: number) => PX + p * PW;
const sy = (l: number) => PY + PH - (Math.min(l, 5) / 5) * PH;

const RX = 580;
const RW = 380;

/** p(true class) per step. */
const P: Record<number, number[]> = { 0: [0.95], 2: [0.95, 0.5], 3: [0.5, 0.05], 4: [0.05, 0.01], 5: [0.01], 7: [0.01] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 8;
  const single = s <= 5 || s === 7;
  return (
    <>
      <SceneTitle sub="the cost of the probability you gave the right answer">Log loss</SceneTitle>

      <Swimlane x={40} y={130} w={500} h={560} title="loss = −log(p of the true class)" tone="danger" active={s >= 1 && s <= 4} show={!card && s !== 6} />
      <Place show={!card && s !== 6}>
        <LineChart
          series={[{ id: 'll', points: CURVE, tone: 'danger' }, ...(s === 7 ? [{ id: 'mse', points: MSE_CURVE, tone: 'muted' as const, dashed: true }] : [])]}
          x={PX}
          y={PY}
          w={PW}
          h={PH}
          xDomain={[0, 1]}
          yDomain={[0, 5]}
          xLabel="p given to the true class →"
          yLabel="loss"
          draw={false}
        />
      </Place>

      <Sweep values={c.pick(P)} duration={s === 4 ? 2.5 : 3} delay={0.6}>
        {(p) => (
          <>
            <Box x={sx(p)} y={sy(ll(p))} w={26} h={26} radius={13} tone="accent" fill="solid" glow={s === 3 || s === 4} glowTone="danger" show={single && !card} />
            <Box x={sx(p)} y={sy((1 - p) ** 2)} w={20} h={20} radius={10} tone="muted" fill="solid" show={s === 7} />
            <Place show={single && !card}>
              <Swimlane x={RX} y={130} w={RW} h={560} title="one email, truly spam" sub="the model says…" tone="accent" active={s <= 4} />
              <Meter x={RX + 30} y={300} w={RW - 60} h={22} value={p} tone="accent" label="p(spam)" valueLabel={p.toFixed(2)} duration={0.2} />
              <Label x={RX + RW / 2} y={420} size="xs" tone="faint">
                log loss
              </Label>
              <Label x={RX + RW / 2} y={470} size="xl" mono tone="danger" weight={650}>
                {ll(p).toFixed(2)}
              </Label>
              <Label x={RX + RW / 2} y={560} size="sm" mono tone="muted" show={s === 7}>
                {`squared error ${((1 - p) ** 2).toFixed(2)}`}
              </Label>
            </Place>
          </>
        )}
      </Sweep>

      <Label x={RX + RW / 2} y={620} size="sm" tone="success" wrap={RW - 40} show={s === 1}>
        confident and right: almost free
      </Label>
      <Label x={RX + RW / 2} y={620} size="sm" tone="warning" wrap={RW - 40} show={s === 2} delay={3.4}>
        a coin flip: 0.69
      </Label>
      <Label x={RX + RW / 2} y={620} size="sm" tone="danger" wrap={RW - 40} show={s === 3} delay={3.4}>
        confident and wrong: expensive
      </Label>
      <Label x={RX + RW / 2} y={620} size="sm" tone="danger" wrap={RW - 40} show={s === 4} delay={2.8}>
        heads to infinity as p → 0
      </Label>
      <Label x={RX + RW / 2} y={620} size="sm" tone="ink" wrap={RW - 40} show={s === 5}>
        if the truth is "not spam", use 1 − p(spam)
      </Label>
      <Label x={RX + RW / 2} y={630} size="sm" tone="danger" wrap={RW - 40} show={s === 7}>
        squared error caps at 1; log loss keeps climbing
      </Label>

      {/* accuracy vs log loss: two models, same accuracy */}
      <Place show={s === 6}>
        <Swimlane x={40} y={130} w={440} h={560} title="model A: p(spam) = 0.55" sub="right, barely" tone="info" />
        <Swimlane x={520} y={130} w={440} h={560} title="model B: p(spam) = 0.95" sub="right, confidently" tone="accent" active />
        <BarChart x={100} y={300} w={320} h={260} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'accuracy', value: 1, tone: 'info' }, { label: 'log loss', value: 0.6, tone: 'danger' }]} delay={0.4} />
        <BarChart x={580} y={300} w={320} h={260} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'accuracy', value: 1, tone: 'info' }, { label: 'log loss', value: 0.05, tone: 'danger' }]} delay={0.8} />
      </Place>
      <Label x={500} y={720} size="sm" tone="info" wrap={940} show={s === 6} delay={1.4}>
        accuracy cannot tell them apart; log loss can, and it changes smoothly
      </Label>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={260} tone="ink" fill="surface" />
        <Label x={130} y={340} anchor="start" size="sm" weight={650}>
          Log loss = average of −log(p of the true class)
        </Label>
        <Label x={130} y={390} anchor="start" size="sm" tone="success">
          confident and right: near 0
        </Label>
        <Label x={130} y={435} anchor="start" size="sm" tone="danger">
          confident and wrong: very large
        </Label>
        <Label x={130} y={480} anchor="start" size="sm" tone="info">
          smooth, so gradient descent can follow it
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The cost of confidence',
  steps: [
    { caption: 'A classifier such as logistic regression outputs a probability. **Log loss** (also called cross-entropy) scores it: take the probability the model gave to the **true** class and compute −log of it. Here the email really is spam.', duration: 10500 },
    { caption: 'The model says p(spam) = **0.95**: confident and right. The loss is −log(0.95) = **0.05**, almost nothing.', duration: 7500 },
    { caption: 'Now the model is unsure: p = 0.5. The loss rises to **0.69**. Hedging costs something, but not much.', duration: 8500 },
    {
      caption: 'Now it gives the true class only **0.05**: confident and wrong. The loss shoots up the curve to **3.00**, about sixty times the cost of being confidently right.',
      checkpoint: {
        prompt: 'The email is spam, but the model says p(spam) = 0.05. Roughly what is the log loss?',
        options: ['About 3.0', 'About 0.95', 'About 0.05'],
        answer: 0,
        explanation: '−log(0.05) ≈ 3.0. The log curve rises steeply as the probability given to the true class approaches 0.',
      },
      duration: 10500,
    },
    { caption: 'At p = 0.01 the loss is **4.61**, and as p approaches 0 it grows without limit. Log loss punishes **certainty that turns out wrong** far more than honest doubt.', duration: 9000 },
    { caption: 'If the truth were "not spam", the probability for the true class is 1 − p(spam). Over a dataset, log loss is the **average** of these per-example costs.', duration: 9000 },
    { caption: 'Why not train on **accuracy**? Model A says 0.55 and model B says 0.95: both right, both 100% accurate. Accuracy only flips when a prediction crosses the threshold, so it gives no signal for gradient descent. Log loss separates them: **0.60** vs **0.05**.', duration: 13000 },
    { caption: 'Why not **squared error**? For a confident wrong answer, (1 − 0.01)² is only 0.98, capped at 1, while log loss is 4.61. Combined with the sigmoid, squared error gives weak gradients and a bumpy loss; log loss gives logistic regression a convex, bowl-shaped one.', duration: 13000 },
    { caption: 'Interview answer: log loss is the average of −log of the probability given to the true class. It is near zero for confident correct predictions and very large for confident wrong ones. It is smooth, so it trains well, unlike accuracy, and suits probabilities better than squared error.', duration: 11500 },
  ],
  Scene,
});
