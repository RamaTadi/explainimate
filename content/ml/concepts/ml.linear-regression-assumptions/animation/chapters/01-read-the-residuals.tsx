'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data points ink · the fitted line accent · residuals (errors) warning
 *   a healthy residual plot success · a broken assumption danger
 *   feature "size" info · feature "rooms" accent
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Fixed standard-normal draws (illustrative data, same every render).
const NOISE = [0.14, 0.61, -0.31, -1.3, -0.6, -1.46, 0.23, 2.29, -0.66, -0.86, 0.92, 0.71, 0.3, -1.36, 0.09, 1.25];
const XS = NOISE.map((_, i) => 0.05 + (i * 0.9) / (NOISE.length - 1));
const YS = XS.map((x, i) => 1 + 2 * x + 0.35 * NOISE[i]!);
// least-squares line through (XS, YS)
const mx = XS.reduce((a, b) => a + b, 0) / XS.length;
const my = YS.reduce((a, b) => a + b, 0) / YS.length;
const W = XS.reduce((a, x, i) => a + (x - mx) * (YS[i]! - my), 0) / XS.reduce((a, x) => a + (x - mx) ** 2, 0);
const B = my - W * mx;

// big plot (left)
const PX = 80;
const PY = 200;
const PW = 360;
const PH = 380;
const px = (x: number) => PX + x * PW;
const py = (y: number) => PY + PH - (y / 3.6) * PH;

// three residual plots (right): residual against the prediction
const RX = 520;
const RW = 440;
const PANELS = [
  { y: 135, title: 'random cloud: OK', tone: 'success' as const, r: (x: number, i: number) => 0.8 * NOISE[i]! },
  { y: 315, title: 'a curve: not a straight line', tone: 'danger' as const, r: (x: number, i: number) => 9 * (x - 0.5) ** 2 - 0.85 + 0.25 * NOISE[i]! },
  { y: 495, title: 'a fan: uneven spread', tone: 'danger' as const, r: (x: number, i: number) => NOISE[i]! * (0.15 + 1.6 * x) },
];
const PANEL_H = 165;
const rx = (x: number) => RX + 40 + x * (RW - 80);
const ry = (top: number, r: number) => top + 108 - r * 18;

// multicollinearity: three resamples of the same houses (true effect 1 and 1)
const SIZE_W = [1.05, 3.13, -0.6];
const ROOMS_W = [0.92, -1.12, 2.72];
const PRED = [1.99, 1.99, 2.08];
const SCATTER = NOISE.map((n, i) => [-1.6 + (i * 3.2) / 15, -1.6 + (i * 3.2) / 15 + 0.12 * n] as const);
const BASE = 450;
const UNIT = 45;

function Bar({ x, v, tone, label }: { x: number; v: number; tone: 'info' | 'accent'; label: string }) {
  const h = Math.max(Math.abs(v) * UNIT, 2);
  return (
    <>
      <Box x={x} y={v >= 0 ? BASE - h / 2 : BASE + h / 2} w={90} h={h} radius={4} tone={tone} fill="soft" />
      <Label x={x} y={v >= 0 ? BASE - h - 22 : BASE + h + 24} size="sm" mono tone={tone} weight={650}>
        {v.toFixed(2)}
      </Label>
      <Label x={x} y={640} size="sm" tone={tone}>
        {label}
      </Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const resid = s <= 4;
  const multi = s >= 5 && s <= 7;
  return (
    <>
      <SceneTitle sub="check the errors for patterns; watch for features that move together">Linear regression assumptions</SceneTitle>

      {/* left: data, line and residual sticks */}
      <Place show={resid && s < 4}>
        <LineChart series={[]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, 1]} yDomain={[0, 3.6]} xLabel="feature" yLabel="target" />
        {XS.map((x, i) => (
          <Arrow key={`r${i}`} from={[px(x), py(YS[i]!)]} to={[px(x), py(W * x + B)]} tone="warning" head="none" width="base" show={s >= 0} delay={0.8 + i * 0.05} />
        ))}
        <Arrow from={[px(0), py(B)]} to={[px(1), py(W + B)]} tone="accent" head="none" width="bold" delay={0.3} />
        {XS.map((x, i) => (
          <Box key={`d${i}`} x={px(x)} y={py(YS[i]!)} w={14} h={14} radius={7} tone="ink" fill="solid" />
        ))}
        <Label x={PX + PW / 2} y={PY + PH + 70} size="sm" tone="warning" wrap={380}>
          residual = actual − predicted
        </Label>
      </Place>

      {/* left at step 4: the other two assumptions */}
      <Place show={s === 4} delay={0.2}>
        <Box x={260} y={400} w={420} h={360} tone="ink" fill="surface" />
        <Label x={70} y={265} anchor="start" size="sm" weight={650}>
          Two more checks
        </Label>
        <Label x={70} y={330} anchor="start" size="sm" tone="ink" wrap={380}>
          independent errors: one row's error says nothing about the next (watch time order)
        </Label>
        <Label x={70} y={450} anchor="start" size="sm" tone="ink" wrap={380}>
          roughly bell-shaped errors: needed for trustworthy p-values and intervals
        </Label>
        <Label x={70} y={540} anchor="start" size="xs" tone="muted" wrap={380}>
          predictions can still be fine when these fail
        </Label>
      </Place>

      {/* right: three residual plots */}
      {PANELS.map((p, k) => (
        <Place key={p.title} show={resid && s >= k + 1} delay={0.2}>
          <Swimlane x={RX} y={p.y} w={RW} h={PANEL_H} title={p.title} tone={p.tone} active={s === k + 1} dim={s === 4} />
          <Arrow from={[RX + 30, p.y + 108]} to={[RX + RW - 30, p.y + 108]} tone="faint" head="none" dashed width="hair" draw={false} />
          {XS.map((x, i) => (
            <Box key={i} x={rx(x)} y={ry(p.y, p.r(x, i))} w={12} h={12} radius={6} tone="warning" fill="solid" delay={0.4 + i * 0.03} opacity={s === 4 ? 0.4 : 1} />
          ))}
        </Place>
      ))}
      <Label x={RX + RW / 2} y={705} size="xs" tone="faint" show={resid && s >= 1 && s <= 3}>
        each dot: residual (up/down) against the prediction (left to right)
      </Label>

      {/* multicollinearity */}
      <Place show={multi}>
        <Swimlane x={40} y={140} w={400} h={540} title="size and rooms move together" sub="correlation 0.99" tone="info" active={s === 5} />
        <LineChart series={[]} x={90} y={260} w={300} h={300} xDomain={[-2, 2]} yDomain={[-2, 2]} xLabel="size" yLabel="rooms" />
        {SCATTER.map(([a, b], i) => (
          <Box key={i} x={90 + ((a + 2) / 4) * 300} y={560 - ((b + 2) / 4) * 300} w={12} h={12} radius={6} tone="info" fill="solid" delay={0.3 + i * 0.03} />
        ))}
        <Swimlane x={480} y={140} w={480} h={540} title="weights after each refit" sub="true effect: 1 and 1" tone="accent" active={s >= 6} />
        <Arrow from={[510, BASE]} to={[930, BASE]} tone="faint" head="none" width="hair" draw={false} />
      </Place>
      <Sweep values={s === 6 ? [0, 0, 1, 1, 2, 2] : [0]} times={s === 6 ? [0, 0.15, 0.35, 0.55, 0.75, 1] : undefined} duration={7} delay={0.5}>
        {(v) => {
          const k = Math.round(v);
          return (
            <>
              <Place show={multi}>
                <Bar x={620} v={alongValue(SIZE_W, v)} tone="info" label="size" />
                <Bar x={820} v={alongValue(ROOMS_W, v)} tone="accent" label="rooms" />
              </Place>
              <Label x={720} y={255} size="sm" weight={650} show={multi}>
                {`resample ${'ABC'[k]}`}
              </Label>
              <Label x={720} y={690} size="xs" mono tone="success" show={multi}>
                {`prediction for a typical house: ${alongValue(PRED, v).toFixed(2)}`}
              </Label>
            </>
          );
        }}
      </Sweep>

      <Label x={500} y={720} size="sm" tone="danger" wrap={940} show={s === 6} delay={7.5}>
        weights swing, even flip sign; predictions barely move
      </Label>
      <Label x={500} y={720} size="sm" tone="success" wrap={940} show={s === 7}>
        fix: drop one, combine them, or use ridge regression
      </Label>

      <Place show={s === 8} delay={0.3}>
        <Box x={500} y={420} w={800} h={260} tone="ink" fill="surface" />
        <Label x={130} y={340} anchor="start" size="sm" weight={650}>
          Plot the residuals before trusting the model
        </Label>
        <Label x={130} y={390} anchor="start" size="sm" tone="danger">
          curve: not linear · fan: uneven spread
        </Label>
        <Label x={130} y={435} anchor="start" size="sm" tone="ink">
          plus independent, roughly bell-shaped errors
        </Label>
        <Label x={130} y={480} anchor="start" size="sm" tone="info">
          correlated features: unstable weights
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Read the residuals',
  steps: [
    { caption: 'A fitted line never passes through every point. Each gap, actual minus predicted, is a **residual**: the error the model makes on that row. Linear regression makes assumptions about these errors, and the residuals show whether they hold.', duration: 11000 },
    { caption: 'Plot each residual against the prediction. A healthy plot is a **random cloud** around zero, the same width everywhere. Nothing is left for the line to explain.', duration: 9000 },
    {
      caption: 'Here the residuals form a **U-shaped curve**: too high at both ends, too low in the middle. The real relationship bends, so the **linearity** assumption is broken. Fix: add curved features such as x², or transform a feature.',
      checkpoint: {
        prompt: 'The residuals form a clear U shape. Which assumption is broken?',
        options: ['The relationship is not a straight line', 'The errors are too small', 'There are too many rows'],
        answer: 0,
        explanation: 'A systematic curve means the model misses in a predictable way: the straight line cannot follow a bend in the data.',
      },
      duration: 12000,
    },
    { caption: 'Here the cloud **fans out**: small errors for small predictions, big ones for big predictions. The spread is not constant (statisticians call this heteroscedasticity). Averages can still be fine, but error bars and p-values become wrong. A log of the target often helps.', duration: 12000 },
    { caption: 'Two more assumptions: errors are **independent** (one row\'s error tells you nothing about the next, which breaks with time-ordered data), and roughly **bell-shaped**, which matters for p-values and confidence intervals.', duration: 11000 },
    { caption: 'A different trap: **multicollinearity**, when features move together. House size and number of rooms are almost the same information here: correlation 0.99.', duration: 9000 },
    { caption: 'Refit on three slightly different samples of houses. The weights **swing wildly**, one even turns negative, yet the prediction for a typical house stays near 2. The model cannot tell which feature deserves the credit.', duration: 12500 },
    { caption: 'So with correlated features, do not read individual weights as effects. Drop one, combine them into one feature, or use **ridge regression**, which adds a penalty that keeps weights small and stable.', duration: 10000 },
    { caption: 'Interview answer: linear regression assumes a linear relationship and independent errors with constant spread, roughly normal for inference. Check them with residual plots. Multicollinearity makes coefficients unstable but not predictions; fix it by dropping or combining features or with ridge.', duration: 12000 },
  ],
  Scene,
});
