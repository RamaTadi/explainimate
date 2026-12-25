'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training rows info · test row warning · learned (stored) numbers accent
 *   the model success · leakage danger
 * Illustrative ages; the scaler numbers are computed below (population standard deviation).
 */

const TRAIN = [20, 30, 40, 50];
const TEST = 60;
const mean = (a: readonly number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const std = (a: readonly number[]) => Math.sqrt(a.reduce((s, v) => s + (v - mean(a)) ** 2, 0) / a.length);
const M = mean(TRAIN);
const SD = std(TRAIN);
const ALL = [...TRAIN, TEST];
const z = (v: number) => ((v - M) / SD).toFixed(2);

const DX = 130;
const ty = (i: number) => 250 + i * 70;
const TEST_Y = 600;
const SC: [number, number] = [470, 400];
const MO: [number, number] = [790, 400];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const wrong = s === 1;
  const fitted = s >= 3 && s <= 6;
  const data = s <= 5;

  return (
    <>
      <SceneTitle sub="learn preprocessing from training rows, reuse it everywhere">Pipelines</SceneTitle>

      <Dim when={s === 6} to={0.3}>
        {/* the data */}
        <Label x={DX} y={195} size="sm" weight={650} tone="info" show={data}>
          train ages
        </Label>
        {TRAIN.map((v, i) => (
          <Box key={v} x={DX} y={ty(i)} w={110} h={50} fill="soft" tone="info" label={String(v)} mono labelSize="sm" show={data} delay={i * 0.08} />
        ))}
        <Label x={DX} y={TEST_Y - 55} size="sm" weight={650} tone="warning" show={data}>
          test age
        </Label>
        <Box x={DX} y={TEST_Y} w={110} h={50} fill="soft" tone="warning" dashed label={String(TEST)} mono labelSize="sm" show={data} />

        {/* the wrong way: fit on every row */}
        <Box x={SC[0]} y={SC[1]} w={260} h={130} fill="soft" tone="danger" label="scaler, fit on ALL rows" labelSize="sm" sub={`mean ${mean(ALL)} · std ${std(ALL).toFixed(1)}`} show={wrong} />
        <Travel key="leak" path={[[DX + 55, TEST_Y], [SC[0], TEST_Y], [SC[0], SC[1] + 65]]} label={String(TEST)} tone="danger" duration={1.4} delay={0.4} show={wrong} glow />
        <Label x={720} y={600} anchor="start" size="sm" tone="danger" wrap={260} show={wrong} delay={1.6}>
          the test row shaped its own preprocessing: leakage
        </Label>

        {/* the pipeline */}
        <Box x={630} y={400} w={660} h={260} fill="none" dashed tone="muted" tag="pipeline = one object" show={s >= 2 && s <= 6} />
        <Box x={SC[0]} y={SC[1]} w={260} h={130} fill="soft" tone={fitted ? 'accent' : 'muted'} label="scaler" labelSize="sm" sub={fitted ? `mean ${M} · std ${SD.toFixed(1)}` : 'not fitted yet'} glow={s === 3} show={s >= 2 && s <= 6} />
        <Box x={MO[0]} y={MO[1]} w={200} h={130} fill="soft" tone={s >= 4 && s <= 6 ? 'success' : 'muted'} label="model" labelSize="sm" sub={s >= 4 && s <= 6 ? 'trained' : 'not trained'} show={s >= 2 && s <= 6} />
        <Arrow from={[SC[0] + 130, SC[1]]} to={[MO[0] - 100, MO[1]]} tone="muted" show={s >= 2 && s <= 6} />
      </Dim>

      {/* fit: train rows into the scaler */}
      {TRAIN.map((v, i) => (
        <Travel key={`fit-${v}`} path={[[DX + 55, ty(i)], [SC[0] - 130, SC[1]]]} label={String(v)} tone="info" duration={1} delay={0.2 + i * 0.25} absorb show={s === 3} />
      ))}
      <Label x={SC[0]} y={212} size="sm" tone="accent" show={s === 3} delay={1.6}>
        fit: learn mean and std
      </Label>

      {/* scaled train rows into the model */}
      {TRAIN.map((v, i) => (
        <Travel key={`scaled-${v}`} path={[[SC[0] + 130, SC[1]], [MO[0] - 100, MO[1]]]} label={z(v)} tone="info" duration={0.9} delay={0.2 + i * 0.35} absorb show={s === 4} />
      ))}
      <Label x={630} y={212} size="sm" tone="success" wrap={600} show={s === 4} delay={1.6}>
        transform train rows, then train the model
      </Label>

      {/* predict on the test row */}
      <Travel key="t1" path={[[DX + 55, TEST_Y], [SC[0], TEST_Y], [SC[0], SC[1] + 65]]} label={String(TEST)} tone="warning" duration={1.2} delay={0.2} absorb show={s === 5} />
      <Travel key="t2" path={[[SC[0] + 130, SC[1]], [MO[0] - 100, MO[1]]]} label={z(TEST)} tone="warning" duration={0.9} delay={1.6} absorb show={s === 5} glow />
      <Travel key="t3" path={[[MO[0], MO[1] + 65], [MO[0], 600]]} label="prediction" tone="success" duration={0.9} delay={2.7} show={s === 5} />
      <Label x={500} y={680} size="sm" tone="warning" wrap={700} show={s === 5} delay={1.4}>
        {`transform only: (${TEST} − ${M}) / ${SD.toFixed(1)} = ${z(TEST)}`}
      </Label>

      {/* why one object matters */}
      <Box x={270} y={640} w={420} h={120} fill="soft" tone="info" show={s === 6} delay={0.2} />
      <Label x={270} y={640} size="sm" wrap={380} show={s === 6} delay={0.2}>
        cross-validation: refit the whole pipeline in every round
      </Label>
      <Box x={730} y={640} w={420} h={120} fill="soft" tone="success" show={s === 6} delay={0.5} />
      <Label x={730} y={640} size="sm" wrap={380} show={s === 6} delay={0.5}>
        production: load one saved object, same steps, same numbers
      </Label>

      <Box x={500} y={380} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={345} size="md" wrap={760} show={final}>
        fit on training rows only, transform everything
      </Label>
      <Label x={500} y={425} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        A pipeline makes that rule automatic, in training, in cross-validation and in production.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fit on train, transform everything',
  steps: [
    { caption: 'Four training rows and one test row. Before training, we **standardize** the age column: subtract its mean and divide by its standard deviation, its typical spread.', duration: 8500 },
    { caption: 'The tempting shortcut: fit the scaler on **all** rows. Now the mean is 40, not 35, because the test row helped compute it. The test row has shaped its own preprocessing. That is **data leakage**.', duration: 11000 },
    { caption: 'A **pipeline** puts the scaler and the model into one object. Nothing is learned yet: the scaler has no numbers and the model has no weights.', duration: 8000 },
    { caption: '`fit` sends **only the training rows** in. The scaler **fits**: it learns and stores mean 35 and standard deviation 11.2.', duration: 9000 },
    { caption: 'Then the scaler **transforms** the training rows with those stored numbers, and the scaled rows train the model.', duration: 8500 },
    {
      caption: '`predict` on the test row: the scaler only **transforms**, using the stored training numbers: (60 − 35) / 11.2 = 2.24. Then the model predicts. Nothing is learned from the test row.',
      checkpoint: {
        prompt: 'The test row (age 60) goes through the fitted pipeline. Which mean does the scaler subtract?',
        options: ['35, stored from the training rows', '40, the mean of all five rows', '60, the test row itself'],
        answer: 0,
        explanation: 'Predicting only transforms. The scaler reuses the mean and spread it stored when it was fitted on the training rows.',
      },
      duration: 11000,
    },
    { caption: 'One object pays off twice. In **cross-validation** the whole pipeline is refit on each round’s training part, so held-out rows never touch preprocessing. In **production** you save and load the same object, so serving uses the exact same steps and numbers.', duration: 12000 },
    { caption: 'Interview answer: fit learns preprocessing numbers, transform applies them. A pipeline fits every step on training rows only and reuses the stored numbers everywhere, which prevents leakage and keeps training and serving identical.', duration: 10000 },
  ],
  Scene,
});
