'use client';
import { Arrow, Box, Label, LineChart, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training days ink · tree prediction (flat steps) accent · candidate threshold warning
 *   overfit staircase danger
 * Illustrative data: 24 days, temperature (°C) vs ice creams sold, a rising S-curve plus noise.
 * Every split below is computed here with the real greedy rule (lowest total squared error).
 */
type Pt = readonly [number, number];
const DAYS: readonly Pt[] = [[5.9, 25], [6.9, 27], [8.4, 20], [9.6, 23], [10.4, 21], [11.7, 25], [13.1, 28], [14.2, 27], [15.7, 40], [16.7, 35], [18.4, 55], [19.0, 52], [20.1, 59], [21.9, 68], [22.5, 63], [23.9, 71], [25.2, 81], [26.2, 83], [27.7, 81], [28.9, 88], [30.0, 85], [31.4, 97], [32.2, 83], [33.9, 87]];

const X0 = 4;
const X1 = 38;
const PX = 90;
const PY = 170;
const PW = 560;
const PH = 400;
const sx = (v: number) => PX + ((v - X0) / (X1 - X0)) * PW;
const sy = (v: number) => PY + PH - (v / 110) * PH;

const mean = (ys: readonly number[]) => ys.reduce((a, b) => a + b, 0) / Math.max(1, ys.length);
const sse = (ys: readonly number[]) => {
  const m = mean(ys);
  return ys.reduce((a, y) => a + (y - m) ** 2, 0);
};
const splitError = (pts: readonly Pt[], t: number) => sse(pts.filter((p) => p[0] < t).map((p) => p[1])) + sse(pts.filter((p) => p[0] >= t).map((p) => p[1]));

interface Leaf {
  lo: number;
  hi: number;
  value: number;
}
// Greedy tree: at each node pick the threshold (midpoint between neighbours) with the lowest squared error.
function grow(pts: readonly Pt[], depth: number, lo = X0, hi = X1): Leaf[] {
  if (depth === 0 || pts.length < 2) return [{ lo, hi, value: mean(pts.map((p) => p[1])) }];
  let best = { err: Infinity, t: 0 };
  for (let i = 1; i < pts.length; i++) {
    const t = (pts[i - 1]![0] + pts[i]![0]) / 2;
    const e = splitError(pts, t);
    if (e < best.err) best = { err: e, t };
  }
  return [...grow(pts.filter((p) => p[0] < best.t), depth - 1, lo, best.t), ...grow(pts.filter((p) => p[0] >= best.t), depth - 1, best.t, hi)];
}
const mse = (leaves: readonly Leaf[]) => DAYS.reduce((a, [x, y]) => a + (y - leaves.find((l) => x >= l.lo && x < l.hi)!.value) ** 2, 0) / DAYS.length;

const TREES: Record<number, Leaf[]> = { 0: grow(DAYS, 0), 1: grow(DAYS, 1), 2: grow(DAYS, 2), 3: grow(DAYS, 3), 9: grow(DAYS, 9) };
const BEST_T = TREES[1]![0]!.hi;

function Steps({ leaves, tone }: { leaves: readonly Leaf[]; tone: Tone }) {
  return (
    <>
      {leaves.map((l, i) => (
        <Arrow key={`h${i}`} from={[sx(l.lo), sy(l.value)]} to={[sx(l.hi), sy(l.value)]} head="none" tone={tone} width="bold" trim={0} draw={false} />
      ))}
      {leaves.slice(1).map((l, i) => (
        <Arrow key={`v${i}`} from={[sx(l.lo), sy(leaves[i]!.value)]} to={[sx(l.lo), sy(l.value)]} head="none" tone={tone} width="hair" trim={0} draw={false} />
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const depth = c.pick<number>({ 0: -1, 1: 0, 3: 1, 4: 2, 5: 3, 6: 9, 7: 3 });
  const leaves = depth >= 0 ? TREES[depth]! : [];
  const overfit = depth === 9;
  const sweeping = s === 2;

  return (
    <>
      <SceneTitle sub="flat averages, region by region">Regression trees</SceneTitle>

      {!final && (
        <>
          <LineChart x={PX} y={PY} w={PW} h={PH} xDomain={[X0, X1]} yDomain={[0, 110]} xLabel="temperature (°C)" yLabel="ice creams sold" series={[]} draw={false} />
          {[10, 20, 30].map((v) => (
            <Label key={`t${v}`} x={sx(v)} y={PY + PH + 22} size="xs" tone="faint" mono>
              {String(v)}
            </Label>
          ))}
          {DAYS.map(([x, y], i) => (
            <Box key={i} x={sx(x)} y={sy(y)} w={16} h={16} radius={8} fill="solid" tone="ink" delay={i * 0.03} />
          ))}

          {!sweeping && <Steps leaves={leaves} tone={overfit ? 'danger' : 'accent'} />}

          {sweeping && (
            <Sweep values={[7, 33, BEST_T]} times={[0, 0.7, 1]} duration={7} delay={0.5} ease="inOut">
              {(t) => {
                const left = DAYS.filter((p) => p[0] < t).map((p) => p[1]);
                const right = DAYS.filter((p) => p[0] >= t).map((p) => p[1]);
                const err = splitError(DAYS, t) / DAYS.length;
                return (
                  <>
                    <Arrow from={[sx(t), PY]} to={[sx(t), PY + PH]} head="none" tone="warning" dashed trim={0} draw={false} />
                    <Arrow from={[sx(X0), sy(mean(left))]} to={[sx(t), sy(mean(left))]} head="none" tone="accent" width="bold" trim={0} draw={false} />
                    <Arrow from={[sx(t), sy(mean(right))]} to={[sx(X1), sy(mean(right))]} head="none" tone="accent" width="bold" trim={0} draw={false} />
                    <Label x={sx(t)} y={PY + PH + 58} size="xs" tone="warning" mono>
                      {`> ${t.toFixed(1)} °C?`}
                    </Label>
                    <Label x={700} y={330} anchor="start" size="sm" mono tone="warning">
                      {`error ${Math.round(err)}`}
                    </Label>
                  </>
                );
              }}
            </Sweep>
          )}

          {/* readouts */}
          <Label x={700} y={250} anchor="start" size="sm" weight={650} tone={overfit ? 'danger' : 'accent'} show={depth >= 0 && !sweeping}>
            {depth === 9 ? 'one day per leaf' : `${leaves.length} region${leaves.length > 1 ? 's' : ''}`}
          </Label>
          <Label x={700} y={250} anchor="start" size="sm" weight={650} tone="warning" show={sweeping}>
            try every threshold
          </Label>
          <Label x={700} y={330} anchor="start" size="sm" mono show={depth >= 0 && !sweeping}>
            {leaves.length ? `error ${Math.round(mse(leaves))}` : ''}
          </Label>
          <Label x={700} y={380} anchor="start" size="xs" tone="muted" wrap={270} show={depth >= 0}>
            error = average squared distance to the flat prediction
          </Label>
          <Label x={700} y={470} anchor="start" size="sm" tone="success" wrap={270} show={c.during(3, 3)} delay={0.3}>
            best cut: 17.5 °C
          </Label>
          <Label x={700} y={470} anchor="start" size="sm" tone="danger" wrap={270} show={overfit}>
            copies the noise
          </Label>

          {/* no extrapolation */}
          <Box x={sx(36.3)} y={sy(88)} w={70} h={70} radius={35} fill="none" tone="warning" strokeWidth="bold" show={c.during(7, 7)} glow glowTone="warning" />
          <Label x={700} y={470} anchor="start" size="sm" tone="warning" wrap={270} show={c.during(7, 7)}>
            past the data: still flat
          </Label>
          <Label x={700} y={540} anchor="start" size="xs" tone="muted" wrap={270} show={c.during(7, 7)} delay={0.3}>
            40 °C gets the same answer as 34 °C
          </Label>
        </>
      )}

      <Box x={500} y={360} w={800} h={170} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Cut where squared error drops most; predict each region's average.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={740} show={final} delay={0.2}>
        A staircase: good at curves, flat beyond the data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A staircase of averages',
  steps: [
    { caption: 'Twenty-four days: the temperature, and how many ice creams were sold. We want a tree that predicts sales from temperature.', duration: 7500 },
    { caption: 'A tree with no questions has a single leaf. It predicts the **average** of all days, 55, for every temperature: one flat line. Its error is large.', duration: 8500 },
    { caption: 'Now allow one question: "temperature above some threshold?" The tree **tries every threshold**. For each, both sides predict their own average, and it measures the squared error.', duration: 11000 },
    { caption: 'It keeps the threshold with the **lowest error**: 17.5 °C. Cooler days predict 27, warmer days predict 75. The error falls a lot.', duration: 8500 },
    {
      caption: 'Each side is split again with the same rule: four regions, each with its own flat average. The prediction is a **step function**, a staircase.',
      checkpoint: {
        prompt: 'Each side now gets split again. What shape will the prediction have?',
        options: ['A smooth curve', 'Flat steps', 'A sloped straight line'],
        answer: 1,
        explanation: 'Every leaf predicts one number, the average of its rows, so each region is flat and the prediction jumps at each threshold.',
      },
      duration: 9500,
    },
    { caption: 'Depth three: eight regions. The staircase now follows the S-shaped curve closely, and the error keeps dropping.', duration: 7500 },
    { caption: 'Keep splitting until each leaf holds one day, and the staircase passes through every point. Training error is zero, but the steps copy the **noise**: overfitting.', duration: 9500 },
    { caption: 'Look past the warmest day. The last step stays **flat**, so a 40 °C day is predicted like a 34 °C day. A tree cannot extrapolate beyond its training range.', duration: 9500 },
    { caption: 'Interview answer: a regression tree splits where squared error drops most and predicts the average in each region. That gives a step function that fits curves but cannot extrapolate.', duration: 9500 },
  ],
  Scene,
});
