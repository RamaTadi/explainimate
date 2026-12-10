'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   actual values ink · predicted line muted · errors (sticks, anything in flight) warning
 *   MAE info · MSE accent (its squares too) · RMSE success · the one bad order (order 5) danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const EX = [110, 190, 270, 350, 430];
const BASE_ERR = [1, -2, 1, -1, 1];
const Y0 = 420; // the predicted line
const U = 21; // px per minute of error
const ROUTE_Y = 145;
const CH_X = 660; // channel between the plot and the panel
const PX = 700; // panel bars
const PW = 260;
const BAR: Record<'mae' | 'mse' | 'rmse', number> = { mae: 250, mse: 390, rmse: 530 };
const MAX = { mae: 3.2, mse: 22, rmse: 5 };

/** Sweep value per step: stick growth (0), square growth (2), order 5's error (4). */
const SWEEP: Record<number, number[]> = { 0: [0, 1], 1: [1], 2: [0, 1], 3: [1], 4: [1, 10], 5: [10] };

function state(s: number, v: number) {
  const grow = s === 0 ? v : 1;
  const sq = s < 2 ? 0 : s === 2 ? v : 1;
  const e5 = s < 4 ? 1 : s === 4 ? v : 10;
  const errs = [...BASE_ERR.slice(0, 4), e5];
  const n = errs.length;
  const mae = errs.reduce((a, e) => a + Math.abs(e), 0) / n;
  const mse = errs.reduce((a, e) => a + e * e, 0) / n;
  return { grow, sq, errs, mae, mse, rmse: Math.sqrt(mse) };
}

const tip = (i: number, e: number): Point => [EX[i]!, Y0 - e * U];
const toBar = (from: Point, y: number): Point[] => [from, [from[0], ROUTE_Y], [CH_X, ROUTE_Y], [CH_X, y + 8], [PX, y + 8]];
const fmt = (x: number, d = 1) => x.toFixed(d);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const values = SWEEP[Math.min(s, 5)]!;
  return (
    <>
      <SceneTitle sub="three ways to average the same errors">MAE, MSE, RMSE</SceneTitle>

      {/* the predicted line: every error is measured from it */}
      <Arrow from={[70, Y0]} to={[640, Y0]} tone="muted" head="none" draw={false} />
      <Label x={640} y={Y0 + 30} anchor="end" size="xs" tone="muted">
        predicted
      </Label>
      <Label x={70} y={600} anchor="start" size="sm" tone="faint">
        error = actual − predicted, in minutes
      </Label>
      {EX.map((x, i) => (
        <Label key={x} x={x} y={545} size="sm" tone={i === 4 && s >= 4 ? 'danger' : 'muted'}>
          {`#${i + 1}`}
        </Label>
      ))}

      <Sweep values={values} duration={s === 4 ? 3.2 : 1.4} delay={s === 4 ? 0.5 : 0.2}>
        {(v) => {
          const st = state(s, v);
          return (
            <>
              {/* MSE: each error becomes a square, drawn between the dot and the line */}
              {st.errs.map((e, i) => {
                const side = Math.abs(e) * U * st.sq;
                const bad = i === 4 && s >= 4;
                return (
                  <Box
                    key={`sq${i}`}
                    x={EX[i]! + side / 2}
                    y={Y0 - Math.sign(e) * (side / 2)}
                    w={Math.max(side, 0.01)}
                    h={Math.max(side, 0.01)}
                    radius={2}
                    tone={bad ? 'danger' : 'accent'}
                    fill="soft"
                    strokeWidth="hair"
                    glow={s === 5 && bad}
                    glowTone="danger"
                    opacity={st.sq === 0 ? 0 : s === 5 && !bad ? 0.3 : s === 1 ? 0.3 : 1}
                  />
                );
              })}
              {/* errors as sticks, actual values as dots */}
              {st.errs.map((e, i) => {
                const bad = i === 4 && s >= 4;
                const [x, y] = tip(i, e * st.grow);
                const dim = s === 5 && !bad;
                return (
                  <g key={`e${i}`}>
                    <Arrow from={[x, Y0]} to={[x, y]} tone={bad ? 'danger' : 'warning'} head="none" width="bold" draw={false} />
                    <Box x={x} y={y} w={18} h={18} radius={9} tone={bad ? 'danger' : 'ink'} fill="solid" opacity={dim ? 0.35 : 1} />
                    <Label x={x} y={e >= 0 ? y - 26 : y + 28} size="sm" mono tone={bad ? 'danger' : 'warning'} opacity={st.grow < 0.9 ? 0 : dim ? 0.35 : 1}>
                      {`${e >= 0 ? '+' : '−'}${fmt(Math.abs(e), Math.abs(e) % 1 < 0.05 || Math.abs(e) % 1 > 0.95 ? 0 : 1)}`}
                    </Label>
                  </g>
                );
              })}
              <Label x={415} y={232} anchor="end" size="sm" tone="danger" weight={650} show={s >= 4} opacity={s === 4 && v < 9 ? 0 : 1}>
                10 min late
              </Label>
              {s >= 5 && (
                <>
                  <Label x={535} y={300} size="sm" mono tone="danger" weight={650} delay={0.6}>
                    100 of 107
                  </Label>
                  <Label x={535} y={334} size="sm" tone="danger" delay={0.8}>
                    93% of MSE
                  </Label>
                </>
              )}

              {/* the panel: one meter per metric, each on its own fixed scale (fill ∝ value) */}
              <Place show={s >= 1} delay={s === 1 ? 3.1 : 0}>
                <Meter x={PX} y={BAR.mae} w={PW} value={st.mae / MAX.mae} tone="info" label="MAE" valueLabel={`${fmt(st.mae)} min`} delay={s === 1 ? 3.1 : 0} duration={0.8} dim={s === 2 || s === 3} />
              </Place>
              <Place show={s >= 2} delay={s === 2 ? 3.2 : 0}>
                <Meter x={PX} y={BAR.mse} w={PW} value={st.mse / MAX.mse} tone="accent" label="MSE" valueLabel={`${fmt(st.mse)} min²`} delay={s === 2 ? 3.2 : 0} duration={0.8} dim={s === 3} />
              </Place>
              <Place show={s >= 3} delay={s === 3 ? 1.9 : 0}>
                <Meter x={PX} y={BAR.rmse} w={PW} value={st.rmse / MAX.rmse} tone="success" label="RMSE" valueLabel={`${fmt(st.rmse, 2)} min`} delay={s === 3 ? 1.9 : 0} duration={0.8} />
              </Place>
            </>
          );
        }}
      </Sweep>

      {/* how each number is made */}
      <Label x={PX} y={BAR.mae + 44} anchor="start" size="xs" tone="faint" show={s >= 1 && s < 5} delay={s === 1 ? 3.1 : 0}>
        mean absolute error
      </Label>
      <Label x={PX} y={BAR.mse + 44} anchor="start" size="xs" tone="faint" show={s >= 2 && s < 5} delay={s === 2 ? 3.2 : 0}>
        mean squared error
      </Label>
      <Label x={PX} y={BAR.rmse + 44} anchor="start" size="xs" tone="faint" show={s >= 3 && s < 5} delay={s === 3 ? 1.9 : 0}>
        √MSE: back in minutes
      </Label>
      <Label x={PX} y={BAR.mae + 44} anchor="start" size="sm" tone="info" weight={650} show={s >= 5} delay={0.3}>
        grew ×2.5
      </Label>
      <Label x={PX} y={BAR.mse + 44} anchor="start" size="sm" tone="accent" weight={650} show={s >= 5} delay={0.5}>
        grew ×13
      </Label>
      <Label x={PX} y={BAR.rmse + 44} anchor="start" size="sm" tone="success" weight={650} show={s >= 5} delay={0.7}>
        grew ×3.7
      </Label>

      {/* step 1: the sizes travel to MAE; step 2: the squares travel to MSE; step 3: √ */}
      {s === 1 && BASE_ERR.map((e, i) => <Travel key={`a${i}`} path={toBar(tip(i, e), BAR.mae)} delay={0.4 + i * 0.3} duration={1.7} label={String(Math.abs(e))} absorb />)}
      {s === 2 &&
        BASE_ERR.map((e, i) => (
          <Travel key={`q${i}`} path={toBar([EX[i]! + (Math.abs(e) * U) / 2, Y0 - e * U], BAR.mse)} delay={1.3 + i * 0.3} duration={1.7} label={String(e * e)} absorb />
        ))}
      {s === 3 && <Travel key="root" path={[[PX + 20, BAR.mse + 30], [CH_X, BAR.mse + 30], [CH_X, BAR.rmse + 8], [PX, BAR.rmse + 8]]} delay={0.4} duration={1.4} label="√1.6" absorb />}

      {/* step 6: reading MAE and RMSE together */}
      <Box x={PX + PW / 2 - 10} y={628} w={290} h={64} label="RMSE ≥ MAE always" sub="a big gap = a few big misses" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.3} />

      <Label x={500} y={712} size="sm" tone="muted" wrap={940} show={s === 0}>
        five delivery-time predictions and their errors
      </Label>
      <Label x={500} y={712} size="sm" tone="info" wrap={940} show={s === 1}>
        MAE: (1 + 2 + 1 + 1 + 1) ÷ 5 = 1.2 minutes
      </Label>
      <Label x={500} y={712} size="sm" tone="accent" wrap={940} show={s === 2}>
        MSE: (1 + 4 + 1 + 1 + 1) ÷ 5 = 1.6 minutes squared
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={940} show={s === 3}>
        RMSE: √1.6 ≈ 1.26 minutes
      </Label>
      <Label x={500} y={712} size="sm" tone="danger" wrap={940} show={s === 4}>
        one order: 1 minute late → 10 minutes late
      </Label>
      <Label x={500} y={712} size="sm" tone="danger" wrap={940} show={s === 5}>
        squaring: a 10-minute miss costs 100, a 1-minute miss costs 1
      </Label>
      <Label x={330} y={712} size="sm" tone="ink" wrap={600} show={s >= 6}>
        all minutes cost the same → MAE · big misses hurt most → RMSE
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sticks and squares',
  steps: [
    { caption: 'A model predicts delivery times for five orders. Each stick is one **error**: actual minus predicted, in minutes. Above the line the order came later than predicted; below it, earlier.', duration: 8500 },
    { caption: '**MAE**, mean absolute error: drop the signs and average the sizes. 1 + 2 + 1 + 1 + 1 = 6 minutes over 5 orders = **1.2 minutes**, a typical miss.', duration: 9000 },
    { caption: '**MSE**, mean squared error: turn every error into a square and average the areas. 1 + 4 + 1 + 1 + 1 = 8, over 5 = **1.6**. Its unit is minutes squared, which nobody can picture.', duration: 10000 },
    { caption: '**RMSE**, root mean squared error, takes the square root of MSE: √1.6 ≈ **1.26 minutes**, back in the unit of the target.', duration: 7500 },
    {
      caption: 'Now order 5 goes badly: it arrives **10 minutes late** instead of 1. Watch all three numbers as its error grows.',
      checkpoint: {
        prompt: 'Order 5’s error grows from 1 to 10 minutes. Which number grows by the largest factor?',
        options: ['MAE', 'MSE', 'RMSE', 'All grow equally'],
        answer: 1,
        explanation: 'MSE squares each error, so that order’s share jumps from 1 to 100. MSE goes from 1.6 to 21.4 (about 13×); MAE only 2.5× and RMSE 3.7×.',
      },
      duration: 9000,
    },
    { caption: 'That one order supplies 100 of the 107 squared minutes: **93% of MSE**. Squaring makes big misses dominate. MAE grew 2.5×, MSE 13×, RMSE 3.7×. MSE and RMSE are **sensitive to outliers**.', duration: 10500 },
    { caption: 'RMSE is never below MAE, and a big gap means a few large misses. Choose by cost: if every minute costs the same, use MAE; if one big miss is much worse than many small ones, use RMSE. MSE is the usual training loss because it changes smoothly.', duration: 12000 },
    { caption: 'Interview answer: MAE averages absolute errors, a typical miss. MSE averages squared errors, so big misses dominate. RMSE is its square root, in the target’s units, and always at least MAE.', duration: 9000 },
  ],
  Scene,
});
