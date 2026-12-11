'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw record ink · training pipeline info · serving pipeline success
 *   the model accent · the mismatch danger · the shared definition (fix) warning
 * Illustrative record: born 1990-06-15, order on 2024-11-20 → 34 whole years, 413 whole months (computed in Python).
 */

const YEARS = 34;
const MONTHS = 413;
const REC: [number, number] = [125, 345];
const TR_Y = 240;
const SV_Y = 450;
const FN_X = 420;
const VAL_X = 640;
const MODEL: [number, number] = [878, 345];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const fix = c.during(6, 7);
  const lanes = s <= 5;
  const wrong = c.during(3, 4);

  return (
    <>
      <SceneTitle sub="the same feature, computed by two different pieces of code">Training-serving skew</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the raw record (outside the lanes) */}
        <Box x={REC[0]} y={REC[1]} w={190} h={120} fill="surface" tone="ink" label="raw record" labelSize="sm" sub="born 1990-06-15" show={lanes} />
        <Label x={REC[0]} y={REC[1] + 85} size="xs" tone="muted" mono show={lanes}>
          order 2024-11-20
        </Label>

        {/* lanes */}
        <Swimlane x={240} y={150} w={530} h={180} title="training pipeline (batch query)" tone="info" show={lanes} active={s === 1} dim={s === 2} />
        <Swimlane x={240} y={360} w={530} h={180} title="serving pipeline (live app code)" tone="success" show={lanes} active={s === 2} dim={s === 1} />

        <Box x={FN_X} y={TR_Y + 20} w={220} h={70} fill="soft" tone="info" label="age in years" labelSize="sm" show={lanes} />
        <Box x={FN_X} y={SV_Y + 20} w={220} h={70} fill="soft" tone="success" label="age in months" labelSize="sm" show={lanes && s >= 2} glow={s === 4} glowTone="danger" />
        <Box x={VAL_X} y={TR_Y + 20} w={120} h={70} fill="soft" tone="info" label={String(YEARS)} mono show={lanes && s >= 1} delay={s === 1 ? 1.4 : 0} />
        <Box x={VAL_X} y={SV_Y + 20} w={120} h={70} fill="soft" tone={wrong ? 'danger' : 'success'} label={String(MONTHS)} mono show={lanes && s >= 2} delay={s === 2 ? 1.4 : 0} glow={s === 3} glowTone="danger" />
        <Arrow from={[REC[0] + 95, REC[1] - 30]} to={[FN_X - 110, TR_Y + 20]} tone="info" show={lanes} />
        <Arrow from={[REC[0] + 95, REC[1] + 30]} to={[FN_X - 110, SV_Y + 20]} tone="success" show={lanes && s >= 2} />
        {s === 1 && <Travel key="tr" path={[[REC[0] + 95, REC[1] - 30], [FN_X - 110, TR_Y + 20]]} label="record" tone="info" duration={0.8} delay={0.2} absorb />}
        {s === 2 && <Travel key="sv" path={[[REC[0] + 95, REC[1] + 30], [FN_X - 110, SV_Y + 20]]} label="record" tone="success" duration={0.8} delay={0.2} absorb />}

        {/* model, outside the lanes */}
        <Box x={MODEL[0]} y={MODEL[1]} w={200} h={140} fill="soft" tone="accent" label="model" labelSize="sm" sub="learned ages 18–80" show={lanes} />
        <Arrow from={[VAL_X + 60, TR_Y + 20]} to={[MODEL[0] - 100, MODEL[1] - 30]} tone="info" show={lanes && s >= 1} dashed label="train" labelSize="xs" />
        <Arrow from={[VAL_X + 60, SV_Y + 20]} to={[MODEL[0] - 100, MODEL[1] + 30]} tone="success" show={lanes && s >= 3} label="serve" labelSize="xs" />
        {s === 3 && <Travel key="in" path={[[VAL_X + 60, SV_Y + 20], [MODEL[0] - 100, MODEL[1] + 30]]} label={String(MONTHS)} tone="danger" duration={0.9} delay={0.2} absorb glow />}
        <Box x={MODEL[0]} y={MODEL[1] + 180} w={190} h={80} fill="soft" tone="danger" label="nonsense" labelSize="sm" sub="no error raised" show={wrong} delay={s === 3 ? 1.3 : 0} />

        <Label x={500} y={620} size="sm" tone="danger" wrap={820} show={s === 4}>
          offline tests used the training pipeline, so they looked perfect
        </Label>

        {/* quieter versions */}
        <Table
          columns={['feature', 'training', 'serving']}
          rows={[
            ['missing income', 'filled with average', 'filled with 0'],
            ['orders, last 30 days', 'complete history', 'a day stale'],
          ]}
          x={60}
          y={570}
          colW={[320, 290, 270]}
          rowH={50}
          highlightCols={{ 2: 'danger' }}
          show={s === 5}
        />
      </Dim>

      {/* the fix: one definition feeding both */}
      <Box x={REC[0]} y={345} w={190} h={120} fill="surface" tone="ink" label="raw record" labelSize="sm" show={fix} />
      <Box x={450} y={345} w={300} h={130} fill="soft" tone="warning" label="one feature definition" labelSize="sm" sub="feature store" show={fix} glow={s === 6} glowTone="warning" />
      <Arrow from={[REC[0] + 95, 345]} to={[300, 345]} tone="ink" show={fix} />
      <Box x={810} y={230} w={230} h={80} fill="soft" tone="info" label="training table" labelSize="sm" sub={`age ${YEARS}`} show={fix} delay={0.3} />
      <Box x={810} y={460} w={230} h={80} fill="soft" tone="success" label="live model" labelSize="sm" sub={`age ${YEARS}`} show={fix} delay={0.5} />
      <Arrow from={[600, 320]} to={[695, 240]} tone="info" show={fix} />
      <Arrow from={[600, 370]} to={[695, 450]} tone="success" show={fix} />
      {s === 6 && <Travel key="f1" path={[[600, 320], [695, 240]]} label={String(YEARS)} tone="info" duration={0.8} delay={0.6} absorb />}
      {s === 6 && <Travel key="f2" path={[[600, 370], [695, 450]]} label={String(YEARS)} tone="success" duration={0.8} delay={0.6} absorb />}

      <Box x={500} y={630} w={840} h={110} fill="soft" tone="warning" show={s === 7} />
      <Label x={500} y={630} size="sm" wrap={790} show={s === 7}>
        log the values serving used · recompute a sample with the training code · alert when they differ
      </Label>

      <Box x={500} y={420} w={840} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={380} size="md" wrap={780} show={final}>
        Same feature, two code paths, two answers
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Define each feature once, log what serving used, and compare it with training.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same feature, two code paths',
  steps: [
    { caption: 'One raw record: a customer born in June 1990 places an order in November 2024. The model needs one **feature** from it, an input column: the customer’s age. Two pieces of code compute it.', duration: 10000 },
    { caption: 'The **training pipeline**, a batch query written by the data team, computes age in whole years: 34. The model trains on values like this, from 18 to 80.', duration: 9000 },
    { caption: 'The **serving pipeline** is code in the live app, written later by another team. For the same customer it computes age in whole months: 413.', duration: 9000 },
    {
      caption: 'The live model receives age 413. It raises **no error**: to the model this is just a very old customer, so it predicts nonsense.',
      checkpoint: {
        prompt: 'The live model receives age 413, far outside the 18–80 it trained on. What happens?',
        options: ['It raises an error', 'It silently returns a wrong prediction', 'It converts months to years automatically'],
        answer: 1,
        explanation: 'A model only sees numbers. It has no idea the unit changed, so it happily scores the input and returns a confident, wrong answer.',
      },
      duration: 10000,
    },
    { caption: 'This is **training-serving skew**: the same feature, computed differently in training and serving. Offline tests used the training pipeline, so they looked perfect.', duration: 9500 },
    { caption: 'Quieter versions are more common: a missing value filled with the average in training but with 0 at serving, or a count that is complete offline but a day stale live. Each one silently costs accuracy.', duration: 11000 },
    { caption: 'The fix: write each feature **once** and use it in both places. A **feature store** does this: one definition computes the value for the training table and for the live model, so both get 34.', duration: 11000 },
    { caption: 'Then verify. Log the feature values serving actually used, recompute a sample with the training code, and alert when they disagree. Training on those logs also keeps the two paths aligned.', duration: 10500 },
    { caption: 'Interview answer: training-serving skew is when a feature is computed differently in training and serving, so the model fails silently live. Use one shared feature definition, log served features, and compare them with training.', duration: 10500 },
  ],
  Scene,
});
