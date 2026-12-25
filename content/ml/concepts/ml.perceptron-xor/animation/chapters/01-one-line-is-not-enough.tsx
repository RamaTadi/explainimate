'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   output 1 success · output 0 danger · a perceptron's line warning
 *   hidden neuron h1 (OR) info · hidden neuron h2 (AND) accent · failed attempts faint
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// plot of the unit square, domain −0.5..1.5 on both axes
const PX = 110;
const PY = 200;
const PS = 380;
const sx = (v: number) => PX + ((v + 0.5) / 2) * PS;
const sy = (v: number) => PY + PS - ((v + 0.5) / 2) * PS;
const P = (a: number, b: number): Point => [sx(a), sy(b)];

const step = (z: number) => (z >= 0 ? 1 : 0);
const INPUTS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
] as const;
const AND = INPUTS.map(([a, b]) => step(a + b - 1.5));
const XOR = INPUTS.map(([a, b]) => (a + b === 1 ? 1 : 0));
const H1 = INPUTS.map(([a, b]) => step(a + b - 0.5)); // OR
const H2 = INPUTS.map(([a, b]) => step(a + b - 1.5)); // AND
const OUT = INPUTS.map((_, i) => step(H1[i]! - H2[i]! - 0.5)); // = XOR

// boundary lines, clipped to the plot
const LINE_AND: [Point, Point] = [P(0, 1.5), P(1.5, 0)]; // x1 + x2 = 1.5
const LINE_OR: [Point, Point] = [P(-0.5, 1), P(1, -0.5)]; // x1 + x2 = 0.5
// three failed single-line attempts at XOR (each leaves ≥ 1 point wrong)
const TRIES: { a: Point; b: Point; note: string; at: Point }[] = [
  { a: P(0.5, -0.5), b: P(0.5, 1.5), note: '2 wrong', at: P(0.5, -0.64) },
  { a: P(-0.5, 1), b: P(1, -0.5), note: '1 wrong', at: P(-0.45, 1.18) },
  { a: P(-0.5, 0), b: P(1, 1.5), note: '1 wrong', at: P(1.25, 1.3) },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 6;
  const labels = s <= 1 ? AND : s <= 3 ? XOR : OUT;
  const tone = (v: number): Tone => (v ? 'success' : 'danger');
  const net = s >= 5 && !final;
  const N = { x1: [600, 300], x2: [600, 500], h1: [760, 300], h2: [760, 500], o: [910, 400] } as const;
  return (
    <>
      <SceneTitle sub="one neuron draws one straight line">Perceptron and XOR</SceneTitle>

      <Place show={!final}>
        <LineChart series={[]} x={PX} y={PY} w={PS} h={PS} xDomain={[-0.5, 1.5]} yDomain={[-0.5, 1.5]} xLabel="input x1" yLabel="input x2" draw={false} />
        {INPUTS.map(([a, b], i) => (
          <Box key={`p${i}`} x={sx(a)} y={sy(b)} w={44} h={44} radius={22} fill="solid" tone={tone(labels[i]!)} label={String(labels[i])} labelSize="sm" />
        ))}
        <Label x={PX + PS / 2} y={PY + PS + 70} size="sm" weight={650} tone={s <= 1 ? 'warning' : 'accent'}>
          {s <= 1 ? 'AND' : 'XOR: 1 when exactly one input is 1'}
        </Label>
      </Place>

      <Arrow from={LINE_AND[0]} to={LINE_AND[1]} head="none" tone="warning" width="bold" show={s === 1} delay={0.4} />
      <Label x={sx(1.25)} y={sy(0.6)} anchor="start" size="xs" tone="warning" show={s === 1} delay={1}>
        z = 0
      </Label>

      {TRIES.map((t, i) => (
        <Place key={`try${i}`} show={s === 3}>
          <Arrow from={t.a} to={t.b} head="none" tone="faint" dashed width="base" delay={0.5 + i * 1.6} />
          <Label x={t.at[0]} y={t.at[1]} size="xs" tone="danger" delay={1.1 + i * 1.6}>
            {t.note}
          </Label>
        </Place>
      ))}

      <Arrow from={LINE_OR[0]} to={LINE_OR[1]} head="none" tone="info" width="bold" show={s >= 4 && !final} delay={0.3} />
      <Arrow from={LINE_AND[0]} to={LINE_AND[1]} head="none" tone="accent" width="bold" show={s >= 4 && !final} delay={1} />
      <Label x={sx(-0.45)} y={sy(1.25)} anchor="start" size="xs" tone="info" show={s >= 4 && !final} delay={0.6}>
        h1: OR line
      </Label>
      <Label x={sx(1.0)} y={sy(1.45)} anchor="start" size="xs" tone="accent" show={s >= 4 && !final} delay={1.3}>
        h2: AND line
      </Label>

      {/* right panel: rule and truth table */}
      <Swimlane x={540} y={150} w={430} h={520} title={s <= 1 ? 'a perceptron' : s <= 3 ? 'one perceptron?' : 'two hidden neurons'} tone={s >= 4 ? 'info' : 'warning'} show={!final} />
      <Place show={s <= 3}>
        <Label x={755} y={250} size="sm" mono tone="warning">
          {s <= 1 ? 'z = x1 + x2 − 1.5' : 'z = w1·x1 + w2·x2 + b'}
        </Label>
        <Label x={755} y={300} size="sm" mono>
          output = 1 if z ≥ 0, else 0
        </Label>
        <Table
          x={590}
          y={350}
          columns={['x1', 'x2', s <= 1 ? 'AND' : 'XOR']}
          colW={[100, 100, 130]}
          rowH={52}
          rows={INPUTS.map(([a, b], i) => [a, b, s <= 1 ? AND[i]! : XOR[i]!])}
          highlightRows={s <= 1 ? { 3: 'success' } : { 1: 'success', 2: 'success' }}
        />
      </Place>
      <Place show={s === 4}>
        <Label x={755} y={260} size="sm" mono tone="info">
          h1 = step(x1 + x2 − 0.5)
        </Label>
        <Label x={755} y={310} size="sm" mono tone="accent">
          h2 = step(x1 + x2 − 1.5)
        </Label>
        <Label x={755} y={380} size="sm" mono tone="success">
          out = step(h1 − h2 − 0.5)
        </Label>
        <Label x={755} y={470} size="sm" wrap={380} tone="muted">
          out is 1 when OR is on and AND is off: the band between the lines
        </Label>
      </Place>

      {/* step 5: the little network */}
      <Place show={net}>
        {(['x1', 'x2'] as const).map((i) =>
          (['h1', 'h2'] as const).map((h) => <Arrow key={i + h} from={N[i]} to={N[h]} trim={38} tone="muted" width="hair" />),
        )}
        <Arrow from={N.h1} to={N.o} trim={38} tone="info" />
        <Arrow from={N.h2} to={N.o} trim={38} tone="accent" />
        <Box x={N.x1[0]} y={N.x1[1]} w={70} h={70} radius={35} label="x1" tone="ink" />
        <Box x={N.x2[0]} y={N.x2[1]} w={70} h={70} radius={35} label="x2" tone="ink" />
        <Box x={N.h1[0]} y={N.h1[1]} w={70} h={70} radius={35} label="h1" tone="info" fill="soft" />
        <Box x={N.h2[0]} y={N.h2[1]} w={70} h={70} radius={35} label="h2" tone="accent" fill="soft" />
        <Box x={N.o[0]} y={N.o[1]} w={70} h={70} radius={35} label="out" labelSize="sm" tone="success" fill="soft" glow />
        <Label x={600} y={600} size="xs" tone="muted">
          input
        </Label>
        <Label x={760} y={600} size="xs" tone="info">
          hidden layer
        </Label>
        <Label x={910} y={600} size="xs" tone="success">
          output
        </Label>
      </Place>
      {s === 5 && <Travel key="sig1" path={[N.x1, N.h1, N.o]} delay={0.4} duration={2} label="1" tone="info" absorb />}
      {s === 5 && <Travel key="sig2" path={[N.x2, N.h2, N.o]} delay={0.4} duration={2} label="0" tone="accent" absorb />}

      <Place show={final} delay={0.2}>
        <Box x={500} y={400} w={820} h={300} tone="ink" fill="surface" />
        <Label x={130} y={300} anchor="start" size="sm" weight={650}>
          Why one neuron is not enough
        </Label>
        <Label x={130} y={360} anchor="start" size="sm" tone="warning" wrap={740}>
          A perceptron outputs step(w·x + b): one straight boundary.
        </Label>
        <Label x={130} y={420} anchor="start" size="sm" tone="danger" wrap={740}>
          XOR’s classes sit on opposite diagonals: no line splits them.
        </Label>
        <Label x={130} y={480} anchor="start" size="sm" tone="success" wrap={740}>
          A hidden layer draws several lines; the next neuron combines them.
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One line is not enough',
  steps: [
    { caption: 'A **perceptron** is a neuron with a **step** activation: it computes z = w·x + b and outputs 1 if z ≥ 0, else 0. Here are the four possible inputs when x1 and x2 are each 0 or 1, coloured by the answer for **AND**.', duration: 10500 },
    { caption: 'Weights 1 and 1 with bias −1.5 solve AND. The points where z = 0 form a **straight line**: (1, 1) lands on the 1 side, the other three on the 0 side. One neuron, one line.', duration: 10000 },
    { caption: 'Now **XOR** (exclusive or): 1 when exactly one input is 1. The two 1s sit on one diagonal of the square, the two 0s on the other.', duration: 8500 },
    {
      caption: 'Try any straight line. A vertical one gets two points wrong; slanted ones still leave a point on the wrong side. **No single line separates XOR**, so no choice of weights lets one perceptron learn it.',
      checkpoint: {
        prompt: 'Can some choice of weights and bias let ONE perceptron get all four XOR points right?',
        options: ['Yes, with the right weights', 'No, its boundary is one straight line', 'Only with more training'],
        answer: 1,
        explanation: 'A perceptron’s boundary is always one straight line, and XOR’s 1s and 0s sit on opposite diagonals, so any line misplaces at least one point.',
      },
      duration: 12000,
    },
    { caption: 'Use **two** neurons. h1 draws the OR line, h2 the AND line. A third neuron outputs 1 when OR is on and AND is off: exactly the band between the lines, which is XOR.', duration: 11500 },
    { caption: 'Wired up, x1 and x2 feed both hidden neurons, and their outputs feed the output neuron. The middle neurons form a **hidden layer**: neither input nor final output. Each draws a line; the next layer combines them.', duration: 11000 },
    { caption: 'Interview answer: a perceptron is one neuron with a step activation, so its boundary is a single straight line. XOR is not linearly separable, so it needs a hidden layer whose neurons’ lines are combined by the next layer.', duration: 10000 },
  ],
  Scene,
});
