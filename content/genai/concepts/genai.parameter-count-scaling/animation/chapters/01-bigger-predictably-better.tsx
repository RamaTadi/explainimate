'use client';
import { Box, Counter, Label, LineChart, Meter, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   parameters (model size) accent · data (tokens) info · compute warning
 *   measured loss curve accent · forecast success · the floor muted
 * Loss curve is illustrative: loss = 1.69 + 406.4 / N^0.34 (a published-style fit, enough data at every size).
 */

const lossAt = (lg: number) => 1.69 + 406.4 / Math.pow(10, lg * 0.34);
const pts = (a: number, b: number) => Array.from({ length: Math.round((b - a) * 10) + 1 }, (_, i) => a + i * 0.1).map((lg) => [lg, lossAt(lg)] as const);
const ALL = pts(7, 11);
const SMALL = pts(7, 9);
const BIG = pts(9, 11);
const FLOOR = [[7, 1.69], [11, 1.69]] as const;

const PX = 140;
const PY = 200;
const PW = 560;
const PH = 380;
const px = (lg: number) => PX + ((lg - 7) / 4) * PW;
const TICKS = [
  [7, '10M'],
  [8, '100M'],
  [9, '1B'],
  [10, '10B'],
  [11, '100B'],
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="what 7B means, and how loss falls as models grow">Parameters and scaling laws</SceneTitle>

      {/* step 0–1: what 7B means */}
      <Place show={s <= 1}>
        <Label x={500} y={250} size="hero" weight={700} tone="accent">7B</Label>
        <Counter x={500} y={380} value={7_000_000_000} size="xl" tone="accent" label="PARAMETERS: LEARNED WEIGHTS" />
      </Place>
      <Place show={s === 1}>
        <Box x={250} y={540} w={260} h={70} label="embedding table" labelSize="sm" tone="ink" fill="surface" delay={0.2} />
        <Box x={500} y={540} w={200} h={70} label="attention" sub="every block" labelSize="sm" tone="accent" fill="soft" delay={0.4} />
        <Box x={730} y={540} w={220} h={70} label="feed-forward" sub="every block" labelSize="sm" tone="accent" fill="soft" delay={0.6} />
        <Meter x={200} y={660} w={600} value={1} tone="accent" label="memory for the weights" valueLabel="7B × 2 bytes ≈ 14 GB" duration={1.4} delay={1} />
      </Place>

      {/* step 2: three knobs */}
      <Place show={s === 2}>
        <Box x={200} y={360} w={240} h={150} label="N" sub="parameters (size)" labelSize="xl" tone="accent" fill="soft" delay={0.1} />
        <Box x={500} y={360} w={240} h={150} label="D" sub="training tokens (data)" labelSize="xl" tone="info" fill="soft" delay={0.4} />
        <Box x={800} y={360} w={240} h={150} label="C" sub="training compute" labelSize="xl" tone="warning" fill="soft" delay={0.7} />
        <Label x={500} y={540} size="sm" tone="muted" wrap={760} delay={1.1}>loss = how wrong next-token guesses are on unseen text (lower is better)</Label>
      </Place>

      {/* step 3–5: the curve */}
      <Place show={chart}>
        <LineChart
          x={PX}
          y={PY}
          w={PW}
          h={PH}
          xDomain={[7, 11]}
          yDomain={[1.5, 3.5]}
          yLabel="test loss (illustrative)"
          series={
            s === 5
              ? [
                  { id: 'floor', points: FLOOR, tone: 'faint', dashed: true },
                  { id: 'small', points: SMALL, tone: 'accent', label: 'small runs' },
                  { id: 'big', points: BIG, tone: 'success', dashed: true, label: 'forecast' },
                ]
              : s === 4
                ? [
                    { id: 'floor', points: FLOOR, tone: 'faint', dashed: true, label: 'floor' },
                    { id: 'all', points: ALL, tone: 'accent' },
                  ]
                : [{ id: 'all', points: ALL, tone: 'accent' }]
          }
        />
        {TICKS.map(([lg, t]) => (
          <Label key={t} x={px(lg)} y={PY + PH + 30} size="xs" mono tone="muted">{t}</Label>
        ))}
        <Label x={PX + PW / 2} y={PY + PH + 70} size="xs" tone="faint">parameters (log scale: each step is 10×)</Label>
      </Place>
      <Place show={s === 4}>
        <Label x={850} y={300} size="sm" tone="accent" wrap={240} delay={0.6}>each 10× cuts the gap to the floor by a similar fraction</Label>
        <Label x={850} y={460} size="sm" tone="info" wrap={240} delay={1.2}>same shape for data and compute</Label>
      </Place>
      <Label x={850} y={380} size="sm" tone="success" wrap={240} show={s === 5} delay={0.8}>fit on cheap small runs, predict the big one before paying</Label>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Parameters and scaling laws</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="accent">7B = about 7 billion learned weights (~14 GB at 2 bytes)</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="info">loss falls as a smooth power law in N, D and C</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="muted">each 10× gives a similar fractional gain: diminishing returns</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="success">small runs forecast big ones; grow all knobs together</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Bigger, predictably better',
  steps: [
    { caption: 'A **"7B" model** has about 7 billion **parameters**. A parameter is one learned number, a weight, that training adjusts. The B simply means billion.', duration: 9500 },
    { caption: 'The weights live in the embedding table and in every block\'s attention and feed-forward layers. Stored as 16-bit numbers, 2 bytes each, 7 billion of them need about **14 GB** of memory just to hold.', duration: 12000 },
    { caption: 'Quality depends on three knobs: **N**, the number of parameters; **D**, the training data in tokens; and **C**, the compute, the total arithmetic of training, which grows with N × D. We measure quality with the **loss**: lower is better.', duration: 13000 },
    {
      caption: 'Train models from 10 million to 100 billion parameters, each with enough data, and plot their loss with size on a **log scale**. The points fall on a smooth, predictable curve: a **power law**. (Numbers are illustrative.)',
      checkpoint: {
        prompt: 'You train models of 10M, 100M, 1B, 10B and 100B parameters with plenty of data. What does their loss look like against size on a log scale?',
        options: ['Random: size barely matters', 'A smooth, predictable downward curve', 'Flat, then a sudden drop at 10B'],
        answer: 1,
        explanation: 'This is the scaling-law finding: loss falls smoothly and predictably with size, data and compute.',
      },
      duration: 13000,
    },
    { caption: 'Each 10× in size cuts the remaining gap to a **floor** by a similar fraction, so the absolute gains shrink: **diminishing returns**. The floor exists because some of the next token is simply unpredictable. Data and compute show the same shape, if no other knob is the bottleneck.', duration: 14000 },
    { caption: 'This is why scaling laws matter. Teams fit the curve on **small, cheap runs** and **forecast** the loss of a run 100× bigger before paying for it. Caveats: lower loss does not mean every skill improves smoothly, and bigger models cost more to run.', duration: 13500 },
    { caption: 'Interview answer: "7B" means about 7 billion learned weights. Scaling laws show loss falls smoothly, as a power law, when parameters, data and compute grow together, so each 10× gives a similar fractional gain and small runs can predict large ones.', duration: 12500 },
  ],
  Scene,
});
