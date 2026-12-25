'use client';
import { Arrow, Box, Counter, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const XS = [1, 2, 3, 4, 5];
const YS = [2, 4, 5, 4, 6];
const LINES = [
  { slope: 0.2, intercept: 2.0, loss: 3.76 },
  { slope: 0.5, intercept: 2.0, loss: 1.15 },
  { slope: 0.8, intercept: 1.8, loss: 0.48 },
];
// Chart: x 0..6 → 100..580, y 0..7 → 610..190
const sx = (v: number) => 100 + v * 80;
const sy = (v: number) => 610 - v * 60;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const li = s <= 2 ? 0 : s === 3 ? 1 : 2;
  const L = LINES[li]!;
  const f = (x: number) => L.slope * x + L.intercept;
  const bars = s >= 1 && s <= 4;
  const chart = s <= 4 || s === 6;
  return (
    <>
      <SceneTitle sub="all the mistakes, summed up as one number">Loss function</SceneTitle>

      <LineChart x={100} y={190} w={480} h={420} xDomain={[0, 6]} yDomain={[0, 7]} xLabel="x" yLabel="y" draw={false} series={[{ id: 'model', points: [[0.3, f(0.3)], [5.7, f(5.7)]], tone: 'accent' }]} show={chart} />
      <Label x={130} y={200} anchor="start" size="sm" mono tone="accent" show={chart}>
        {`y = ${L.slope}x + ${L.intercept}`}
      </Label>

      {/* error bars */}
      {XS.map((x, i) => (
        <Arrow key={x} from={[sx(x), sy(YS[i]!)]} to={[sx(x), sy(f(x))]} head="none" tone="danger" width="bold" draw={false} show={bars && Math.abs(YS[i]! - f(x)) > 0.05} />
      ))}
      {XS.map((x, i) => (
        <Box key={x} x={sx(x)} y={sy(YS[i]!)} w={18} h={18} radius={9} fill="solid" tone="ink" show={chart} />
      ))}

      {/* the computation */}
      <Label x={640} y={230} anchor="start" size="sm" tone="danger" show={s === 1}>
        error = truth − prediction
      </Label>
      <Label x={640} y={275} anchor="start" size="sm" mono tone="danger" show={s === 1 || s === 2}>
        -0.2 1.6 2.4 1.2 3.0
      </Label>
      <Label x={640} y={325} anchor="start" size="sm" tone="muted" show={s === 2}>
        square each, then average:
      </Label>
      <Label x={640} y={365} anchor="start" size="sm" mono tone="muted" show={s === 2}>
        0.04 2.56 5.76 1.44 9.0
      </Label>

      <Counter x={760} y={470} value={L.loss} format={(v) => v.toFixed(2)} tone={li === 2 ? 'success' : 'accent'} label="LOSS (MEAN SQUARED ERROR)" show={(s >= 2 && s <= 4) || s === 6} />
      <Label x={760} y={590} size="sm" tone="success" weight={650} show={s === 4}>
        lowest possible for a line
      </Label>

      {/* loss vs metric */}
      <Box x={290} y={330} w={400} h={190} label="loss" sub="what training minimizes" tone="accent" fill="soft" show={s === 5} />
      <Box x={710} y={330} w={400} h={190} label="metric" sub="what people judge it by" tone="info" fill="soft" show={s === 5} />
      <Label x={290} y={490} size="sm" tone="muted" wrap={380} show={s === 5}>
        smooth: every small nudge shows better or worse
      </Label>
      <Label x={710} y={490} size="sm" tone="muted" wrap={380} show={s === 5}>
        accuracy, dollars off: chosen from the goal
      </Label>

      <Label x={500} y={695} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        errors → one number → turn the knobs to make it small
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Errors into one number',
  steps: [
    { caption: 'Five data points and a straight-line model with two knobs: slope and intercept. This line is clearly poor. But "poor" needs a number, so a computer can tell better from worse.', duration: 9000 },
    { caption: 'For each point, the **error** is the vertical gap: the true value minus the line\'s prediction. Five points, five errors.', duration: 7500 },
    { caption: 'A **loss function** combines them into one number. **Mean squared error** squares each error, so none cancel and big misses count much more, then averages: **3.76**.', duration: 10000 },
    { caption: 'Turn the knobs: a steeper line. The red gaps shrink and the loss drops to **1.15**. Lower loss means a better fit. **Training** is exactly this: adjusting parameters to make the loss small.', duration: 10500 },
    {
      caption: 'The best straight line, slope 0.8 and intercept 1.8, brings the loss down to **0.48**. No other line through these points scores lower.',
      checkpoint: {
        prompt: 'The loss is now 1.15. If training keeps adjusting the knobs well, what happens to the loss?',
        options: ['It goes down', 'It goes up', 'It stays the same'],
        answer: 0,
        explanation: 'Training nudges the parameters in whichever direction lowers the loss, until it cannot go lower.',
      },
      duration: 9000,
    },
    { caption: 'A **loss** is what training minimizes; it must change smoothly as the knobs turn. A **metric** is what people judge the model by, such as accuracy or dollars off. They can differ: classifiers train on a smooth loss but are reported in accuracy.', duration: 12000 },
    { caption: 'The interview line: a loss function turns the model\'s errors into one number that training minimizes. MSE averages squared errors, so big misses dominate. A metric is what we report, and it need not be the loss.', duration: 10500 },
  ],
  Scene,
});
