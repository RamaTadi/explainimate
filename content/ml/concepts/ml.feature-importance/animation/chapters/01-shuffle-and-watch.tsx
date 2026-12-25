'use client';
import { Fragment } from 'react';
import { BarChart, Box, Dim, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data ink · shuffled column warning · misleading ID feature danger
 *   model score accent · importance bars info
 * Illustrative validation rows, scores and importances.
 */

const COLS = [
  { id: 'size', x: 130, vals: ['140', '75', '120', '60', '95', '160'] },
  { id: 'distance', x: 270, vals: ['0.5', '3.2', '1.1', '4.0', '2.5', '0.8'] },
  { id: 'house_id', x: 410, vals: ['8812', '1043', '5520', '3307', '9071', '2264'] },
] as const;
const LABELS = ['exp', 'cheap', 'exp', 'cheap', 'cheap', 'exp'];
const rowY = (r: number) => 250 + r * 56;
// shuffled order: position → original row
const PERM = [3, 5, 4, 0, 1, 2];
const posOf = (j: number, shuffled: boolean) => (shuffled ? PERM.indexOf(j) : j);

const IMPURITY = { size: 0.34, distance: 0.22, house_id: 0.2, rooms: 0.14, age: 0.1 };
const PERMUTATION = { size: 0.22, distance: 0.12, house_id: 0.01, rooms: 0.05, age: 0.02 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const shuffled = c.pick<string | null>({ 0: null, 4: 'size', 5: 'house_id', 6: null });
  const score = c.pick<number>({ 0: 0.88, 4: 0.66, 5: 0.87, 6: 0.88 });
  const perm = c.at(6);
  const imp = perm ? PERMUTATION : IMPURITY;
  const idTone: Tone = c.during(2, 2) ? 'danger' : 'info';

  return (
    <>
      <SceneTitle sub="which inputs does the model rely on?">Feature importance</SceneTitle>

      <Dim when={final} to={0.12}>
        {/* validation table */}
        <Label x={60} y={185} anchor="start" size="xs" tone="muted">
          validation rows (never used in training)
        </Label>
        {COLS.map((col) => {
          const isShuf = shuffled === col.id;
          return (
            <Fragment key={col.id}>
              <Label x={col.x} y={220} size="xs" mono weight={650} tone={isShuf ? 'warning' : col.id === 'house_id' && s === 2 ? 'danger' : 'muted'}>
                {col.id}
              </Label>
              {col.vals.map((v, j) => (
                <Box key={j} x={col.x} y={rowY(posOf(j, isShuf))} w={110} h={46} label={v} labelSize="sm" mono tone={isShuf ? 'warning' : 'ink'} fill={isShuf ? 'soft' : 'surface'} delay={isShuf ? 0.3 + j * 0.05 : 0} />
              ))}
            </Fragment>
          );
        })}
        <Label x={540} y={220} size="xs" mono weight={650} tone="muted">
          label
        </Label>
        {LABELS.map((v, r) => (
          <Box key={r} x={540} y={rowY(r)} w={100} h={46} label={v} labelSize="sm" mono tone="success" fill="soft" />
        ))}

        {/* model score */}
        <Meter x={60} y={640} w={530} value={score} tone={score < 0.8 ? 'danger' : 'accent'} label="model accuracy on these rows" valueLabel={score.toFixed(2)} show={c.during(3, 7)} delay={shuffled ? 1 : 0} duration={1.2} />
        <Label x={325} y={700} size="sm" tone={shuffled === 'size' ? 'danger' : 'muted'} show={shuffled !== null} delay={1.8}>
          {shuffled === 'size' ? 'drop 0.22 → size matters' : 'drop 0.01 → house_id is useless'}
        </Label>

        {/* importance bars */}
        <Label x={790} y={185} size="sm" weight={650} tone={perm ? 'accent' : 'info'} show={c.at(1)}>
          {perm ? 'permutation importance' : 'impurity importance'}
        </Label>
        <BarChart
          x={640}
          y={250}
          w={320}
          h={300}
          max={0.36}
          format={(v) => v.toFixed(2)}
          bars={(Object.keys(imp) as (keyof typeof imp)[]).map((k) => ({ label: k === 'house_id' ? 'id' : k === 'distance' ? 'dist.' : k, value: imp[k], tone: k === 'house_id' ? idTone : perm ? 'accent' : 'info' }))}
          show={c.at(1)}
        />
        <Label x={800} y={630} size="xs" tone="danger" wrap={320} show={c.during(2, 2)} delay={0.4}>
          a random ID scores like a real feature
        </Label>
        <Label x={800} y={630} size="xs" tone="muted" wrap={320} show={c.during(6, 6)} delay={0.4}>
          drop in accuracy when shuffled
        </Label>

        <Box x={800} y={665} w={330} h={90} fill="soft" tone="warning" show={c.during(7, 7)} />
        <Label x={800} y={665} size="xs" lineHeight={1.4} show={c.during(7, 7)}>
          {'correlated twins share credit\nused by the model ≠ causes'}
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Shuffle one column on new data; the score drop is its importance.
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Impurity importance is fast but favours many-valued features.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shuffle a column, watch the score',
  steps: [
    { caption: 'A random forest predicts whether a house is expensive. Which features does it actually rely on? On the left: validation rows the model never trained on.', duration: 8000 },
    { caption: '**Impurity importance**: every split reduces impurity, so credit that reduction to the feature it used. Add it up over all trees and scale to sum to 1. It comes free with training.', duration: 10000 },
    { caption: 'But look: `house_id`, a unique random number per house, scores 0.20. With many distinct values it can always find splits that fit the **training** rows by accident.', duration: 9500 },
    { caption: '**Permutation importance** uses data the model never saw. First, score the model on the validation rows: accuracy **0.88**.', duration: 7500 },
    { caption: 'Now **shuffle** the size column: the values swap between rows, everything else stays. Sizes no longer belong to their houses. Accuracy falls to **0.66**: size\'s importance is the drop, 0.22.', duration: 11000 },
    {
      caption: 'Shuffle `house_id` instead. Accuracy barely moves: 0.88 to **0.87**. The model learned nothing from it that holds on new data.',
      checkpoint: {
        prompt: 'Impurity importance gave house_id 0.20. If we shuffle house_id in the validation rows, how much will accuracy drop?',
        options: ['About 0.20', 'Almost nothing', 'More than for size'],
        answer: 1,
        explanation: 'A random ID cannot predict price on new houses. Its splits only fit the training rows, so breaking it changes almost nothing.',
      },
      duration: 9500,
    },
    { caption: 'Repeat for every feature: the **permutation importances**. Size and distance lead; the ID drops to almost zero. This is what the model relies on for new data.', duration: 9000 },
    { caption: 'Two pitfalls for both methods. **Correlated features** share credit: shuffle size and the model leans on rooms, so both look weaker. And importance shows what the model uses, not what **causes** the price.', duration: 11000 },
    { caption: 'Interview answer: impurity importance sums each feature\'s impurity reductions in training and is biased toward many-valued features. Permutation importance shuffles a column on validation data and measures the score drop.', duration: 10500 },
  ],
  Scene,
});
