'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   perfect calibration (the diagonal) muted · the model's reliability curve danger
 *   the calibrated curve success · the calibration map (Platt / isotonic) info
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const sig = (z: number) => 1 / (1 + Math.exp(-z));
const logit = (p: number) => Math.log(p / (1 - p));
// Illustrative overconfident model: the true positive rate in each bin is
// sigmoid(0.5 · logit(predicted)), so predicted 0.95 → actually 0.81.
const actual = (p: number) => sig(0.5 * logit(p));
const BINS = Array.from({ length: 10 }, (_, i) => 0.05 + i * 0.1);
const r2 = (v: number) => v.toFixed(2);

const PX = 100;
const PY = 180;
const PS = 440;
const sx = (v: number) => PX + v * PS;
const sy = (v: number) => PY + PS - v * PS;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const plot = s >= 2 && !final;
  const fixed = s >= 5;
  return (
    <>
      <SceneTitle sub="do the model’s probabilities come true?">Probability calibration</SceneTitle>

      {/* steps 0–1: what 0.8 should mean, and binning */}
      <Place show={s <= 1}>
        <Box x={270} y={330} w={380} h={180} tone="accent" fill="soft" />
        <Label x={270} y={290} size="md" weight={650} tone="accent">
          model says 0.8
        </Label>
        <Label x={270} y={350} size="sm" wrap={340}>
          of all cases scored 0.8, about 80% should be positive
        </Label>
      </Place>
      <Table
        x={515}
        y={210}
        label="validation set, one bin"
        columns={['bin', 'cases', 'avg score', 'actual']}
        colW={[135, 90, 130, 100]}
        rowH={54}
        rows={[
          ['0.9–1.0', 200, '0.95', '0.81'],
          ['0.7–0.8', 180, '0.75', '0.63'],
        ]}
        highlightRows={{ 0: 'danger' }}
        show={s === 1}
        delay={0.3}
      />
      <Label x={742} y={420} size="sm" tone="muted" wrap={420} show={s === 1} delay={0.8}>
        163 of the 200 cases were positive: 0.81, not 0.95
      </Label>

      {/* the reliability diagram */}
      <Place show={plot}>
        <LineChart series={[{ id: 'diag', points: [[0, 0], [1, 1]], tone: 'muted', dashed: true }]} x={PX} y={PY} w={PS} h={PS} xDomain={[0, 1]} yDomain={[0, 1]} xLabel="predicted probability" yLabel="actual fraction positive" />
        <Label x={sx(0.62)} y={sy(0.7) - 26} size="xs" tone="muted" anchor="end">
          perfect calibration
        </Label>
      </Place>
      <Sweep values={s === 5 ? [0, 1] : [fixed ? 1 : 0]} duration={2.4} delay={0.6}>
        {(v) => {
          const y = (p: number) => actual(p) + (p - actual(p)) * v;
          return (
            <Place show={plot}>
              <LineChart series={[{ id: 'm', points: BINS.map((p) => [p, y(p)] as const), tone: v > 0.5 ? 'success' : 'danger' }]} x={PX} y={PY} w={PS} h={PS} xDomain={[0, 1]} yDomain={[0, 1]} draw={false} />
              {BINS.map((p) => (
                <Box key={p} x={sx(p)} y={sy(y(p))} w={16} h={16} radius={8} fill="solid" tone={v > 0.5 ? 'success' : 'danger'} />
              ))}
            </Place>
          );
        }}
      </Sweep>
      <Place show={s >= 2 && s <= 4}>
        <Arrow from={[sx(0.95), sy(0.95)]} to={[sx(0.95), sy(actual(0.95))]} tone="danger" trim={[4, 12]} delay={0.8} />
        <Label x={sx(0.95) - 12} y={sy(0.88)} anchor="end" size="xs" tone="danger" delay={0.8}>
          says 0.95, is 0.81
        </Label>
        <Arrow from={[sx(0.05), sy(0.05)]} to={[sx(0.05), sy(actual(0.05))]} tone="danger" trim={[4, 12]} delay={1.1} />
        <Label x={sx(0.05) + 14} y={sy(0.12)} anchor="start" size="xs" tone="danger" delay={1.1}>
          says 0.05, is 0.19
        </Label>
      </Place>

      {/* right-hand panel */}
      <Swimlane x={600} y={150} w={370} h={520} title={s <= 3 ? 'reading the diagram' : s <= 5 ? 'the fix: a calibration map' : 'when it matters'} tone={s >= 4 && s <= 5 ? 'info' : 'muted'} show={plot} />
      <Place show={s === 2}>
        <Label x={785} y={270} size="sm" wrap={320}>
          on the diagonal: calibrated
        </Label>
        <Label x={785} y={350} size="sm" tone="danger" wrap={320}>
          flatter than the diagonal: overconfident
        </Label>
        <Label x={785} y={430} size="sm" tone="muted" wrap={320}>
          steeper: underconfident
        </Label>
      </Place>
      <Place show={s === 3}>
        <Label x={785} y={260} size="sm" wrap={320}>
          the ranking of cases is unchanged
        </Label>
        <Label x={785} y={340} size="sm" tone="success" weight={650} wrap={320}>
          ROC AUC: the same
        </Label>
        <Label x={785} y={420} size="sm" tone="danger" weight={650} wrap={320}>
          log loss: worse
        </Label>
        <Label x={785} y={510} size="xs" tone="muted" wrap={320}>
          ranking and calibration are separate properties
        </Label>
      </Place>
      <Place show={s >= 4 && s <= 5}>
        <Label x={785} y={250} size="sm" weight={650} tone="info">
          Platt scaling
        </Label>
        <Label x={785} y={300} size="xs" wrap={320}>
          fit a sigmoid to the score: little data, assumes an S-shaped error
        </Label>
        <Label x={785} y={390} size="sm" weight={650} tone="info">
          isotonic regression
        </Label>
        <Label x={785} y={440} size="xs" wrap={320}>
          a step function that only goes up: any shape, needs more data
        </Label>
        <Label x={785} y={540} size="xs" tone="muted" wrap={320}>
          both keep the order of scores, so AUC is unchanged
        </Label>
      </Place>
      <Place show={s === 6}>
        <Label x={785} y={260} size="sm" wrap={320}>
          expected cost = probability × amount at risk
        </Label>
        <Label x={785} y={350} size="sm" wrap={320}>
          risk scores shown to people
        </Label>
        <Label x={785} y={430} size="sm" wrap={320}>
          thresholds set from a target rate
        </Label>
        <Label x={785} y={530} size="xs" tone="muted" wrap={320}>
          only ranking needed? AUC is enough
        </Label>
      </Place>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={860} h={320} tone="ink" fill="surface" />
        <Label x={110} y={300} anchor="start" size="sm" weight={650}>
          Calibration
        </Label>
        <Label x={110} y={360} anchor="start" size="sm" wrap={780}>
          calibrated: a predicted 0.8 comes true 80% of the time
        </Label>
        <Label x={110} y={415} anchor="start" size="sm" tone="danger" wrap={780}>
          check: reliability diagram on held-out data
        </Label>
        <Label x={110} y={470} anchor="start" size="sm" tone="info" wrap={780}>
          fix: Platt or isotonic, fitted on a separate set
        </Label>
        <Label x={110} y={525} anchor="start" size="sm" tone="success" wrap={780}>
          ranking and AUC stay the same
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Does 0.8 mean 80%?',
  steps: [
    { caption: 'A model says an email is spam with probability **0.8**. What should that mean? Among all the emails it scores 0.8, about **80%** should really be spam. A model with that property is **calibrated**.', duration: 9500 },
    { caption: 'To check, take held-out data and sort the predictions into **bins**. In this illustrative model, the 200 cases scored between 0.9 and 1.0 average 0.95, yet only 163 of them, **0.81**, were positive.', duration: 10500 },
    { caption: 'Plot every bin: average predicted probability across, actual fraction positive up. This is a **reliability diagram**. A calibrated model sits on the diagonal. Ours is flatter: it says 0.95 when the truth is 0.81 and 0.05 when it is 0.19. It is **overconfident**.', duration: 13000 },
    {
      caption: 'Does this hurt **ROC AUC**? No. AUC only checks that positives score higher than negatives, and the order is fine. Calibration is a separate property. **Log loss**, which judges the probabilities themselves, does get worse.',
      checkpoint: {
        prompt: 'The model is overconfident but ranks cases well. What happens to its ROC AUC?',
        options: ['It drops', 'It stays the same', 'It rises'],
        answer: 1,
        explanation: 'AUC depends only on the ordering of scores. Miscalibration distorts the numbers, not their order.',
      },
      duration: 12000,
    },
    { caption: 'The fix: learn a map from score to probability on **held-out data** the model was not trained on. **Platt scaling** fits a sigmoid, which needs little data. **Isotonic regression** fits a step function that only goes up, which fixes any shape but needs more data.', duration: 13000 },
    { caption: 'Pass every score through the map and the curve straightens onto the diagonal. Because the map never changes the order of scores, the ranking and AUC are untouched; only the numbers move toward the truth.', duration: 11000 },
    { caption: 'When does it matter? Whenever the probability itself is used: expected cost (probability × amount at risk), risk scores shown to people, or thresholds set from a target rate. If you only need a ranking, AUC is enough.', duration: 11000 },
    { caption: 'Interview answer: calibrated means a predicted 0.8 comes true about 80% of the time. Check it with a reliability diagram on held-out data; fix it with Platt scaling or isotonic regression fitted on a separate set. AUC stays the same.', duration: 11000 },
  ],
  Scene,
});
