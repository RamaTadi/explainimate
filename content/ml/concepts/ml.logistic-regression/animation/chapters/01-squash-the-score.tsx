'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   students who passed success · students who failed danger
 *   the linear score z info · the sigmoid and its probability accent · the decision boundary warning
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const sig = (z: number) => 1 / (1 + Math.exp(-z));
const score = (h: number) => 1.5 * h - 6; // illustrative trained weights: boundary at 4 hours
const FAIL = [0.5, 1, 1.5, 2, 2.5, 3.5, 4.5];
const PASS = [3, 4.2, 5, 5.5, 6, 6.5, 7.5];
const lsLine = (h: number) => 0.1835 * h - 0.1974; // least-squares straight line on the 0/1 labels

// left plot: hours 0..8 → probability −0.4..1.4
const PX = 90;
const PY = 210;
const PW = 410;
const PH = 380;
const sx = (h: number) => PX + (h / 8) * PW;
const sy = (p: number) => PY + PH - ((p + 0.4) / 1.8) * PH;
const HOURS = Array.from({ length: 81 }, (_, i) => i * 0.1);

// right plot: the sigmoid, z −6..6 → p 0..1
const QX = 620;
const QY = 260;
const QW = 300;
const QH = 240;
const qx = (z: number) => QX + ((z + 6) / 12) * QW;
const qy = (p: number) => QY + QH - p * QH;
const SIG = Array.from({ length: 61 }, (_, i) => {
  const z = -6 + i * 0.2;
  return [z, sig(z)] as const;
});

// 2D: hours (0..8) and sleep (3..10); z = 1.2·hours + 0.8·sleep − 9.6
const PTS2 = [
  [1.5, 5, 0], [2, 7, 0], [2.5, 4.5, 0], [3, 6, 0], [1, 6.5, 0], [3.5, 5, 0],
  [4.5, 7.5, 1], [5, 6.5, 1], [5.5, 8, 1], [6.5, 7, 1], [6, 5.5, 1], [4, 8.5, 1],
] as const;
const tx = (h: number) => PX + (h / 8) * PW;
const ty = (s: number) => PY + PH - ((s - 3) / 7) * PH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const oneD = s <= 4;
  const twoD = s === 5 || s === 6;
  const card = s === 7;
  return (
    <>
      <SceneTitle sub="a linear score, squashed into a probability">Logistic regression</SceneTitle>

      {/* left: one feature */}
      <Swimlane x={40} y={130} w={520} h={560} title={twoD ? 'two features: hours and sleep' : 'passed (1) or failed (0)?'} tone="muted" show={!card} />
      <Place show={oneD}>
        <LineChart series={[]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, 8]} yDomain={[-0.4, 1.4]} xLabel="hours studied" />
        <Arrow from={[PX, sy(0)]} to={[PX + PW, sy(0)]} tone="faint" head="none" dashed width="hair" draw={false} />
        <Arrow from={[PX, sy(1)]} to={[PX + PW, sy(1)]} tone="faint" head="none" dashed width="hair" draw={false} />
        <Label x={PX - 14} y={sy(0)} anchor="end" size="xs" tone="faint">
          0
        </Label>
        <Label x={PX - 14} y={sy(1)} anchor="end" size="xs" tone="faint">
          1
        </Label>
        {FAIL.map((h) => (
          <Box key={`f${h}`} x={sx(h)} y={sy(0)} w={18} h={18} radius={9} tone="danger" fill="solid" />
        ))}
        {PASS.map((h) => (
          <Box key={`p${h}`} x={sx(h)} y={sy(1)} w={18} h={18} radius={9} tone="success" fill="solid" />
        ))}
      </Place>
      <Sweep values={s >= 3 ? (s === 3 ? [0, 1] : [1]) : [0]} duration={2.6} delay={0.8}>
        {(v) => (
          <LineChart
            series={[{ id: 'model', points: HOURS.map((h) => [h, lsLine(h) + (sig(score(h)) - lsLine(h)) * v] as const), tone: v > 0.5 ? 'accent' : 'info' }]}
            x={PX}
            y={PY}
            w={PW}
            h={PH}
            xDomain={[0, 8]}
            yDomain={[-0.4, 1.4]}
            draw={false}
            show={s >= 1 && oneD}
          />
        )}
      </Sweep>
      <Label x={sx(0.3)} y={sy(-0.2) - 34} anchor="start" size="xs" tone="danger" show={s === 1} delay={0.6}>
        −0.20 at 0 h
      </Label>
      <Label x={sx(7.8)} y={sy(1.27) - 26} anchor="end" size="xs" tone="danger" show={s === 1} delay={0.6}>
        1.27 at 8 h
      </Label>
      <Arrow from={[sx(4), PY + 10]} to={[sx(4), PY + PH]} tone="warning" head="none" dashed width="base" show={s === 4} delay={0.6} />
      <Label x={sx(4) + 10} y={PY + 20} anchor="start" size="xs" tone="warning" weight={650} show={s === 4} delay={0.6}>
        p = 0.5 at 4 h
      </Label>

      {/* left: two features and a boundary line */}
      <Place show={twoD}>
        <LineChart series={[]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, 8]} yDomain={[3, 10]} xLabel="hours studied" yLabel="hours of sleep" />
        <Arrow from={[tx(1.33), ty(10)]} to={[tx(6), ty(3)]} tone="warning" head="none" width="bold" delay={0.8} />
        {PTS2.map(([h, sl, y], i) => (
          <Box key={i} x={tx(h)} y={ty(sl)} w={18} h={18} radius={9} tone={y ? 'success' : 'danger'} fill="solid" delay={0.1 + i * 0.04} />
        ))}
        <Label x={tx(6.3)} y={ty(3.6)} anchor="start" size="xs" tone="warning" weight={650} delay={1.2}>
          z = 0
        </Label>
      </Place>

      {/* right: the score and the sigmoid */}
      <Swimlane x={580} y={130} w={380} h={560} title="score → probability" sub={twoD ? 'one score from two features' : 'z = 1.5 × hours − 6'} tone="accent" active={s >= 2 && s <= 4} show={!card && s >= 2} />
      <Place show={s >= 2 && oneD}>
        <LineChart series={[{ id: 'sig', points: SIG, tone: 'accent' }]} x={QX} y={QY} w={QW} h={QH} xDomain={[-6, 6]} yDomain={[0, 1]} xLabel="score z" yLabel="probability p" />
        <Label x={QX + QW / 2} y={QY + QH + 70} size="sm" mono tone="accent">
          p = 1 / (1 + e^−z)
        </Label>
      </Place>
      {s === 2 && <Travel key="z5" path={[[qx(score(5)), qy(0)], [qx(score(5)), qy(sig(1.5))], [QX, qy(sig(1.5))]]} delay={0.8} duration={2.2} label="5 h" tone="info" />}
      <Label x={QX + QW / 2} y={QY + QH + 120} size="sm" mono tone="accent" show={s === 2} delay={3}>
        z = 1.5 → p = 0.82
      </Label>
      <Box x={qx(0)} y={qy(0.5)} w={20} h={20} radius={10} tone="warning" fill="solid" glow glowTone="warning" show={s === 4} delay={0.3} />
      <Label x={QX + QW / 2} y={QY + QH + 120} size="sm" mono tone="warning" show={s === 4} delay={0.3}>
        z = 0 → p = 0.5
      </Label>
      <Place show={twoD}>
        <Label x={770} y={255} size="sm" mono tone="info">
          {'z = 1.2·hours\n+ 0.8·sleep − 9.6'}
        </Label>
        <Label x={770} y={340} size="sm" tone="muted" wrap={330}>
          on the line: z = 0, p = 0.5
        </Label>
        <Label x={770} y={400} size="sm" tone="success" wrap={330}>
          far on the pass side: p near 1
        </Label>
        <Label x={770} y={460} size="sm" tone="danger" wrap={330}>
          far on the fail side: p near 0
        </Label>
      </Place>
      <Place show={s === 6} delay={0.3}>
        <Box x={770} y={590} w={330} h={110} tone="accent" fill="soft" />
        <Label x={770} y={570} size="sm" weight={650}>
          trained by minimizing log loss
        </Label>
        <Label x={770} y={610} size="xs" tone="muted" wrap={300}>
          not squared error; next lesson
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={260} tone="ink" fill="surface" />
        <Label x={130} y={340} anchor="start" size="sm" weight={650}>
          Logistic regression, in three moves
        </Label>
        <Label x={130} y={390} anchor="start" size="sm" mono tone="info">
          1. linear score  z = w·x + b
        </Label>
        <Label x={130} y={435} anchor="start" size="sm" mono tone="accent">
          2. sigmoid  p = 1 / (1 + e^−z)
        </Label>
        <Label x={130} y={480} anchor="start" size="sm" mono tone="warning">
          3. predict yes when p ≥ 0.5, i.e. z ≥ 0
        </Label>
      </Place>

      <Label x={500} y={720} size="sm" tone="muted" wrap={940} show={s === 0}>
        we want the probability of passing, a number between 0 and 1
      </Label>
      <Label x={500} y={720} size="sm" tone="danger" wrap={940} show={s === 1}>
        a straight line runs below 0 and above 1: not a probability
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Squash the score',
  steps: [
    { caption: 'Fourteen students: hours studied, and whether they **passed (1)** or **failed (0)**. We want a model that says how likely a new student is to pass: a **probability**, between 0 and 1.', duration: 9000 },
    { caption: 'Fit ordinary linear regression to the 0s and 1s and you get a straight line. It predicts **−0.20** at 0 hours and **1.27** at 8 hours. Those cannot be probabilities.', duration: 9000 },
    { caption: 'Logistic regression keeps the linear part: a **score** z = 1.5 × hours − 6, any number at all. Then it feeds z through the **sigmoid**, an S-shaped curve that squashes any number into 0 to 1. For 5 hours, z = 1.5 and p = **0.82**.', duration: 12000 },
    { caption: 'Apply that to every number of hours and the straight line becomes an **S-curve**. Few hours: near 0. Many hours: near 1. In between it rises smoothly.', duration: 9000 },
    {
      caption: 'Predict "pass" when p ≥ 0.5. The sigmoid gives exactly 0.5 when z = 0, here at **4 hours**. That cut-off is the **decision boundary**.',
      checkpoint: {
        prompt: 'A student\'s score is z = 0. What probability does the sigmoid give?',
        options: ['0.5', '0', '1'],
        answer: 0,
        explanation: '1 / (1 + e^0) = 1 / 2 = 0.5. Positive scores give more than 0.5, negative scores less.',
      },
      duration: 10000,
    },
    { caption: 'With two features, hours and sleep, the score is z = 1.2·hours + 0.8·sleep − 9.6. The boundary z = 0 is a **straight line** splitting the two clouds; the further a student sits from it, the more confident the probability.', duration: 11500 },
    { caption: 'Why "regression" if it classifies? It predicts a **number**, the probability, from a linear score; the yes/no only comes from the threshold. It is trained by minimizing **log loss**, not squared error.', duration: 10000 },
    { caption: 'Interview answer: logistic regression computes a linear score of the features and passes it through the sigmoid to get a probability between 0 and 1. A threshold, usually 0.5, turns it into a class, which gives a straight-line decision boundary.', duration: 10500 },
  ],
  Scene,
});
