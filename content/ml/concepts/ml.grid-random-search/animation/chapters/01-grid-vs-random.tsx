'use client';
import { Box, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   grid trials info · random trials warning · score landscape success (brighter = better)
 *   best trial accent glow
 * Illustrative score surface: only hyperparameter A matters, B barely does.
 * Every dot = one setting, scored by its average cross-validation score.
 */

const score = (a: number, b: number) => 0.7 + 0.18 * Math.exp(-(((a - 0.34) / 0.12) ** 2)) + 0.01 * b;
const G = [0.17, 0.5, 0.83];
const GRID = G.flatMap((a) => G.map((b) => [a, b] as const));
const RAND = [
  [0.07, 0.62], [0.22, 0.15], [0.29, 0.83], [0.41, 0.41], [0.48, 0.71], [0.58, 0.27], [0.69, 0.92], [0.81, 0.08], [0.93, 0.52],
] as const;
const best = (pts: readonly (readonly [number, number])[]) => pts.reduce((m, p) => (score(p[0], p[1]) > score(m[0], m[1]) ? p : m));
const GB = best(GRID);
const RB = best(RAND);
const STRIPS = 23;

const PX = 150;
const PW = 460;
const PY = 600;
const PH = 420;
const px = (a: number) => PX + a * PW;
const py = (b: number) => PY - b * PH;
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const plot = s <= 4;
  const land = s >= 2 && s <= 4;
  const gridOn = s >= 1 && s <= 4;
  const randOn = s >= 3 && s <= 4;

  return (
    <>
      <SceneTitle sub="same budget of 9 trials, very different coverage">Grid search vs random search</SceneTitle>

      {/* the search space */}
      <Box x={PX + PW / 2} y={PY - PH / 2} w={PW} h={PH} radius={4} fill="none" tone="faint" strokeWidth="hair" show={plot} />
      {Array.from({ length: STRIPS }, (_, i) => {
        const a = (i + 0.5) / STRIPS;
        return <Box key={i} x={px(a)} y={PY - PH / 2} w={PW / STRIPS} h={PH} radius={0} fill="solid" tone="success" strokeWidth="hair" opacity={0.06 + 0.5 * ((score(a, 0) - 0.7) / 0.18)} show={land} delay={i * 0.02} />;
      })}
      <Label x={PX} y={158} anchor="start" size="xs" tone="muted" show={plot}>
        ↑ hyperparameter B (barely matters)
      </Label>
      <Label x={PX + PW} y={PY + 98} anchor="end" size="xs" tone="muted" show={plot}>
        hyperparameter A (matters a lot) →
      </Label>

      {/* grid trials and their shadows on the A axis */}
      <Dim when={randOn} to={0.35}>
        {GRID.map(([a, b], i) => (
          <Box key={`g${i}`} x={px(a)} y={py(b)} w={24} h={24} radius={12} fill="solid" tone="info" show={gridOn} delay={0.1 + i * 0.1} glow={s === 2 && a === GB[0] && b === GB[1]} />
        ))}
        {G.map((a) => (
          <Box key={`gt${a}`} x={px(a)} y={PY + 18} w={8} h={26} radius={3} fill="solid" tone="info" show={s >= 2 && s <= 4} delay={0.6} />
        ))}
      </Dim>
      {RAND.map(([a, b], i) => (
        <Box key={`r${i}`} x={px(a)} y={py(b)} w={24} h={24} radius={12} fill="solid" tone="warning" show={randOn} delay={0.1 + i * 0.12} glow={a === RB[0] && b === RB[1]} />
      ))}
      {RAND.map(([a]) => (
        <Box key={`rt${a}`} x={px(a)} y={PY + 46} w={8} h={26} radius={3} fill="solid" tone="warning" show={randOn} delay={1.3} />
      ))}

      {/* readouts */}
      <Label x={RX} y={230} anchor="start" size="sm" weight={650} tone="info" show={gridOn}>
        grid: 3 × 3 = 9 trials
      </Label>
      <Label x={RX} y={270} anchor="start" size="sm" tone="muted" show={s >= 2 && s <= 4} delay={0.6}>
        distinct A values: 3
      </Label>
      <Label x={RX} y={310} anchor="start" size="sm" mono tone="info" show={s >= 2 && s <= 4} delay={0.9}>
        {`best ${score(GB[0], GB[1]).toFixed(2)}`}
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" weight={650} tone="warning" show={randOn}>
        random: 9 trials
      </Label>
      <Label x={RX} y={440} anchor="start" size="sm" tone="muted" show={randOn} delay={1.3}>
        distinct A values: 9
      </Label>
      <Label x={RX} y={480} anchor="start" size="sm" mono tone="warning" show={randOn} delay={1.6}>
        {`best ${score(RB[0], RB[1]).toFixed(2)}`}
      </Label>
      <Label x={RX} y={570} anchor="start" size="sm" tone="success" wrap={290} show={s === 2} delay={0.9}>
        brighter = better score; the peak sits between grid lines
      </Label>
      <Label x={RX} y={570} anchor="start" size="sm" tone="accent" wrap={290} show={s === 4}>
        grid repeats each A value 3 times
      </Label>

      {/* step 5: cost */}
      <Box x={500} y={300} w={820} h={130} fill="soft" tone="info" show={s === 5} />
      <Label x={500} y={300} size="sm" wrap={760} show={s === 5}>
        grid, 5 values × 4 hyperparameters = 625 settings × 5 folds = 3,125 trainings
      </Label>
      <Box x={500} y={470} w={820} h={130} fill="soft" tone="warning" show={s === 5} delay={0.4} />
      <Label x={500} y={470} size="sm" wrap={760} show={s === 5} delay={0.4}>
        random: you choose the budget, then narrow the ranges around the best and search again
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={760} show={s === 5} delay={0.8}>
        winner → retrain on all training data → test set once
      </Label>

      <Box x={500} y={380} w={820} h={190} fill="soft" tone="accent" show={final} />
      <Label x={500} y={340} size="md" wrap={760} show={final}>
        Score each setting with cross-validation; keep the best
      </Label>
      <Label x={500} y={425} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Random search covers the axis that matters with many more distinct values.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nine trials, two ways',
  steps: [
    { caption: 'A **hyperparameter** is a setting you pick before training, such as the learning rate. Tuning = try settings, score each with **cross-validation**, keep the best. Here are two hyperparameters, A and B, and a budget of 9 trials.', duration: 11000 },
    { caption: '**Grid search** tries every combination of a short list: 3 values of A × 3 values of B = 9 trials, in a neat lattice.', duration: 7500 },
    { caption: 'Now reveal the true score surface: brighter is better. Only **A** matters. Look at the marks under the axis: the grid tried just **3 distinct values of A**, and all of them miss the bright band. Best score 0.74.', duration: 11500 },
    {
      caption: '**Random search** with the same 9 trials samples A and B at random. Every trial lands on a **different** value of A, so one falls inside the bright band. Best score 0.86.',
      checkpoint: {
        prompt: 'Nine random trials sample A and B at random. How many distinct values of A do they try?',
        options: ['3, like the grid', '9, one per trial', 'It depends on B'],
        answer: 1,
        explanation: 'Each random trial draws its own value of A, so 9 trials give 9 distinct A values, while the 3 × 3 grid repeats each of its 3 A values three times.',
      },
      duration: 11000,
    },
    { caption: 'That is the whole argument. In most models only a few hyperparameters matter much. The grid spends two thirds of its budget repeating the same A values with different B values; random search spends every trial on a new A value.', duration: 11000 },
    { caption: 'Grid search also explodes: 5 values for 4 hyperparameters is 625 settings, 3,125 trainings with 5-fold cross-validation. Random search lets you fix the budget, then narrow the ranges around the best and search again. Finally retrain the winner and check the test set once.', duration: 13000 },
    { caption: 'Interview answer: tune by scoring settings with cross-validation and keeping the best. With the same budget, random search usually beats grid search, because only a few hyperparameters matter and random trials try many more distinct values of each.', duration: 10500 },
  ],
  Scene,
});
