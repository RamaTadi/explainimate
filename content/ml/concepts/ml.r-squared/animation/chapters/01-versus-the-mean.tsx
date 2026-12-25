'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   students (data dots) ink · baseline "always guess the mean" info (its line, squares, meter)
 *   the model accent (its line, squares, meter) · R² result success · worse than the mean danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const XS = [1, 2, 3, 4, 5];
const YS = [2, 4, 5, 4, 6];
const MEAN = 4.2;
const SS_TOT = 8.8;

const LANE_Y = 130;
const LANE_H = 560;
const LANE_W = 440;
const LEFT = 40;
const RIGHT = 520;
const UX = 63; // px per hour
const UY = 58; // px per point of score
const Y_ZERO = 575; // where a score of 1 sits
const METER_Y = 620;
const METER_MAX = 20;

const P = (lx: number, x: number, y: number): Point => [lx + 40 + x * UX, Y_ZERO - (y - 1) * UY];

type Line = { m: number; b: number };
const MEAN_LINE: Line = { m: 0, b: MEAN };
const FIT: Line = { m: 0.8, b: 1.8 };
const BAD: Line = { m: 0.2, b: 2.0 };
const mix = (a: Line, c: Line, t: number): Line => ({ m: a.m + (c.m - a.m) * t, b: a.b + (c.b - a.b) * t });
const sse = (l: Line) => XS.reduce((acc, x, i) => acc + (YS[i]! - (l.m * x + l.b)) ** 2, 0);

/** Residual squares for one line, drawn between each dot and the line, toward the middle of the plot. */
function Squares({ lx, line, tone, grow = 1, dim }: { lx: number; line: Line; tone: Tone; grow?: number; dim?: boolean }) {
  return (
    <>
      {XS.map((x, i) => {
        const r = YS[i]! - (line.m * x + line.b);
        const side = Math.abs(r) * UY * grow;
        const [px, py] = P(lx, x, YS[i]!);
        const dir = x <= 3 ? 1 : -1;
        return (
          <Box
            key={x}
            x={px + (dir * side) / 2}
            y={py + (r > 0 ? side / 2 : -side / 2)}
            w={Math.max(side, 0.01)}
            h={Math.max(side, 0.01)}
            radius={2}
            tone={tone}
            fill="soft"
            strokeWidth="hair"
            opacity={side < 0.5 ? 0 : dim ? 0.3 : 1}
          />
        );
      })}
    </>
  );
}

function FitLine({ lx, line, tone }: { lx: number; line: Line; tone: Tone }) {
  return <Arrow from={P(lx, 0.2, line.m * 0.2 + line.b)} to={P(lx, 5.8, line.m * 5.8 + line.b)} tone={tone} head="none" width="bold" draw={false} />;
}

function Dots({ lx, dim }: { lx: number; dim?: boolean }) {
  return (
    <>
      {XS.map((x, i) => {
        const [px, py] = P(lx, x, YS[i]!);
        return <Box key={x} x={px} y={py} w={18} h={18} radius={9} tone="ink" fill="solid" opacity={dim ? 0.4 : 1} />;
      })}
    </>
  );
}

/** Right-lane sweep per step: 0 = mean line, 1 = fitted line, 2 = bad line. */
const RIGHT_SWEEP: Record<number, number[]> = { 0: [0], 1: [0, 1], 2: [1], 4: [1, 2], 5: [2], 6: [1] };
const rightLine = (v: number) => (v <= 1 ? mix(MEAN_LINE, FIT, v) : mix(FIT, BAD, v - 1));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rv = c.pick(RIGHT_SWEEP);
  const card = s === 3 || s === 5; // a text card sits over both lanes: dim them
  return (
    <>
      <SceneTitle sub="how much of the mean's squared error the model removes">R-squared</SceneTitle>

      <Swimlane x={LEFT} y={LANE_Y} w={LANE_W} h={LANE_H} title="baseline" sub="guess the mean score, 4.2" tone="info" active={s === 0} dim={s === 1 || s === 4 || card} />
      <Swimlane x={RIGHT} y={LANE_Y} w={LANE_W} h={LANE_H} title="model" sub="a line: score from hours studied" tone="accent" active={s === 1 || s === 4} dim={s === 0 || card} />

      {/* baseline lane: the squares grow once and stay */}
      <Sweep values={s === 0 ? [0, 1] : [1]} duration={1.6} delay={0.6}>
        {(g) => (
          <>
            <Squares lx={LEFT} line={MEAN_LINE} tone="info" grow={g} dim={s === 1 || s === 4 || card} />
            <FitLine lx={LEFT} line={MEAN_LINE} tone="info" />
            <Dots lx={LEFT} dim={card} />
            <Meter x={LEFT + 24} y={METER_Y} w={LANE_W - 48} value={(SS_TOT * g) / METER_MAX} tone="info" label="squared error left" valueLabel={(SS_TOT * g).toFixed(1)} dim={s === 1 || s === 4} />
          </>
        )}
      </Sweep>

      {/* model lane: the line moves; its squares and meter follow it frame by frame */}
      <Sweep values={rv} duration={3} delay={0.5}>
        {(v) => {
          const line = rightLine(v);
          const e = sse(line);
          const r2 = 1 - e / SS_TOT;
          return (
            <>
              <Squares lx={RIGHT} line={line} tone={v > 1.5 ? 'danger' : 'accent'} dim={s === 0 || card} />
              <FitLine lx={RIGHT} line={line} tone="accent" />
              <Dots lx={RIGHT} dim={s === 0 || card} />
              <Meter x={RIGHT + 24} y={METER_Y} w={LANE_W - 48} value={e / METER_MAX} tone={e > SS_TOT + 0.05 ? 'danger' : 'accent'} label="squared error left" valueLabel={e.toFixed(1)} dim={s === 0} />
              {(s === 4 || s === 5) && (
                <Box x={500} y={722} w={430} h={44} label={`R² = 1 − ${e.toFixed(1)} ÷ 8.8 = ${r2.toFixed(2)}`} labelSize="sm" mono tone={r2 < 0 ? 'danger' : 'success'} fill="soft" glow={s === 4 && v > 1.98} glowTone="danger" />
              )}
            </>
          );
        }}
      </Sweep>

      {/* the baseline's total, as a reference mark on the model's meter */}
      <Arrow from={[RIGHT + 24 + (SS_TOT / METER_MAX) * (LANE_W - 48), METER_Y - 6]} to={[RIGHT + 24 + (SS_TOT / METER_MAX) * (LANE_W - 48), METER_Y + 22]} tone="info" head="none" width="bold" show={s >= 1} delay={0.3} />
      <Label x={RIGHT + 24 + (SS_TOT / METER_MAX) * (LANE_W - 48)} y={METER_Y + 36} size="xs" tone="info" show={s >= 1} delay={0.3}>
        mean: 8.8
      </Label>

      {/* step 2: the two totals travel to the formula; the result lands after they arrive */}
      {s === 2 && <Travel key="tot" path={[[LEFT + 120, METER_Y + 8], [LEFT + 120, 722], [380, 722]]} delay={0.4} duration={1.3} label="8.8" tone="info" absorb />}
      {s === 2 && <Travel key="err" path={[[RIGHT + 90, METER_Y + 8], [RIGHT + 90, 722], [620, 722]]} delay={0.8} duration={1.3} label="2.4" tone="accent" absorb />}
      <Place show={s === 2 || s === 3} delay={s === 2 ? 2.3 : 0} from="scale">
        <Box x={500} y={722} w={430} h={44} label="R² = 1 − 2.4 ÷ 8.8 = 0.73" labelSize="sm" mono tone="success" fill="soft" glow={s === 2} glowTone="success" />
      </Place>

      {/* step 3: reading the scale */}
      <Place show={s === 3} delay={0.4}>
        <Box x={500} y={380} w={440} h={170} tone="success" fill="surface" />
        <Label x={310} y={330} anchor="start" size="sm" tone="success" weight={650}>
          1 · perfect, no squares left
        </Label>
        <Label x={310} y={380} anchor="start" size="sm" tone="ink">
          0 · no better than the mean
        </Label>
        <Label x={310} y={430} anchor="start" size="sm" tone="danger">
          {'< 0 · worse than the mean'}
        </Label>
      </Place>

      {/* step 5: what R² does not tell you */}
      <Place show={s === 5} delay={0.4}>
        <Box x={500} y={390} w={480} h={200} tone="ink" fill="surface" />
        <Label x={290} y={326} anchor="start" size="sm" tone="ink" weight={650}>
          R² does not tell you:
        </Label>
        <Label x={290} y={372} anchor="start" size="sm" tone="muted">
          · if errors are small enough (use RMSE)
        </Label>
        <Label x={290} y={412} anchor="start" size="sm" tone="muted">
          · if it holds on new data (test it)
        </Label>
        <Label x={290} y={452} anchor="start" size="sm" tone="muted">
          · if hours cause scores
        </Label>
      </Place>

      <Label x={500} y={722} size="sm" tone="info" wrap={940} show={s === 0}>
        guessing the mean leaves 8.8: all the variation in the scores
      </Label>
      <Label x={500} y={722} size="sm" tone="accent" wrap={940} show={s === 1}>
        the line leaves only 2.4 of it
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 6}>
        R² = 1 − model's squared error ÷ the mean's
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Versus always guessing the mean',
  steps: [
    { caption: 'Five students: hours studied and test score. The laziest model ignores hours and guesses the **mean**, 4.2, for everyone. Its errors, drawn as squares, add up to **8.8**: all the variation in the scores.', duration: 10000 },
    { caption: 'Now a model: a straight line through the data. As it tilts from the mean line to the best fit, every square shrinks. The squares it leaves add up to only **2.4**.', duration: 9500 },
    { caption: '**R-squared** compares the two totals: R² = 1 − 2.4 ÷ 8.8 = **0.73**. The line removes 73% of the squared error the mean leaves, often phrased as "explains 73% of the variance".', duration: 10000 },
    { caption: 'So R² = 1 means a perfect model, no squares left. R² = 0 means no better than guessing the mean.', duration: 7000 },
    {
      caption: 'Now a bad line, too flat and too low. Its squares grow past the mean’s: 18.8 against 8.8, so R² = 1 − 18.8 ÷ 8.8 = **−1.14**. Worse than the mean means **negative** R², with no lower limit.',
      checkpoint: {
        prompt: 'A model’s squared error is larger than that of always guessing the mean. What is its R²?',
        options: ['0, the lowest possible value', 'Negative', 'Still between 0 and 1'],
        answer: 1,
        explanation: 'The ratio model ÷ mean is above 1, so 1 minus it is below 0. Here 18.8 ÷ 8.8 gives R² = −1.14.',
      },
      duration: 11000,
    },
    { caption: 'On the data the line was fitted to, R² cannot drop below 0; on new test data it can, and that is a loud warning. R² has no units, never falls when you add features to the training data, and says nothing about cause.', duration: 11500 },
    { caption: 'Interview answer: R² is one minus the model’s squared error divided by the squared error of always predicting the mean. 1 is perfect, 0 is no better than the mean, negative is worse. Report it with RMSE, on test data.', duration: 10000 },
  ],
  Scene,
});
