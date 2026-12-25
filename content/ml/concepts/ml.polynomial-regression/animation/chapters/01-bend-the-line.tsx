'use client';
import { BarChart, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, Table, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training points ink · fresh test points info · the model's curve accent
 *   the new feature x² success · training error muted · test error warning / danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Illustrative data: a U-shaped pattern plus a little noise.
const XS = [0.5, 1.2, 2.0, 2.8, 3.5, 4.3, 5.0, 5.7];
const YS = [4.12, 2.2, 2.0, 1.34, 2.43, 2.86, 4.85, 6.18];
const XT = [0.8, 1.6, 2.4, 3.2, 3.9, 4.7, 5.4];
const YT = [3.04, 2.37, 1.34, 1.95, 2.76, 3.48, 5.74];
// Least-squares fits on the eight training points (numpy polyfit).
const lin = (x: number) => 0.4875 * x + 1.7241;
const quad = (x: number) => 0.4971 * x * x - 2.5912 * x + 5.022;
const GRID = Array.from({ length: 53 }, (_, i) => 0.5 + i * 0.1);
// degree 7 passes through all eight points
const DEG7 = [4.12, 2.62, 1.83, 1.53, 1.53, 1.7, 1.95, 2.2, 2.41, 2.55, 2.61, 2.6, 2.51, 2.37, 2.2, 2.0, 1.8, 1.62, 1.46, 1.34, 1.27, 1.25, 1.27, 1.34, 1.45, 1.59, 1.76, 1.93, 2.11, 2.28, 2.43, 2.56, 2.66, 2.73, 2.77, 2.8, 2.81, 2.83, 2.86, 2.93, 3.04, 3.23, 3.49, 3.86, 4.31, 4.85, 5.45, 6.08, 6.66, 7.11, 7.3, 7.06, 6.18];
const TRAIN = [1.68, 0.1, 0.0];
const TEST = [1.15, 0.07, 0.59];

const PX = 80;
const PY = 190;
const PW = 460;
const PH = 400;
const sx = (x: number) => PX + (x / 6) * PW;
const sy = (y: number) => PY + PH - (y / 8) * PH;

const RX = 590;
const RW = 370;

/** Curve index per step: 0 = straight line, 1 = with x², 2 = up to x⁷. */
const FIT: Record<number, number[]> = { 0: [0], 2: [0, 1], 3: [1], 4: [1, 2], 5: [2], 6: [1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 7;
  return (
    <>
      <SceneTitle sub="same linear model, new columns: x, then x and x²">Polynomial features</SceneTitle>

      <LineChart series={[]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, 6]} yDomain={[0, 8]} xLabel="input x" yLabel="output y" show={!card} />
      <Sweep values={c.pick(FIT)} duration={s === 4 ? 3.5 : 3} delay={0.6}>
        {(v) => {
          const pts = GRID.map((x, i) => {
            const y = v <= 1 ? lin(x) + (quad(x) - lin(x)) * v : quad(x) + (DEG7[i]! - quad(x)) * (v - 1);
            return [x, y] as const;
          });
          return (
            <>
              <LineChart series={[{ id: 'fit', points: pts, tone: 'accent' }]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, 6]} yDomain={[0, 8]} draw={false} show={!card} />
              <Label x={RX + 20} y={560} anchor="start" size="sm" mono tone="muted" show={!card && s !== 1}>
                {`train error ${alongValue(TRAIN, v).toFixed(2)}`}
              </Label>
              <Label x={RX + 20} y={600} anchor="start" size="sm" mono tone={v > 1.5 ? 'danger' : 'warning'} show={s >= 4 && !card}>
                {`test error  ${alongValue(TEST, v).toFixed(2)}`}
              </Label>
            </>
          );
        }}
      </Sweep>
      {XS.map((x, i) => (
        <Box key={`p${i}`} x={sx(x)} y={sy(YS[i]!)} w={18} h={18} radius={9} tone="ink" fill="solid" show={!card} delay={s === 0 ? i * 0.08 : 0} />
      ))}
      {XT.map((x, i) => (
        <Box key={`t${i}`} x={sx(x)} y={sy(YT[i]!)} w={16} h={16} radius={8} tone="info" fill="none" show={s >= 4 && s <= 6} delay={0.2 + i * 0.05} />
      ))}
      <Label x={PX + PW / 2} y={PY + PH + 60} size="xs" tone="info" show={s >= 4 && s <= 6}>
        hollow dots: fresh test points the model never saw
      </Label>

      {/* right lane: the columns the model sees */}
      <Swimlane x={RX} y={130} w={RW} h={540} title="what the model sees" sub={s >= 4 ? 'x, x², x³ … x⁷' : s >= 1 ? 'two columns: x and x²' : 'one column: x'} tone="accent" active={s >= 1 && s <= 4} show={!card} />
      <Table columns={s >= 1 ? ['x', 'x²'] : ['x']} rows={XS.slice(0, 4).map((x) => (s >= 1 ? [x.toFixed(1), (x * x).toFixed(2)] : [x.toFixed(1)]))} x={RX + 30} y={230} colW={150} rowH={44} highlightCols={s >= 1 && s <= 2 ? { 1: 'success' } : {}} show={!card && s <= 3} />
      <Label x={RX + 30} y={480} anchor="start" size="xs" tone="faint" show={!card && s <= 3}>
        … and four more rows
      </Label>
      <Label x={RX + RW / 2} y={515} size="sm" mono tone="accent" show={s === 0}>
        y = 0.49 x + 1.72
      </Label>
      <Label x={RX + RW / 2} y={515} size="sm" mono tone="accent" show={s >= 2 && s <= 3}>
        y = 0.50 x² − 2.59 x + 5.02
      </Label>
      <Place show={s === 3} delay={0.4}>
        <Box x={RX + RW / 2} y={640} w={RW - 30} h={46} label="each column × a weight, then add" labelSize="xs" tone="success" fill="soft" glow glowTone="success" />
      </Place>
      <Label x={RX + RW / 2} y={300} size="sm" tone="danger" wrap={RW - 40} show={s === 4 || s === 5} delay={s === 4 ? 4 : 0}>
        it threads every training point, then misses the fresh ones
      </Label>
      <BarChart
        x={RX + 40}
        y={340}
        w={RW - 80}
        h={130}
        max={1.2}
        format={(v) => v.toFixed(2)}
        bars={[
          { label: 'x', value: 1.15, tone: 'warning' },
          { label: 'x, x²', value: 0.07, tone: 'success' },
          { label: 'to x⁷', value: 0.59, tone: 'danger' },
        ]}
        yLabel="test error by columns used"
        show={s === 6}
      />

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={780} h={250} tone="ink" fill="surface" />
        <Label x={140} y={340} anchor="start" size="sm" weight={650}>
          Bend the line by adding columns
        </Label>
        <Label x={140} y={390} anchor="start" size="sm" mono tone="accent">
          y = w1·x + w2·x² + b
        </Label>
        <Label x={140} y={440} anchor="start" size="sm" tone="success">
          curved in x, still linear in the weights
        </Label>
        <Label x={140} y={485} anchor="start" size="sm" tone="danger">
          higher degree = more complexity: tune it on validation data
        </Label>
      </Place>

      <Label x={500} y={712} size="sm" tone="warning" wrap={940} show={s === 0}>
        a straight line cannot follow the bend: train error 1.68
      </Label>
      <Label x={500} y={712} size="sm" tone="accent" wrap={940} show={s === 2} delay={3.6}>
        same algorithm, one extra column: the line bends, train error 0.10
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bend the line with new columns',
  steps: [
    { caption: 'These points dip and rise again. Linear regression on the input x can only draw a **straight line**, so it misses at both ends and in the middle: training error (mean squared error) **1.68**.', duration: 9500 },
    { caption: 'The trick is in the data, not the model. Make a new column **x²** by squaring each x: 0.5 becomes 0.25, 2.0 becomes 4.00. This is a **polynomial feature**: a power of an existing feature.', duration: 9500 },
    { caption: 'Fit the **same** linear regression to the two columns: y = w1·x + w2·x² + b. Least squares picks the weights, and the straight line **bends into a curve**. Training error falls to **0.10**.', duration: 10500 },
    {
      caption: 'Is this still a linear model? Yes. The model still multiplies each column by a weight and adds them up. It is curved in x but **linear in the weights**, so the same training method works unchanged.',
      checkpoint: {
        prompt: 'Is y = w1·x + w2·x² + b still a linear model?',
        options: ['Yes: it is a weighted sum of its columns', 'No: it draws a curve, so it is non-linear', 'Only if w2 is zero'],
        answer: 0,
        explanation: '"Linear" refers to the weights: each column is multiplied by a weight and the results are added. The x² column is just another input, so the curve comes from the features.',
      },
      duration: 10500,
    },
    { caption: 'Keep going: add x³, x⁴ … up to x⁷. With eight weights for eight points, the curve **threads every training point**: training error 0.00. But on fresh test points (hollow) its error jumps to **0.59**.', duration: 11000 },
    { caption: 'The wiggles fit the noise, not the pattern. That is **overfitting**: the highest power, called the **degree**, is a complexity knob. Too low underfits, too high overfits.', duration: 9500 },
    { caption: 'So choose the degree like any complexity setting: try a few and keep the one with the lowest error on held-out data. Here degree 2 wins clearly, with test error **0.07**.', duration: 9000 },
    { caption: 'Interview answer: a linear model fits curves when you add polynomial features such as x². It stays linear in its weights, so it trains the same way. The degree controls complexity; pick it on validation data to avoid overfitting.', duration: 10000 },
  ],
  Scene,
});
