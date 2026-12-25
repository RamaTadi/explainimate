'use client';
import { Arrow, Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, Travel, alongValue, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   students (data dots) ink · the model's line and its predictions accent
 *   errors (squares, MSE) warning · slope w info · intercept b success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const XS = [1, 2, 3, 4, 5];
const YS = [2, 4, 5, 4, 6];
// plot: hours 0..7 → x 80..600, score 0..8 → y 620..170
const X0 = 80;
const XW = 520;
const Y0 = 620;
const YH = 450;
const sx = (h: number) => X0 + (h / 7) * XW;
const sy = (v: number) => Y0 - (v / 8) * YH;
const P = (h: number, v: number): Point => [sx(h), sy(v)];
const UPY = YH / 8; // px per score point (square sides)

// the line's journey: poor → better → best (from the loss lesson: MSE 3.76 → 1.15 → 0.48)
const WS = [0.2, 0.5, 0.8];
const BS = [2.0, 2.0, 1.8];
const mse = (w: number, b: number) => XS.reduce((a, x, i) => a + (YS[i]! - (w * x + b)) ** 2, 0) / XS.length;

const PANEL_X = 650;
const PANEL_W = 310;

/** Sweep value per step: index along WS/BS. */
const FIT: Record<number, number[]> = { 0: [0], 1: [0], 2: [0, 1, 2], 3: [2] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showLine = s >= 1;
  const showSq = s >= 1 && s <= 2;
  return (
    <>
      <SceneTitle sub="the best straight line through the data, and what its numbers mean">Linear regression</SceneTitle>

      <LineChart series={[]} x={X0} y={170} w={XW} h={YH} xDomain={[0, 7]} yDomain={[0, 8]} yLabel="test score" />
      <Label x={X0 + XW / 2} y={Y0 + 54} size="xs" tone="faint">
        hours studied
      </Label>
      {[0, 2, 4, 6].map((h) => (
        <Label key={`x${h}`} x={sx(h)} y={Y0 + 24} size="xs" tone="faint">
          {String(h)}
        </Label>
      ))}
      {[2, 4, 6, 8].map((v) => (
        <Label key={`y${v}`} x={X0 - 16} y={sy(v)} anchor="end" size="xs" tone="faint">
          {String(v)}
        </Label>
      ))}

      {/* the panel: the model's two numbers and its error */}
      <Swimlane x={PANEL_X} y={150} w={PANEL_W} h={330} title="the model" sub="score = w × hours + b" tone="accent" active={s === 2} show={showLine} />

      <Sweep values={c.pick(FIT)} duration={4.5} delay={0.6}>
        {(v) => {
          const w = alongValue(WS, v);
          const b = alongValue(BS, v);
          const e = mse(w, b);
          const best = v > 1.98 && s >= 2;
          return (
            <>
              {/* squared errors, between each dot and the line */}
              {XS.map((x, i) => {
                const r = YS[i]! - (w * x + b);
                const side = Math.abs(r) * UPY;
                const [px, py] = P(x, YS[i]!);
                return (
                  <Box key={x} x={px + side / 2} y={py + (r > 0 ? side / 2 : -side / 2)} w={Math.max(side, 0.01)} h={Math.max(side, 0.01)} radius={2} tone="warning" fill="soft" strokeWidth="hair" show={showSq} opacity={side < 0.5 ? 0 : 1} />
                );
              })}
              <Arrow from={P(0, b)} to={P(7, 7 * w + b)} tone="accent" head="none" width="bold" draw={false} show={showLine} />
              <Label x={PANEL_X + 24} y={290} anchor="start" size="md" mono tone="info" weight={650} show={showLine}>
                {`w = ${w.toFixed(2)}`}
              </Label>
              <Label x={PANEL_X + 24} y={340} anchor="start" size="md" mono tone="success" weight={650} show={showLine}>
                {`b = ${b.toFixed(2)}`}
              </Label>
              <Meter x={PANEL_X + 24} y={420} w={PANEL_W - 48} value={e / 4} tone="warning" label="MSE" valueLabel={e.toFixed(2)} show={showLine} />
              <Place show={best && s === 2} delay={0.2}>
                <Box x={PANEL_X + PANEL_W / 2} y={530} w={PANEL_W} h={52} label="smallest MSE: the fit" labelSize="sm" tone="accent" fill="soft" glow glowTone="accent" />
              </Place>
            </>
          );
        }}
      </Sweep>

      {XS.map((x, i) => (
        <Box key={x} x={sx(x)} y={sy(YS[i]!)} w={18} h={18} radius={9} tone="ink" fill="solid" delay={s === 0 ? 0.2 + i * 0.15 : 0} opacity={s >= 3 && s <= 6 ? 0.45 : 1} />
      ))}

      {/* step 3: the slope, one hour across and 0.8 up */}
      <Arrow from={P(2, 3.4)} to={P(3, 3.4)} tone="info" head="none" width="bold" show={s === 3} delay={0.4} />
      <Arrow from={P(3, 3.4)} to={P(3, 4.2)} tone="info" head="end" width="bold" show={s === 3} delay={1.2} />
      <Label x={sx(2.5)} y={sy(3.4) + 28} size="sm" tone="info" show={s === 3} delay={0.4}>
        +1 hour
      </Label>
      <Label x={sx(3) + 14} y={sy(3.5)} anchor="start" size="sm" tone="info" weight={650} show={s === 3} delay={1.9}>
        +0.8 points
      </Label>

      {/* step 4: the intercept, where the line meets 0 hours */}
      <Box x={sx(0)} y={sy(1.8)} w={22} h={22} radius={11} tone="success" fill="solid" show={s === 4} delay={0.3} glow glowTone="success" />
      <Label x={sx(0) + 22} y={sy(1.8) + 34} anchor="start" size="sm" tone="success" weight={650} show={s === 4} delay={0.5}>
        b = 1.8 at 0 hours
      </Label>

      {/* step 5: a new student with 6 hours: up to the line, across to the score */}
      {s === 5 && <Travel key="pred" path={[P(6, 0.3), P(6, 6.6), P(0.15, 6.6)]} delay={0.4} duration={2.2} label="6 h" tone="accent" />}
      <Place show={s === 5} delay={2.7} from="scale">
        <Box x={PANEL_X + PANEL_W / 2} y={560} w={PANEL_W} h={62} label="0.8 × 6 + 1.8 = 6.6" labelSize="sm" mono tone="accent" fill="soft" glow glowTone="accent" />
      </Place>

      {/* step 6: more features */}
      <Place show={s === 6} delay={0.3}>
        <Box x={PANEL_X + PANEL_W / 2} y={575} w={PANEL_W} h={150} tone="ink" fill="surface" />
        <Label x={PANEL_X + 18} y={528} anchor="start" size="sm" mono tone="ink">
          w1 × hours
        </Label>
        <Label x={PANEL_X + 18} y={562} anchor="start" size="sm" mono tone="ink">
          + w2 × sleep + b
        </Label>
        <Label x={PANEL_X + 18} y={610} anchor="start" size="xs" tone="muted">
          each weight: change per unit,
        </Label>
        <Label x={PANEL_X + 18} y={634} anchor="start" size="xs" tone="muted">
          other features held fixed
        </Label>
      </Place>

      <Label x={500} y={712} size="sm" tone="muted" wrap={940} show={s === 0}>
        five students: predict the score from hours studied
      </Label>
      <Label x={500} y={712} size="sm" tone="warning" wrap={940} show={s === 1}>
        a poor line: big squared errors, MSE 3.76
      </Label>
      <Label x={500} y={712} size="sm" tone="accent" wrap={940} show={s === 2} delay={5}>
        least squares: the line with the smallest MSE, 0.48
      </Label>
      <Label x={500} y={712} size="sm" tone="info" wrap={940} show={s === 3}>
        w: each extra hour goes with 0.8 more points on average
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={940} show={s === 4}>
        b: the prediction at 0 hours, outside the data, so read it lightly
      </Label>
      <Label x={500} y={712} size="sm" tone="ink" wrap={940} show={s >= 7}>
        weighted sum of features + intercept, weights chosen by least squares
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fitting a line, reading its numbers',
  steps: [
    { caption: 'Five students: hours studied and test score. **Linear regression** predicts the score with a straight line: score = **w** × hours + **b**.', duration: 7500 },
    { caption: 'Start from a poor line, w = 0.2 and b = 2. For each student the **error** is the gap to the line; drawn as squares, they average to an MSE of **3.76**.', duration: 8500 },
    { caption: 'Training adjusts w and b to make the **mean squared error** smaller. As the line tilts toward the dots, every square shrinks: MSE 1.15, then **0.48** at w = 0.8, b = 1.8, the smallest any straight line can reach. This is **least squares**.', duration: 11000 },
    { caption: 'Read the slope **w = 0.8**: one more hour of study goes with **0.8 more points** on average.', duration: 7000 },
    { caption: 'Read the intercept **b = 1.8**: the predicted score at 0 hours. No student studied 0 hours, so treat it as where the line starts, not a finding.', duration: 8000 },
    {
      caption: 'Predict for a new student who studies 6 hours: go up to the line and read across. 0.8 × 6 + 1.8 = **6.6**.',
      checkpoint: {
        prompt: 'The model is score = 0.8 × hours + 1.8. What does it predict for 6 hours?',
        options: ['6.6', '4.8', '7.8'],
        answer: 0,
        explanation: '0.8 × 6 = 4.8, plus the intercept 1.8, gives 6.6.',
      },
      duration: 8500,
    },
    { caption: 'With more features the model adds one term per feature: w1 × hours + w2 × sleep + b. Each weight is the change in the prediction per unit of **its** feature, with the others **held fixed**. It shows association, not cause.', duration: 10500 },
    { caption: 'Interview answer: linear regression predicts a number as a weighted sum of the features plus an intercept. Training picks the weights that minimize mean squared error. Each weight is the change per unit of its feature, others held fixed.', duration: 9500 },
  ],
  Scene,
});
