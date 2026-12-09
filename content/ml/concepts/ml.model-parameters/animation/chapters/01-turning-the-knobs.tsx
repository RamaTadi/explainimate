'use client';
import { Arrow, Box, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Point } from '@/lesson';

// Plot: size (100 m²) on x ∈ [0, 6], price (thousands) on y ∈ [0, 450].
const PX = 90;
const PY = 170;
const PW = 480;
const PH = 440;
const P = (x: number, y: number): Point => [PX + (x / 6) * PW, PY + PH - (y / 450) * PH];

const HOUSES = [
  [1, 150],
  [2, 200],
  [3, 270],
  [4, 310],
  [5, 370],
] as const;

// Parameter settings, step by step; the last is the least-squares best fit.
const FRAMES: Record<number, { w: number; b: number }> = {
  0: { w: 0, b: 260 },
  2: { w: 30, b: 120 },
  3: { w: 50, b: 100 },
  5: { w: 55, b: 95 },
};

const avgMiss = (w: number, b: number) => HOUSES.reduce((s, [x, y]) => s + Math.abs(w * x + b - y), 0) / HOUSES.length;

const RX = 620;

function Scene() {
  const c = useLessonClock();
  const { w, b } = c.pick(FRAMES);
  const model = c.at(1);
  const miss = avgMiss(w, b);
  const best = c.at(5);
  return (
    <>
      <SceneTitle sub="a model is a formula with knobs; learning turns them">Parameters and learning</SceneTitle>

      {/* axes */}
      <Arrow from={P(0, 0)} to={P(6.2, 0)} tone="faint" width="hair" draw={false} />
      <Arrow from={P(0, 0)} to={P(0, 460)} tone="faint" width="hair" draw={false} />
      <Label x={P(6, 0)[0]} y={P(0, 0)[1] + 50} anchor="end" size="xs" tone="faint">
        size (100 m²)
      </Label>
      <Label x={PX} y={PY - 24} anchor="start" size="xs" tone="faint">
        price (thousands)
      </Label>
      {[1, 2, 3, 4, 5].map((n) => (
        <Label key={n} x={P(n, 0)[0]} y={P(0, 0)[1] + 18} size="xs" tone="faint" mono>
          {String(n)}
        </Label>
      ))}

      {/* the line the model draws */}
      <Arrow from={P(0, b)} to={P(6, 6 * w + b)} tone={best ? 'success' : 'accent'} head="none" width="bold" show={model} />

      {/* misses: vertical gaps between each house and the line */}
      {HOUSES.map(([x, y]) => (
        <Arrow key={`m${x}`} from={P(x, y)} to={P(x, w * x + b)} tone="danger" head="none" width="base" dashed show={c.during(1, 5)} />
      ))}

      {/* houses */}
      {HOUSES.map(([x, y]) => (
        <Box key={x} x={P(x, y)[0]} y={P(x, y)[1]} w={20} h={20} radius={10} tone="ink" fill="solid" />
      ))}

      {/* prediction for a new house */}
      <Arrow from={P(3.5, 0)} to={P(3.5, 55 * 3.5 + 95)} tone="info" dashed head="none" width="hair" show={c.during(6, 6)} />
      <Box x={P(3.5, 287.5)[0]} y={P(3.5, 287.5)[1]} w={24} h={24} radius={12} tone="info" fill="solid" glow show={c.during(6, 6)} />

      {/* right panel: the formula and its knobs */}
      <Label x={RX} y={200} anchor="start" size="sm" mono show={model}>
        price = w × size + b
      </Label>
      <Box x={RX + 80} y={300} w={160} h={90} label={`w = ${w}`} sub="slope" mono labelSize="md" tone={best ? 'success' : 'accent'} fill="soft" glow={c.during(2, 3)} show={model} />
      <Box x={RX + 260} y={300} w={160} h={90} label={`b = ${b}`} sub="intercept" mono labelSize="md" tone={best ? 'success' : 'accent'} fill="soft" glow={c.during(2, 3)} show={model} />
      <Label x={RX} y={385} anchor="start" size="xs" tone="faint" wrap={340} show={model}>
        the parameters: numbers the model can adjust
      </Label>
      <Counter x={RX + 170} y={480} value={miss} format={(v) => v.toFixed(0)} size="xl" tone={best ? 'success' : 'danger'} label="AVERAGE MISS (THOUSANDS)" show={c.during(1, 5)} />

      <Box x={RX + 170} y={600} w={340} h={80} label="best fit: w = 55, b = 95" labelSize="sm" tone="success" fill="soft" show={c.during(5, 5)} />
      <Box x={RX + 170} y={500} w={340} h={100} label="size 3.5 → 287.5" sub="55 × 3.5 + 95, a prediction" mono labelSize="sm" tone="info" fill="soft" show={c.during(6, 6)} />
      <Box x={RX + 170} y={500} w={340} h={110} label="millions of knobs" sub="same idea in a neural network" labelSize="sm" tone="accent" fill="soft" show={c.at(7)} />
    </>
  );
}

export default defineChapter({
  title: 'Turning the knobs',
  steps: [
    { caption: 'Five houses: size on the horizontal axis, price on the vertical. We want a rule that predicts the price of a house we have not seen.' },
    { caption: 'A simple **model** is a straight line: price = w × size + b. The numbers `w` (slope) and `b` (intercept) are its **parameters**, the knobs it can turn. Right now the line is flat and misses by 68 on average.', duration: 9000 },
    { caption: 'Turn the knobs: `w = 30`, `b = 120`. The line tilts towards the houses and the average miss drops to 50.' },
    { caption: 'Turn them again: `w = 50`, `b = 100`. The misses shrink to 10 on average.' },
    {
      caption: 'Notice what changed between these pictures: not the formula, not the data, only two numbers.',
      checkpoint: {
        prompt: 'So what does it mean for this model to "learn"?',
        options: ['Adjust w and b to make the misses on the examples smaller', 'Memorise the five houses exactly', 'Write a new formula for each house'],
        answer: 0,
        explanation: 'Learning means searching for the parameter values that make the model\'s errors on the examples as small as possible.',
      },
    },
    { caption: 'The best setting here is `w = 55`, `b = 95`, missing by only 4 on average. **Learning** is exactly this: adjusting the parameters to reduce the error on the examples. A training algorithm does it automatically.', duration: 10000 },
    { caption: 'Now the model can **predict**: a house of size 3.5 gets 55 × 3.5 + 95 = 287.5 thousand. The learned parameters are the model\'s knowledge.' },
    { caption: 'Bigger models work the same way. A neural network may have millions of parameters, but learning is still: adjust the knobs so the predictions match the examples better.' },
    { caption: 'The interview line: a model is a formula with adjustable numbers called parameters. Learning means finding the parameter values that minimise the error on training examples; the trained parameters are then used to predict new cases.' },
  ],
  Scene,
});
