'use client';
import { Arrow, Box, Label, LineChart, Meter, Pipeline, SceneTitle, Travel, defineChapter, useLessonClock, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (via Pipeline status):
 *   idle muted · running accent · done success · drift / failure danger
 *   data and models in flight warning · retrain loop info
 * Accuracy figures are illustrative.
 */

const IDS = ['prep', 'train', 'eval', 'deploy', 'monitor'] as const;
const LABELS: Record<(typeof IDS)[number], [string, string]> = {
  prep: ['prepare data', 'processing'],
  train: ['train', 'training job'],
  eval: ['evaluate', 'vs live'],
  deploy: ['deploy', 'endpoint'],
  monitor: ['monitor', 'drift check'],
};
const PX = 40;
const GAP = 190;
const W = 165;
const PY = 330;
const cx = (i: number) => PX + i * GAP + W / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s >= 1 && s <= 7;
  const runIdx = c.pick<number>({ 1: -1, 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 0 });

  const status = (i: number): StageStatus => {
    if (s === 6 && i === 4) return 'failed';
    if (s === 7) return i === 0 ? 'running' : 'idle';
    if (i === runIdx) return 'running';
    if (runIdx >= 0 && i < runIdx) return 'done';
    return 'idle';
  };
  const stages = IDS.map((id, i) => ({ id, label: LABELS[id][0], sub: LABELS[id][1], col: i, status: status(i) }));
  const edges = IDS.slice(1).map((id, i) => [IDS[i]!, id] as const);
  const loopFrom: [number, number] = [cx(4), PY + 45];
  const loopTo: [number, number] = [cx(0), PY + 45];

  return (
    <>
      <SceneTitle sub="prepare → train → evaluate → deploy → monitor → retrain">The ML lifecycle on AWS</SceneTitle>

      {/* step 0: the hook */}
      <LineChart x={180} y={200} w={640} h={300} xDomain={[0, 12]} yDomain={[0.7, 1]} xLabel="months after launch" yLabel="accuracy" series={[{ id: 'acc', points: [[0, 0.92], [2, 0.91], [4, 0.89], [6, 0.86], [8, 0.83], [10, 0.8], [12, 0.78]], tone: 'danger' }]} show={s === 0} />
      <Label x={500} y={600} size="sm" tone="danger" wrap={800} show={s === 0} delay={1.2}>
        same model, changing world: accuracy slides (illustrative)
      </Label>

      <Pipeline stages={stages} edges={edges} x={PX} y={PY} colGap={GAP} w={W} h={90} show={pipe} />
      <Arrow from={loopFrom} to={loopTo} bend={-0.25} tone={s === 7 ? 'info' : 'faint'} dashed={s !== 7} label="retrain" show={pipe} />

      {/* step-specific detail, below the loop */}
      <Box x={cx(0)} y={190} w={W + 10} h={60} label="raw data in S3" labelSize="sm" tone="ink" show={s === 2 || s === 7} />
      {s === 2 && <Travel key="raw" path={[[cx(0), 220], [cx(0), PY - 45]]} label="clean" size="xs" tone="warning" absorb delay={0.4} duration={0.8} />}
      {s === 3 && <Travel key="mdl" path={[[cx(1) + 40, PY - 45], [cx(2) - 40, PY - 45]]} label="model v2" size="xs" tone="warning" absorb delay={1.2} duration={1} />}
      <Box x={cx(2)} y={200} w={340} h={70} label="v2 0.91 > live v1 0.88" mono labelSize="sm" tone="success" show={s === 4} delay={0.5} />
      <Label x={cx(2)} y={260} size="xs" tone="success" show={s === 4} delay={1.2}>
        passes the gate: registered and approved (illustrative scores)
      </Label>
      <Meter x={cx(3) - 110} y={210} w={220} h={18} value={s === 5 ? 0.3 : 0} tone="accent" label="traffic to v2" valueLabel="30%" show={s === 5} delay={0.3} />
      <Box x={cx(4) - 120} y={200} w={300} h={70} label="live data ≠ training data" labelSize="sm" tone="danger" glow={s === 6} glowTone="danger" show={s === 6} />
      <Label x={cx(4) - 120} y={262} size="xs" tone="danger" show={s === 6} delay={0.4}>
        drift alarm
      </Label>
      {s === 7 && <Travel key="loop" path={[[cx(4), PY + 140], [cx(2), PY + 180], [cx(0), PY + 140]]} label="fresh data" size="xs" tone="info" absorb glow delay={0.3} duration={1.8} />}
      <Box x={500} y={640} w={760} h={80} label="SageMaker Pipelines runs the whole loop" sub="on a schedule, or when the drift alarm fires" tone="info" show={s === 7} delay={1.8} />

      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Prepare data, train, evaluate against the live model, register and deploy, then monitor for drift and retrain. On AWS: processing and training jobs, Model Registry, endpoints, Model Monitor, automated by SageMaker Pipelines.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A loop, not a line',
  steps: [
    { caption: 'A model launches with good accuracy. Months later it is wrong far more often, though nobody changed it. The world changed: customers, prices and fraud tricks moved on.', duration: 10500 },
    { caption: 'So the **ML lifecycle** is a loop of five steps, not a line that ends at launch. On AWS, each step maps to a SageMaker feature.', duration: 9000 },
    { caption: '**Prepare data.** Raw data in S3 is cleaned, turned into **features** (the inputs the model learns from) and split into training and test sets by a processing job.', duration: 10500 },
    { caption: '**Train.** A training job learns from the training set and saves a new model, v2, to S3.', duration: 7500 },
    { caption: '**Evaluate.** v2 is scored on test data it never saw and compared with v1, the model in production. Only a better model passes this **gate**; v2 is registered in the Model Registry and approved.', duration: 12000 },
    { caption: '**Deploy.** v2 goes to the endpoint. Traffic shifts over gradually, here 30%, so a bad model can be rolled back before it hurts everyone.', duration: 9500 },
    {
      caption: '**Monitor.** Model Monitor compares live inputs with the training data. Months later they have drifted apart, and the **drift alarm** fires.',
      duration: 9500,
      checkpoint: {
        prompt: 'The drift alarm fires. What is the usual next step?',
        options: ['Ignore it; the model was tested before launch', 'Retrain on fresh data and go through the loop again', 'Delete the endpoint'],
        answer: 1,
        explanation: 'Drift means the live world no longer looks like the training data. Retraining on recent data, then evaluating against the live model, restores accuracy.',
      },
    },
    { caption: 'Round the loop again: fresh data, retrain, evaluate, deploy. **SageMaker Pipelines** automates it as one repeatable workflow, started on a schedule or by the alarm, so retraining is routine, not a rescue.', duration: 12500 },
    { caption: 'The interview answer: prepare, train, evaluate against the live model, deploy, monitor, retrain. Name the AWS piece for each and the gate before deploy.', duration: 9000 },
  ],
  Scene,
});
