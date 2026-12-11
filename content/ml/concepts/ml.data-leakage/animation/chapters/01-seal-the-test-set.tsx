'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training data and pipeline ink · test set (sealed exam) info · leaked information danger
 *   honest score success · inflated score warning
 * Scores are illustrative.
 */

const ROW = 300;
const TEST_Y = 540;
const NODES = { data: 105, scaler: 360, model: 600 };
const SCORE_X = 790;

const SCORE: Record<number, { v: number; tone: 'success' | 'warning' | 'danger'; text: string }> = {
  0: { v: 0.81, tone: 'success', text: '0.81 honest' },
  1: { v: 0.83, tone: 'warning', text: '0.83 (peeked)' },
  4: { v: 0.81, tone: 'success', text: '0.81 honest' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s <= 1 || s === 4 || s === 6;
  const sealed = s === 0 || s === 4 || s === 6;
  const sc = c.pick(SCORE);
  const future = s === 2 || s === 3;

  return (
    <>
      <SceneTitle sub="the test set must stay a sealed exam">Data leakage</SceneTitle>

      {/* the pipeline */}
      <Place show={pipe}>
        <Box x={NODES.data} y={ROW} w={160} h={90} label="train rows" labelSize="sm" tone="ink" fill="surface" />
        <Arrow from={[NODES.data + 80, ROW]} to={[NODES.scaler - 115, ROW]} tone="muted" />
        <Box x={NODES.scaler} y={ROW} w={230} h={90} label="scaler" sub={s === 1 ? 'mean of ALL rows' : 'mean of train rows'} labelSize="sm" tone={s === 1 ? 'danger' : 'ink'} fill={s === 1 ? 'soft' : 'surface'} glow={s === 1} glowTone="danger" />
        <Arrow from={[NODES.scaler + 115, ROW]} to={[NODES.model - 75, ROW]} tone="muted" />
        <Box x={NODES.model} y={ROW} w={150} h={90} label="model" labelSize="sm" tone="ink" fill="surface" />
        <Arrow from={[NODES.model + 75, ROW]} to={[SCORE_X - 25, ROW]} tone="muted" />

        <Box x={NODES.scaler} y={TEST_Y} w={260} h={100} label="test rows" sub={sealed ? 'sealed until the final score' : 'seal broken'} labelSize="sm" tone="info" fill="soft" dashed={!sealed} glow={s === 4} glowTone="info" />
        <Arrow from={[NODES.scaler + 130, TEST_Y]} to={[SCORE_X - 30, ROW + 20]} tone="info" dashed label="final exam" labelSize="xs" />

        <Label x={SCORE_X + 90} y={ROW - 40} size="sm" tone="muted">test score</Label>
        <Meter x={SCORE_X} y={ROW - 8} w={180} value={sc.v} tone={sc.tone} duration={1.2} delay={s === 1 ? 2.2 : 0.3} />
        <Label x={SCORE_X + 90} y={ROW + 45} size="sm" mono weight={650} tone={sc.tone} delay={s === 1 ? 2.2 : 0.3}>{sc.text}</Label>
      </Place>

      {/* step 1: test facts flow backward into the scaler */}
      {s === 1 && <Travel key="leak" path={[[NODES.scaler - 40, TEST_Y - 50], [NODES.scaler - 40, ROW + 45]]} label="test mean" tone="danger" w={130} delay={0.5} duration={1.4} glow />}
      <Label x={500} y={690} size="sm" tone="danger" wrap={880} show={s === 1} delay={2.4}>
        Small here, but the test set is no longer unseen. Label-based steps can leak far more.
      </Label>

      {/* steps 2-3: a feature from the future */}
      <Place show={future}>
        <Table
          columns={['months', 'calls', 'cancel_reason', 'churned']}
          rows={[
            [26, 1, '(empty)', 'no'],
            [3, 7, 'too pricey', 'yes'],
            [14, 2, '(empty)', 'no'],
            [5, 9, 'moved', 'yes'],
          ]}
          x={90}
          y={180}
          colW={[130, 110, 230, 130]}
          rowH={48}
          highlightCols={{ 2: 'danger' }}
        />
        <Label x={390} y={460} size="sm" tone="danger" wrap={560}>
          filled in only AFTER a customer cancels
        </Label>
        <Label x={850} y={210} size="sm" tone="muted">{s === 2 ? 'test score' : 'in production'}</Label>
        <Meter x={760} y={242} w={180} value={s === 2 ? 0.99 : 0.7} tone={s === 2 ? 'warning' : 'danger'} duration={1.4} delay={0.6} />
        <Label x={850} y={295} size="md" mono weight={650} tone={s === 2 ? 'warning' : 'danger'} delay={0.6}>{s === 2 ? '0.99' : 'falls'}</Label>
      </Place>
      <Box x={500} y={600} w={820} h={90} label="production: cancel_reason is always empty" sub="the model leaned on a column it will never see" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.4} />

      {/* step 4: sealing the pipe */}
      <Label x={500} y={690} size="sm" tone="success" wrap={880} show={s === 4} delay={0.5}>
        split first · fit every step on train rows · apply the stored numbers to test
      </Label>

      {/* step 5: other leaks */}
      <Place show={s === 5}>
        <Box x={500} y={240} w={820} h={90} label="same customer in train and test" sub="split by customer, not by row" labelSize="sm" tone="danger" fill="soft" />
        <Box x={500} y={360} w={820} h={90} label="random split of time-ordered data" sub="future rows in training: split by time" labelSize="sm" tone="danger" fill="soft" delay={0.3} />
        <Box x={500} y={480} w={820} h={90} label="score too good to be true?" sub="it usually is: check which features dominate" labelSize="sm" tone="warning" fill="soft" delay={0.6} />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Seal the test set',
  steps: [
    { caption: 'The honest setup: training rows flow through the steps into the model. The **test rows** are a sealed exam, opened only for the final score. Here that score is 0.81 (illustrative).', duration: 9500 },
    { caption: 'Now scale **before** splitting: the scaler\'s mean is computed over all rows, test rows included. A fact about the test set flows backward into training. The seal is broken and the score creeps up. This is **data leakage**.', duration: 12500 },
    { caption: 'A louder leak: predicting which customers cancel, with a `cancel_reason` column. It is filled in only **after** someone cancels, so it practically contains the answer. Test score: 0.99.', duration: 10500 },
    {
      caption: 'In production, the model must predict **before** customers cancel, so cancel_reason is always empty. The model leaned on it, and its real performance falls. This is **target leakage**.',
      checkpoint: {
        prompt: 'The 0.99 model goes live. What happens to its real performance?',
        options: ['Stays at 0.99', 'Falls well below 0.99', 'Rises further'],
        answer: 1,
        explanation: 'The column it relied on does not exist yet at prediction time. The 0.99 was measured with information the model will never have.',
      },
      duration: 10500,
    },
    { caption: 'Seal the pipe: **split first**, fit every step (scaler, fill values, feature choices) on the training rows only, then apply those stored numbers to the test rows. The score drops back to honest.', duration: 10500 },
    { caption: 'Two more leaks: the same customer on both sides of the split, and a random split of time-ordered data that lets the future into training. And the classic alarm: a score that looks **too good to be true**.', duration: 11000 },
    { caption: 'Interview answer: leakage is information unavailable at prediction time, often from the test set or the future, getting into training, so scores are inflated. Split first, fit preprocessing on train only, and drop features you won\'t have when predicting.', duration: 12000 },
  ],
  Scene,
});
