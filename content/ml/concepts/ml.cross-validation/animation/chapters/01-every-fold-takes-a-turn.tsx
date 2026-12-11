'use client';
import { Fragment } from 'react';
import { Box, Dim, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training fold info · validation fold accent · score in flight / result success · test set warning
 * Fold scores are illustrative.
 */

const K = 5;
const SCORES = [0.82, 0.79, 0.85, 0.8, 0.84];
const MEAN = SCORES.reduce((a, b) => a + b, 0) / K;
const SPREAD = Math.sqrt(SCORES.reduce((a, s) => a + (s - MEAN) ** 2, 0) / K);
const X0 = 170;
const BW = 120;
const GAP = 8;
const fx = (f: number) => X0 + f * (BW + GAP) + BW / 2;
const ry = (r: number) => 230 + r * 78;
const SX = 900;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const grid = c.during(1, 4);
  const rounds = s <= 1 ? 0 : s === 2 ? 1 : K;

  return (
    <>
      <SceneTitle sub="every part of the data gets a turn as the validation set">k-fold cross-validation</SceneTitle>

      {/* step 0: one split, one score, decided by luck */}
      {[0, 1].map((i) => (
        <Fragment key={`split-${i}`}>
          <Label x={150} y={270 + i * 120} anchor="end" size="sm" tone="muted" show={s === 0} delay={i * 0.5}>
            {i === 0 ? 'split A' : 'split B'}
          </Label>
          <Box x={i === 0 ? X0 + 255 : X0 + 383} y={270 + i * 120} w={510} h={60} fill="soft" tone="info" label="train" labelSize="sm" show={s === 0} delay={i * 0.5} />
          <Box x={i === 0 ? X0 + 580 : X0 + 60} y={270 + i * 120} w={120} h={60} fill="soft" tone="accent" label="validate" labelSize="sm" show={s === 0} delay={i * 0.5} />
          <Label x={SX} y={270 + i * 120} size="md" mono tone="success" show={s === 0} delay={0.4 + i * 0.5}>
            {i === 0 ? '0.85' : '0.79'}
          </Label>
        </Fragment>
      ))}
      <Label x={500} y={560} size="sm" tone="danger" wrap={800} show={s === 0} delay={1.2}>
        same model, same data, two random cuts: which score is right?
      </Label>

      {/* the k x k grid of folds */}
      <Dim when={c.during(4, 4)} to={0.45}>
        {Array.from({ length: K }, (_, r) =>
          Array.from({ length: K }, (_, f) => {
            const active = r < rounds;
            const val = active && f === r;
            return (
              <Box
                key={`${r}-${f}`}
                x={fx(f)}
                y={ry(r)}
                w={BW}
                h={56}
                fill="soft"
                tone={!active ? 'muted' : val ? 'accent' : 'info'}
                label={r === 0 && !active ? `fold ${f + 1}` : val ? 'validate' : active ? 'train' : undefined}
                labelSize="sm"
                show={grid && (r === 0 || active)}
                delay={r === 0 ? f * 0.08 : 0.2 + (r - 1) * 0.9}
              />
            );
          }),
        )}
        {Array.from({ length: K }, (_, r) => (
          <Label key={`round-${r}`} x={X0 - 22} y={ry(r)} anchor="end" size="sm" tone="muted" show={grid && r < rounds} delay={r === 0 ? 0 : 0.2 + (r - 1) * 0.9}>
            {`round ${r + 1}`}
          </Label>
        ))}
      </Dim>
      {Array.from({ length: K }, (_, r) => (
        <Travel
          key={`score-${r}`}
          path={[[fx(r), ry(r)], [SX, ry(r)]]}
          label={SCORES[r]!.toFixed(2)}
          tone="success"
          duration={0.9}
          delay={r === 0 ? 0.8 : 1 + (r - 1) * 0.9}
          show={grid && r < rounds}
        />
      ))}
      <Box x={SX} y={ry(2)} w={130} h={5 * 78 + 10} fill="none" tone="success" dashed show={c.during(4, 4)} />
      <Label x={965} y={ry(4) + 90} anchor="end" size="md" mono weight={650} tone="success" show={c.during(4, 4)} delay={0.3}>
        {`avg ${MEAN.toFixed(2)} ± ${SPREAD.toFixed(2)}`}
      </Label>
      <Label x={X0 - 60} y={ry(4) + 90} anchor="start" size="sm" tone="accent" wrap={480} show={c.during(4, 4)} delay={0.6}>
        every row validated once, trained on 4 times
      </Label>

      {/* step 5: compare, then retrain the winner */}
      <Meter x={330} y={240} w={440} value={0.82} tone="success" label="model A" valueLabel="0.82 ± 0.02" show={c.during(5, 6)} />
      <Meter x={330} y={320} w={440} value={0.8} tone="muted" label="model B" valueLabel="0.80 ± 0.04" show={c.during(5, 6)} delay={0.3} />
      <Box x={460} y={460} w={640} h={70} fill="soft" tone="info" label="final model A: trained on ALL training data" labelSize="sm" show={c.during(5, 6)} delay={0.9} glow={s === 5} />
      <Box x={880} y={460} w={150} h={70} fill="none" dashed tone="warning" label="test set" labelSize="sm" show={c.during(5, 6)} delay={1.2} />
      <Label x={880} y={525} size="xs" tone="warning" show={c.during(5, 6)} delay={1.2}>
        scored once, at the end
      </Label>

      {/* step 6: the cost */}
      {Array.from({ length: K }, (_, i) => (
        <Box key={`m-${i}`} x={210 + i * 110} y={630} w={90} h={56} fill="soft" tone="muted" label={`fit ${i + 1}`} labelSize="sm" show={c.during(6, 6)} delay={i * 0.12} />
      ))}
      <Label x={760} y={630} anchor="start" size="sm" tone="muted" wrap={220} show={c.during(6, 6)} delay={0.7}>
        k = 5 → 5 trainings
      </Label>

      <Box x={500} y={380} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={345} size="md" wrap={760} show={final}>
        k folds, k trainings, each fold validated once
      </Label>
      <Label x={500} y={425} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Average the scores, compare models, then retrain the winner on everything.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every fold takes a turn',
  steps: [
    { caption: 'One validation split gives one score, and that score depends on **which rows** happened to land in validation. Two random cuts of the same data give 0.85 and 0.79. Which do you believe?', duration: 9500 },
    { caption: '**k-fold cross-validation** cuts the training data into k equal parts called **folds**. Here k = 5.', duration: 6500 },
    { caption: 'Round 1: fold 1 is held out as the validation set. Train a model on folds 2 to 5, then score it on fold 1.', duration: 8000 },
    {
      caption: 'Each round holds out the **next** fold and trains a fresh model on the other four. After five rounds, every fold has been the validation set exactly once.',
      checkpoint: {
        prompt: 'In 5-fold cross-validation, how many models are trained to get the cross-validated score?',
        options: ['1', '5', '25'],
        answer: 1,
        explanation: 'One model per round, and each of the 5 folds takes one turn as the validation set.',
      },
      duration: 10500,
    },
    { caption: 'Average the five scores: about **0.82**, with a spread of about 0.02. Every row was used for validation once and for training four times, so this number depends far less on luck than one split.', duration: 10500 },
    { caption: 'Use the averages to **compare** models or settings: A wins. Then train A once more on **all** the training data; the five fold models were only for measuring. The test set stays outside the loop and is scored once at the end.', duration: 11500 },
    { caption: 'The price: k trainings instead of one. k = 5 or 10 is common. On a very large dataset one validation split is already stable, so plain validation is often enough.', duration: 8500 },
    { caption: 'Interview answer: k-fold cross-validation trains k times, each time holding out a different fold, and averages the scores. Every row is validated once, so the estimate is steadier than one split, at k times the cost.', duration: 10000 },
  ],
  Scene,
});
