'use client';
import { Arrow, Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Point } from '@/lesson';

// Plot of f(x) = x² on x ∈ [−2.5, 2.5], y ∈ [0, 6.25].
const PX = 80;
const PY = 170;
const PW = 520;
const PH = 440;
const sx = (v: number) => PX + ((v + 2.5) / 5) * PW;
const sy = (v: number) => PY + PH - (v / 6.25) * PH;
const P = (x: number, y: number): Point => [sx(x), sy(y)];

const CURVE = Array.from({ length: 51 }, (_, i) => {
  const x = -2.5 + i * 0.1;
  return [x, x * x] as const;
});
const LINE = [
  [-2.5, 0],
  [2.5, 5],
] as const;

/** Tangent segment of x² at x0, a fixed length on screen. */
function tangent(x0: number): [Point, Point] {
  const dx = PW / 5; // screen units per 1 in x
  const dy = -(PH / 6.25) * 2 * x0; // screen units per 1 in x, along the tangent
  const len = Math.hypot(dx, dy);
  const half = 120;
  const [cx, cy] = P(x0, x0 * x0);
  return [
    [cx - (dx / len) * half, cy - (dy / len) * half],
    [cx + (dx / len) * half, cy + (dy / len) * half],
  ];
}

// Contour view of f(x, y) = x² + y²: centre and one unit on screen.
const CX = 300;
const CY = 440;
const CU = 110;
const Q = (x: number, y: number): Point => [CX + x * CU, CY - y * CU];

const RX = 650;

function Scene() {
  const c = useLessonClock();
  const x0 = c.pick<number>({ 0: 1, 4: 0, 6: -1.5 });
  const slope = 2 * x0;
  const oneD = c.during(1, 6);
  const twoD = c.at(7);
  const [t0, t1] = tangent(x0);
  return (
    <>
      <SceneTitle sub="how fast the output changes for a tiny step">Slope, derivative, gradient</SceneTitle>

      {/* a straight line: one slope everywhere */}
      <LineChart series={[{ id: 'line', points: LINE, tone: 'ink' }]} x={PX} y={PY} w={PW} h={PH} xDomain={[-2.5, 2.5]} yDomain={[0, 6.25]} xLabel="x" yLabel="y" show={c.during(0, 0)} />
      <Arrow from={P(-1, 1.5)} to={P(1, 1.5)} tone="info" head="none" width="bold" label="run = 2" labelOffset={-30} show={c.during(0, 0)} />
      <Arrow from={P(1, 1.5)} to={P(1, 3.5)} tone="accent" head="none" width="bold" show={c.during(0, 0)} />
      <Label x={sx(1) + 16} y={sy(2.5)} anchor="start" size="sm" tone="accent" show={c.during(0, 0)}>
        rise = 2
      </Label>
      <Box x={RX + 150} y={300} w={300} h={90} label="slope = rise / run" sub="2 / 2 = 1, everywhere" labelSize="sm" tone="accent" fill="soft" show={c.during(0, 0)} />

      {/* a curve: the slope changes */}
      <LineChart series={[{ id: 'x2', points: CURVE, tone: 'ink' }]} x={PX} y={PY} w={PW} h={PH} xDomain={[-2.5, 2.5]} yDomain={[0, 6.25]} xLabel="x" yLabel="f(x) = x²" show={oneD} />
      <Arrow from={t0} to={t1} tone="accent" head="none" width="bold" show={c.during(3, 6) && !c.during(4, 4)} />
      <Box x={sx(x0)} y={sy(x0 * x0)} w={20} h={20} radius={10} tone="accent" fill="solid" show={oneD} />

      {/* nudging x at x = 1 */}
      <Label x={RX} y={210} anchor="start" size="sm" tone="muted" show={c.during(2, 2)}>
        nudge x = 1 by a step h
      </Label>
      <Label x={RX} y={265} anchor="start" size="sm" mono show={c.during(2, 2)}>
        {'h = 1      →  3'}
      </Label>
      <Label x={RX} y={310} anchor="start" size="sm" mono show={c.during(2, 2)} delay={0.3}>
        {'h = 0.1    →  2.1'}
      </Label>
      <Label x={RX} y={355} anchor="start" size="sm" mono tone="accent" weight={650} show={c.during(2, 2)} delay={0.6}>
        {'h = 0.001  →  2.001'}
      </Label>
      <Label x={RX} y={420} anchor="start" size="sm" tone="muted" wrap={320} show={c.during(2, 2)}>
        change in f ÷ h settles on 2
      </Label>

      {/* slope readout */}
      <Box x={RX + 150} y={300} w={300} h={100} label={`slope at x = ${x0}`} sub={`derivative 2x = ${slope}`} labelSize="sm" tone={slope === 0 ? 'success' : slope < 0 ? 'info' : 'accent'} fill="soft" glow={c.during(5, 5)} show={c.during(3, 6) && !c.during(4, 4)} />
      <Label x={RX + 150} y={410} size="sm" tone="success" weight={650} wrap={300} show={c.during(5, 5)}>
        flat: the bottom of the valley
      </Label>
      <Label x={RX + 150} y={410} size="sm" tone="info" wrap={300} show={c.during(6, 6)}>
        negative: f falls as x grows, so downhill is to the right
      </Label>

      {/* two inputs: the gradient */}
      {[0.5, 1.25, 2.5, 4].map((f, i) => {
        const r = Math.sqrt(f) * CU;
        return <Box key={f} x={CX} y={CY} w={2 * r} h={2 * r} radius={r} tone="faint" fill="none" strokeWidth="hair" show={twoD} delay={i * 0.05} />;
      })}
      <Label x={CX} y={CY + 2 * CU + 40} size="xs" tone="faint" show={twoD}>
        rings = equal height of f
      </Label>
      <Box x={Q(1, 0.5)[0]} y={Q(1, 0.5)[1]} w={20} h={20} radius={10} tone="accent" fill="solid" show={twoD} />
      <Arrow from={Q(1, 0.5)} to={Q(2, 1)} tone="danger" width="bold" label="uphill" show={twoD} />
      <Arrow from={Q(1, 0.5)} to={Q(0.2, 0.1)} tone="success" width="bold" label="downhill" labelOffset={40} show={c.at(8)} />
      <Label x={RX} y={220} anchor="start" size="sm" mono show={twoD}>
        f(x, y) = x² + y²
      </Label>
      <Label x={RX} y={280} anchor="start" size="sm" mono tone="danger" weight={650} show={twoD}>
        gradient = [2, 1]
      </Label>
      <Label x={RX} y={320} anchor="start" size="xs" tone="muted" show={twoD}>
        at the point (1, 0.5)
      </Label>
      <Label x={RX} y={370} anchor="start" size="sm" tone="muted" wrap={320} show={twoD}>
        one slope per input, as a vector
      </Label>
      <Box x={RX + 150} y={450} w={300} h={90} label="step against it" sub="that lowers f fastest" labelSize="sm" tone="success" fill="soft" glow={c.during(8, 8)} show={c.at(8)} />
    </>
  );
}

export default defineChapter({
  title: 'Tangents, and which way is downhill',
  steps: [
    { caption: 'For a straight line, the **slope** is rise over run: how much `y` goes up for each step right. Here it is 2 / 2 = 1, the same everywhere on the line.' },
    { caption: 'A curve like `f(x) = x²` is steep in some places and flat in others. So we ask for the slope **at one point**.' },
    { caption: 'Nudge `x = 1` by a small step `h` and divide the change in `f` by `h`. As the step shrinks, the answer settles on **2**.', duration: 9000 },
    { caption: 'That limit is the **derivative**: the slope of the line that just touches the curve at that point (the tangent). At `x = 1` it is 2: a tiny step right raises `f` about twice as much.', duration: 9000 },
    {
      caption: 'Move the point to the bottom of the curve, `x = 0`.',
      checkpoint: {
        prompt: 'What is the slope of x² at x = 0?',
        options: ['0', '1', '−2'],
        answer: 0,
        explanation: 'The derivative of x² is 2x, and 2 × 0 = 0: the tangent is flat.',
      },
    },
    { caption: 'The slope is **0**: the tangent is flat. For `x²` the derivative is `2x`, and it is zero exactly at the bottom of the valley.', duration: 7000 },
    { caption: 'At `x = −1.5` the slope is −3. Negative means `f` falls as `x` grows. The sign tells you **which way is downhill**, and the size tells you how steep.' },
    { caption: 'With two inputs, `f(x, y) = x² + y²`, there is one slope per input. Together they form a vector, the **gradient**: here [2, 1]. It points in the direction of steepest climb.', duration: 9000 },
    { caption: 'Training a model works the same way: the error is the height, and the model takes a small step **against** the gradient, downhill. Repeating that is gradient descent.', duration: 8000 },
    { caption: 'The interview line: a derivative is the slope at a point, how fast the output changes for a tiny change in the input. The gradient collects one such slope per input; it points uphill, so training steps the opposite way.' },
  ],
  Scene,
});
