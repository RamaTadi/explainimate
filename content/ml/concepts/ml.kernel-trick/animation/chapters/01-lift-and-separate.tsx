'use client';
import { Arrow, Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class A points info · class B points warning
 *   the separating boundary and its street accent · a failed cut danger · the knobs (C, gamma) success
 */

type Cls = 'A' | 'B';
const TONE: Record<Cls, Tone> = { A: 'info', B: 'warning' };

/* ── part 1: 1D points lifted onto a parabola ── */
const ONE_D: { x: number; cls: Cls }[] = [
  { x: -3, cls: 'A' }, { x: -2.4, cls: 'A' }, { x: 2.2, cls: 'A' }, { x: 3, cls: 'A' },
  { x: -1.2, cls: 'B' }, { x: -0.5, cls: 'B' }, { x: 0.4, cls: 'B' }, { x: 1.1, cls: 'B' },
];
const CX = 90;
const CY = 200;
const CW = 480;
const CH = 420;
const sx = (x: number) => CX + ((x + 3.5) / 7) * CW;
const sy = (v: number) => CY + CH - (v / 10) * CH;
const PARA = Array.from({ length: 57 }, (_, i) => {
  const x = -3.16 + i * 0.113;
  return [x, x * x] as const;
});
const CUT = 3.14; // halfway between the highest B (1.44) and the lowest A (4.84)
const ROOT = Math.sqrt(CUT);
const LIFT: Record<number, number[]> = { 0: [0], 2: [0, 1], 3: [1], 4: [1, 0], 5: [0] };

/* ── part 2: 2D data, soft margin and gamma ── */
const U = 42;
const sp = (x: number, y: number): Point => [90 + x * U, 640 - y * U];
const SOFT: { x: number; y: number; cls: Cls }[] = [
  ...[[1.5, 2], [2.5, 1.2], [1.2, 3.5], [3, 3], [2.2, 4.6], [3.8, 1.8]].map(([x, y]) => ({ x: x!, y: y!, cls: 'A' as Cls })),
  ...[[6.5, 6], [7.5, 5], [6, 8], [8, 7.5], [8.2, 4], [5.4, 6.6], [3.4, 4.0]].map(([x, y]) => ({ x: x!, y: y!, cls: 'B' as Cls })),
];
// soft-margin linear SVM solved offline by brute-force search: normal angle (deg), offset, half-width
const LOW_C = { th: 29.8, b: 6.08, m: 1.885 };
const HIGH_C = { th: 29.7, b: 4.564, m: 0.371 };
const RING: { x: number; y: number; cls: Cls }[] = [
  ...[[5, 5], [3.8, 6], [6.2, 4], [6, 6.3], [4, 3.9]].map(([x, y]) => ({ x: x!, y: y!, cls: 'B' as Cls })),
  ...[[2, 2], [8, 2], [2, 8], [8, 8], [5, 1.5], [5, 8.6], [1.5, 5], [8.6, 5.2], [7.4, 6.9], [2.8, 6.8]].map(([x, y]) => ({ x: x!, y: y!, cls: 'A' as Cls })),
];

function seg(l: { th: number }, c: number): [Point, Point] {
  const nx = Math.cos((l.th * Math.PI) / 180);
  const ny = Math.sin((l.th * Math.PI) / 180);
  const p0 = [nx * c, ny * c];
  const d = [-ny, nx];
  let lo = -1e9;
  let hi = 1e9;
  for (const k of [0, 1] as const) {
    const t1 = (0 - p0[k]!) / d[k]!;
    const t2 = (10 - p0[k]!) / d[k]!;
    lo = Math.max(lo, Math.min(t1, t2));
    hi = Math.min(hi, Math.max(t1, t2));
  }
  return [sp(p0[0]! + d[0]! * lo, p0[1]! + d[1]! * lo), sp(p0[0]! + d[0]! * hi, p0[1]! + d[1]! * hi)];
}

const RX = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part1 = s <= 4;
  const soft = c.during(6, 7);
  const gamma = c.during(8, 9);
  const street = s === 6 ? LOW_C : HIGH_C;
  return (
    <>
      <SceneTitle sub="separate in a bigger space, then tune how tight to fit">Kernels, C and gamma</SceneTitle>

      {/* part 1 */}
      <Arrow from={[CX, sy(0)]} to={[CX + CW, sy(0)]} tone="faint" head="none" draw={false} show={part1 && s < 2} />
      <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[-3.5, 3.5]} yDomain={[0, 10]} xLabel="x →" yLabel="new feature x²" series={[{ id: 'p', points: PARA, tone: 'muted', dashed: true }]} show={s >= 2 && s <= 4} />
      <Arrow from={[sx(1.65), sy(0) - 120]} to={[sx(1.65), sy(0) + 30]} tone="danger" head="none" dashed width="bold" show={s === 1} delay={0.4} />
      <Arrow from={[CX, sy(CUT)]} to={[CX + CW, sy(CUT)]} tone="accent" head="none" width="bold" show={s === 3 || s === 4} delay={0.4} />
      <Arrow from={[CX, sy(1.44)]} to={[CX + CW, sy(1.44)]} tone="accent" head="none" dashed width="hair" show={s === 3} delay={0.8} />
      <Arrow from={[CX, sy(4.84)]} to={[CX + CW, sy(4.84)]} tone="accent" head="none" dashed width="hair" show={s === 3} delay={0.8} />
      {[-ROOT, ROOT].map((r) => (
        <Arrow key={r} from={[sx(r), sy(CUT)]} to={[sx(r), sy(0) + 30]} tone="accent" head="none" dashed width="bold" show={s === 4} delay={1.6} />
      ))}
      <Sweep values={c.pick(LIFT)} duration={2.2} delay={0.6} show={part1}>
        {(f) => (
          <>
            {ONE_D.map((p) => (
              <Box key={p.x} x={sx(p.x)} y={sy(f * p.x * p.x)} w={24} h={24} radius={12} tone={TONE[p.cls]} fill="solid" />
            ))}
          </>
        )}
      </Sweep>
      <Label x={sx(0)} y={sy(0) + 60} size="sm" mono tone="accent" show={s === 4} delay={2}>{`B where |x| < ${ROOT.toFixed(2)}`}</Label>

      {/* part 2: soft margin */}
      <Place show={soft || gamma}>
        <Arrow from={sp(0, 0)} to={sp(10, 0)} tone="faint" head="none" draw={false} />
        <Arrow from={sp(0, 0)} to={sp(0, 10)} tone="faint" head="none" draw={false} />
      </Place>
      {soft && (
        <>
          <Arrow from={seg(street, street.b)[0]} to={seg(street, street.b)[1]} tone="accent" head="none" width="bold" />
          <Arrow from={seg(street, street.b - street.m)[0]} to={seg(street, street.b - street.m)[1]} tone="accent" head="none" dashed width="hair" delay={0.3} />
          <Arrow from={seg(street, street.b + street.m)[0]} to={seg(street, street.b + street.m)[1]} tone="accent" head="none" dashed width="hair" delay={0.3} />
        </>
      )}
      {SOFT.map((p) => (
        <Box key={`s${p.x}`} x={sp(p.x, p.y)[0]} y={sp(p.x, p.y)[1]} w={24} h={24} radius={12} tone={TONE[p.cls]} fill="solid" show={soft} glow={p.x === 3.4} glowTone="warning" />
      ))}
      <Label x={sp(3.4, 4)[0] + 20} y={sp(3.4, 4)[1] - 24} anchor="start" size="xs" tone="warning" show={soft}>outlier</Label>

      {/* part 2: gamma */}
      {RING.filter((p) => p.cls === 'B').map((p) => (
        <Box key={`g${p.x}`} x={sp(p.x, p.y)[0]} y={sp(p.x, p.y)[1]} w={1.4 * U} h={1.4 * U} radius={1000} tone="accent" fill="soft" dashed show={s === 9} />
      ))}
      <Box x={sp(5, 5.05)[0]} y={sp(5, 5.05)[1]} w={2 * 2.1 * U} h={2 * 2.1 * U} radius={1000} tone="accent" fill="soft" dashed show={s === 8} />
      {RING.map((p) => (
        <Box key={`r${p.x},${p.y}`} x={sp(p.x, p.y)[0]} y={sp(p.x, p.y)[1]} w={24} h={24} radius={12} tone={TONE[p.cls]} fill="solid" show={gamma} />
      ))}

      {/* right panel */}
      <Label x={RX} y={250} anchor="start" size="sm" tone="muted" wrap={380} show={s === 0}>
        Class B sits between two groups of class A on one line.
      </Label>
      <Label x={RX} y={250} anchor="start" size="sm" tone="danger" wrap={380} show={s === 1} delay={0.6}>
        One cut leaves the left A points on the wrong side.
      </Label>
      <Label x={RX} y={250} anchor="start" size="sm" mono show={s >= 2 && s <= 3}>new feature: x²</Label>
      <Label x={RX} y={310} anchor="start" size="sm" tone="muted" wrap={380} show={s === 2} delay={2.6}>
        B lands low (≤ 1.44), A lands high (≥ 4.84).
      </Label>
      <Label x={RX} y={310} anchor="start" size="sm" tone="accent" wrap={380} show={s === 3} delay={0.6}>
        A flat line at x² = 3.14 separates them.
      </Label>
      <Label x={RX} y={250} anchor="start" size="sm" tone="accent" wrap={380} show={s === 4} delay={2}>
        Back on the line: a straight cut up there is a curved boundary down here.
      </Label>

      <Place show={s === 5} delay={0.2}>
        <Box x={500} y={420} w={820} h={380} tone="ink" fill="surface" />
        <Label x={130} y={290} anchor="start" size="sm" weight={650}>An SVM only ever needs dot products of pairs.</Label>
        <Label x={130} y={350} anchor="start" size="sm" mono tone="accent">x² · z² = (x · z)²</Label>
        <Label x={130} y={400} anchor="start" size="sm" tone="muted" wrap={740}>
          a kernel: the dot product in the bigger space, computed from the originals
        </Label>
        <Label x={130} y={480} anchor="start" size="sm" mono tone="accent">RBF: K(x, z) = exp(−gamma × ‖x − z‖²)</Label>
        <Label x={130} y={530} anchor="start" size="sm" tone="muted" wrap={740}>
          a similarity score, like infinitely many features
        </Label>
      </Place>

      <Meter x={RX} y={300} w={340} value={s === 6 ? 0.15 : 0.95} tone="success" label="C: cost of each violation" valueLabel={s === 6 ? 'small' : 'large'} show={soft} />
      <Label x={RX} y={400} anchor="start" size="sm" tone="muted" wrap={360} show={s === 6} delay={0.6}>
        Wide street. The outlier is allowed on the wrong side.
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" tone="warning" wrap={360} show={s === 7} delay={0.6}>
        Narrow street, bent to fit one outlier: risk of overfitting.
      </Label>
      <Meter x={RX} y={300} w={340} value={s === 8 ? 0.15 : 0.95} tone="success" label="gamma: reach of each point" valueLabel={s === 8 ? 'small' : 'large'} show={gamma} />
      <Label x={RX} y={400} anchor="start" size="sm" tone="muted" wrap={360} show={s === 8} delay={0.6}>
        Far reach: one smooth region around the B cluster.
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" tone="warning" wrap={360} show={s === 9} delay={0.6}>
        Tiny reach: a bubble around each B point. Overfits.
      </Label>
      <Label x={RX} y={480} anchor="start" size="xs" tone="faint" wrap={360} show={gamma}>
        sketch of the RBF boundary shape
      </Label>
      <Label x={500} y={400} size="sm" wrap={760} show={s === 10}>
        Tune C and gamma together with cross-validation, on scaled features.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lift, separate, tune',
  steps: [
    { caption: 'Some data cannot be split by a straight line. Here every point has one feature, x. Class B sits in the middle and class A on both sides.', duration: 8000 },
    { caption: 'On a line, a linear boundary is a single cut. Wherever we put it, some class A points end up on the wrong side.', duration: 7500 },
    { caption: 'Add a second feature: x². Every point lifts onto a parabola. The B points, near zero, stay low; the A points, far from zero, rise high.', duration: 9500 },
    { caption: 'Now a **flat line** at height 3.14 separates the classes, with an empty street around it. In the bigger space, the data is linearly separable.', duration: 8500 },
    { caption: 'Drop the points back onto the original line. The flat cut becomes **two** cuts, at −1.77 and 1.77: a curved boundary in the original space.', duration: 9000 },
    { caption: 'The **kernel trick**: an SVM only needs dot products between pairs of points. A kernel computes the dot product in the bigger space straight from the originals, such as (x · z)² here. The **RBF kernel** is a similarity score worth infinitely many features.', duration: 12500 },
    {
      caption: 'Real classes overlap. A **soft margin** lets points into the street or across it, at a cost of **C** per unit of violation. With small C the street stays wide and one outlier is simply misclassified.',
      duration: 10500,
    },
    { caption: 'With large C, errors are expensive, so the street squeezes and shifts until the outlier is on its correct side. A narrow street bent around one point tends to **overfit**.', checkpoint: { prompt: 'You raise C a lot. What happens to the street?', options: ['It gets wider', 'It narrows to fit the outlier', 'Nothing changes'], answer: 1, explanation: 'Large C makes every violation expensive, so the SVM squeezes the street until even the outlier is on its correct side.', }, duration: 9000 },
    { caption: 'With the RBF kernel, **gamma** sets how far each training point\'s influence reaches. Small gamma: far reach, so the boundary is one smooth region around the B cluster.', duration: 9000 },
    { caption: 'Large gamma: each point only influences a tiny bubble around itself. The boundary wraps around individual points: perfect on training data, poor on new data.', duration: 8500 },
    { caption: 'Interview answer: kernels let an SVM draw a straight boundary in a bigger feature space using only dot products from the original points. C trades margin width for training errors; gamma sets how local the RBF kernel is. High values of either overfit.', duration: 11500 },
  ],
  Scene,
});
