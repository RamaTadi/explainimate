'use client';
import { Fragment } from 'react';
import { Box, Label, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal transactions muted · fraud danger · flagged region / cut-off accent
 *   good outcome success · the weight being changed warning
 * Illustrative data: 1,000 transactions, 10 fraud, binned by one risk feature.
 * The "model" flags every bin at or right of the cut-off; errors are computed below.
 */

const NORMAL = [230, 220, 180, 140, 100, 60, 35, 15, 7, 3];
const FRAUD = [0, 0, 0, 0, 1, 1, 2, 2, 2, 2];
const NF = FRAUD.reduce((a, b) => a + b, 0);
const NN = NORMAL.reduce((a, b) => a + b, 0);
const W = NN / NF; // "balanced" weight for each fraud row

const stats = (t: number, w: number) => {
  const fp = NORMAL.slice(t).reduce((a, b) => a + b, 0);
  const fn = FRAUD.slice(0, t).reduce((a, b) => a + b, 0);
  return { fp, fn, tp: NF - fn, cost: fp + w * fn };
};
const bestCut = (w: number) => Array.from({ length: 11 }, (_, t) => t).reduce((b, t) => (stats(t, w).cost < stats(b, w).cost ? t : b));
const T_PLAIN = bestCut(1); // = 10: flag nothing
const T_WEIGHTED = bestCut(W); // = 5

const BX = 110;
const BW = 60;
const BASE = 450;
const bx = (i: number) => BX + i * BW + BW / 2;
const RX = 760;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const plot = s <= 4;
  const t = c.pick({ 0: -1, 1: T_PLAIN, 2: 5, 3: T_WEIGHTED });
  const w = s >= 3 ? W : 1;
  const st = t >= 0 ? stats(t, w) : null;
  const lineX = BX + Math.max(0, t) * BW;

  return (
    <>
      <SceneTitle sub="when 1% of rows is the class you care about">Imbalanced classes</SceneTitle>

      {/* flagged region */}
      <Box x={(lineX + BX + 10 * BW) / 2 + 2} y={430} w={Math.max(4, BX + 10 * BW - lineX)} h={280} radius={4} fill="soft" tone="accent" strokeWidth="hair" show={plot && t >= 0 && t < 10} />
      <Box x={lineX} y={430} w={6} h={290} radius={3} fill="solid" tone={s === 2 ? 'muted' : 'accent'} dashed={s === 2} show={plot && t >= 0} glow={s === 3} />
      <Label x={lineX + (t >= 10 ? 8 : 0)} y={275} anchor={t >= 10 ? 'end' : 'middle'} size="xs" tone="accent" show={plot && t >= 0}>
        {t >= 10 ? 'cut-off: flag nothing' : 'cut-off'}
      </Label>

      {/* normal histogram and fraud dots */}
      {NORMAL.map((n, i) => (
        <Fragment key={i}>
          <Box x={bx(i)} y={BASE - (n * 0.6) / 2} w={BW - 10} h={Math.max(2, n * 0.6)} radius={4} fill="soft" tone="muted" show={plot} delay={i * 0.04} />
          {Array.from({ length: FRAUD[i]! }, (_, k) => (
            <Box key={k} x={bx(i)} y={500 + k * 30} w={22} h={22} radius={11} fill="solid" tone="danger" show={plot} delay={0.6 + i * 0.04} glow={s === 3 && i >= T_WEIGHTED} glowTone="success" />
          ))}
        </Fragment>
      ))}
      <Label x={BX - 10} y={BASE - 60} anchor="end" size="xs" tone="muted" show={plot}>
        normal
      </Label>
      <Label x={BX - 10} y={515} anchor="end" size="xs" tone="danger" show={plot}>
        fraud
      </Label>
      <Label x={BX + 300} y={600} size="xs" tone="muted" show={plot}>
        risk feature (illustrative) →
      </Label>
      <Label x={BX + 300} y={650} size="sm" tone="muted" show={s === 0}>
        {`${NN} normal · ${NF} fraud (1%)`}
      </Label>

      {/* readouts */}
      {st && plot && (
        <>
          <Label x={RX} y={200} anchor="start" size="sm" tone={st.tp > 0 ? 'success' : 'danger'} weight={650}>
            {`fraud caught: ${st.tp} / ${NF}`}
          </Label>
          <Label x={RX} y={240} anchor="start" size="sm" tone="muted">
            {`false alarms: ${st.fp}`}
          </Label>
          <Label x={RX} y={280} anchor="start" size="sm" tone="muted">
            {`accuracy: ${(((NN - st.fp + st.tp) / (NN + NF)) * 100).toFixed(0)}%`}
          </Label>
          <Label x={RX} y={330} anchor="start" size="sm" mono tone={s === 3 ? 'warning' : 'ink'} wrap={230}>
            {s >= 3 ? `cost: ${st.cost}` : `mistakes: ${st.fp + st.fn}`}
          </Label>
        </>
      )}
      <Label x={RX} y={400} anchor="start" size="xs" tone="danger" wrap={220} show={s === 2}>
        vs 10 mistakes when flagging nothing
      </Label>

      {/* the loss balance */}
      <Meter x={RX} y={470} w={210} value={1} tone="muted" label="normal weight" valueLabel={String(NN)} show={s >= 1 && s <= 3} />
      <Meter x={RX} y={540} w={210} value={s >= 3 ? 1 : NF / NN} tone={s >= 3 ? 'warning' : 'danger'} label="fraud weight" valueLabel={String(s >= 3 ? NF * W : NF)} show={s >= 1 && s <= 3} />

      {/* step 4: measure */}
      <Label x={RX} y={470} anchor="start" size="sm" tone="success" wrap={230} show={s === 4}>
        recall 90% · precision 7%
      </Label>
      <Label x={RX} y={540} anchor="start" size="xs" tone="muted" wrap={220} show={s === 4}>
        tune weight and threshold on validation data
      </Label>

      {/* step 5: the toolbox */}
      {[
        ['class weights', 'rare rows count more in the loss'],
        ['oversample', 'copy rare rows (training only)'],
        ['undersample', 'drop some common rows (training only)'],
        ['SMOTE', 'make synthetic rare rows between neighbours'],
        ['threshold', 'pick the cut-off from precision and recall'],
      ].map(([k, v], i) => (
        <Fragment key={k}>
          <Box x={240} y={200 + i * 95} w={260} h={70} fill="soft" tone={i === 0 ? 'warning' : 'info'} label={k} labelSize="sm" show={s === 5} delay={i * 0.15} />
          <Label x={400} y={200 + i * 95} anchor="start" size="sm" wrap={520} show={s === 5} delay={i * 0.15}>
            {v}
          </Label>
        </Fragment>
      ))}

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        Accuracy lies when one class is rare
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Measure precision and recall, make the rare class count more, tune the threshold.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Weights tilt the loss',
  steps: [
    { caption: '1,000 transactions, sorted by one risk feature. Grey bars are normal transactions, red dots are the **10 fraud** cases: just 1%. A simple model flags everything to the right of a cut-off.', duration: 9500 },
    { caption: 'Train it to make the fewest mistakes and the best cut-off is... **flag nothing**. 990 of 1,000 are right: **99% accuracy**, and zero fraud caught.', duration: 9000 },
    { caption: 'Why? Every row counts the same in the loss, so fraud is only 1% of it. Moving the cut-off to catch 9 frauds adds 120 false alarms: 121 mistakes instead of 10. By that count, ignoring fraud is the right answer.', duration: 12000 },
    {
      caption: '**Class weights** change the count: each fraud row now weighs 99, so the 10 frauds weigh as much as the 990 normal rows. Missing a fraud costs 99, a false alarm costs 1. The best cut-off moves left and catches **9 of 10**.',
      checkpoint: {
        prompt: 'Each fraud row now counts 99 times in the loss. What happens to the best cut-off?',
        options: ['It stays at "flag nothing"', 'It moves left to catch most fraud', 'It flags every transaction'],
        answer: 1,
        explanation: 'Missing one fraud now costs 99 mistakes, far more than a handful of false alarms, so catching fraud becomes worth it. Flagging everything would still cost 990 false alarms.',
      },
      duration: 12500,
    },
    { caption: 'Accuracy actually fell, to 88%, yet the model is far more useful. That is why imbalanced problems are judged by **recall** (fraud caught: 90%) and **precision** (alerts that are real: 7%). Tune the weight or threshold on validation data to the trade-off you need.', duration: 12500 },
    { caption: 'The toolbox: class weights; **resampling** the training data (copy rare rows or drop common ones); **SMOTE**, which creates synthetic rare rows between existing ones; and choosing the threshold. Only ever resample training data, never validation or test.', duration: 12000 },
    { caption: 'Interview answer: with a rare class, accuracy lies, because predicting the majority scores 99% and catches nothing. Measure precision and recall, make the rare class count more with weights or resampling such as SMOTE, and tune the threshold on validation data.', duration: 11000 },
  ],
  Scene,
});
