'use client';
import { Box, CodeBlock, Label, LineChart, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   S3 ink · container image (ECR) info · training machine accent
 *   data / model file in flight warning · finished / saved success · interruptions danger
 * The loss curve and durations are illustrative.
 */

const CODE = `est = Estimator(
    image_uri=TRAINING_IMAGE,
    role=ROLE_ARN,
    instance_type="ml.g5.xlarge",
    instance_count=1,
    output_path="s3://ml-bucket/models/",
)
est.fit({"train": "s3://ml-bucket/data/train/"})`;

const S3: [number, number] = [130, 280];
const ECR: [number, number] = [130, 560];
const M: [number, number] = [480, 420];
const LOSS: [number, number][] = [[0, 2.3], [1, 1.4], [2, 0.9], [3, 0.62], [4, 0.45], [5, 0.36], [6, 0.31]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const run = s >= 2 && s <= 6;
  const machineOn = s >= 2 && s <= 5;

  return (
    <>
      <SceneTitle sub="start machines, copy data in, train, save the model, shut down">SageMaker training job</SceneTitle>

      {/* steps 0-1: the recipe */}
      <CodeBlock x={60} y={170} w={880} code={CODE} highlight={c.pick({ 0: [8], 1: [2, 3, 4, 6, 8] })} show={s <= 1} />
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.4}>
        container image · permission (IAM role) · machine type and count · output path · data in S3
      </Label>

      {/* steps 2-6: the run */}
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={96} label="S3" sub="data/train/" tone="ink" show={run} />
      <Box x={ECR[0]} y={ECR[1]} w={200} h={90} label="ECR" sub="container image" tone="info" show={run} />
      <NetNode kind="cpu" x={M[0]} y={M[1]} size={130} label={machineOn ? 'ml.g5.xlarge' : 'terminated'} sub={machineOn ? 'running' : 'billing stopped'} tone={machineOn ? 'accent' : 'muted'} glow={s === 4} show={run} />
      <Meter x={380} y={230} w={200} h={18} value={machineOn ? 1 : 0} tone={machineOn ? 'accent' : 'muted'} label="machine" valueLabel={machineOn ? 'billed' : 'off'} show={run} />

      {s === 2 && <Travel key="img" path={[[ECR[0] + 100, ECR[1]], [M[0] - 70, M[1] + 40]]} label="image" size="xs" tone="info" absorb delay={0.8} duration={1.1} />}
      {s === 3 && <Travel key="data" path={[[S3[0] + 55, S3[1]], [M[0] - 70, M[1] - 40]]} label="train/" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}

      <LineChart x={680} y={300} w={260} h={200} xDomain={[0, 6]} yDomain={[0, 2.5]} xLabel="time" yLabel="loss" series={[{ id: 'loss', points: LOSS, tone: 'accent' }]} show={s >= 4 && s <= 5} />
      <Label x={810} y={560} size="xs" tone="muted" show={s >= 4 && s <= 5}>
        logs and metrics → CloudWatch
      </Label>

      {s === 6 && <Travel key="out" path={[[M[0] - 60, M[1] - 60], [S3[0] + 55, S3[1] + 20]]} label="model.tar.gz" size="xs" tone="success" absorb glow delay={0.3} duration={1.4} />}
      <Box x={800} y={300} w={300} h={70} label="model.tar.gz" sub="s3://ml-bucket/models/…" mono labelSize="sm" tone="success" show={s === 6} delay={1.6} />
      <Label x={800} y={420} size="sm" tone="success" wrap={300} show={s === 6} delay={2.2}>
        next: register it, deploy it to an endpoint
      </Label>

      <Table
        x={60}
        y={190}
        columns={['lever', 'gain', 'price']}
        colW={[270, 250, 360]}
        rowH={74}
        rows={[
          ['bigger GPU machine', 'faster', 'costs more per hour'],
          ['several machines', 'faster on big data', 'distributed-training code'],
          ['Spot training', 'large discount', 'can be interrupted'],
        ]}
        highlightCols={{ 2: 'danger' }}
        show={s === 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={840} show={s === 7} delay={0.6}>
        with Spot, save checkpoints (progress snapshots) to S3 so an interrupted job resumes instead of starting over
      </Label>

      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        A training job takes a container, data in S3, a machine type and an output path. SageMaker launches the machines, copies the data, runs the code, uploads model.tar.gz to S3 and terminates the machines.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A one-off rental',
  steps: [
    { caption: 'With the SageMaker Python SDK, a training job is described by an `Estimator` and started with `fit`, which points at the training data in S3.', duration: 9000 },
    { caption: 'The recipe has five ingredients: a **container image** (your training code packed with its libraries), an IAM role allowed to read and write S3, a machine type and count, an output path, and the data.', duration: 12500 },
    { caption: '`fit` is called. SageMaker launches a fresh machine of the type you asked for, and billing starts. It pulls the container image from ECR, AWS\'s container registry.', duration: 10500 },
    { caption: 'SageMaker copies the training data from S3 onto the machine\'s disk, so your code reads plain local files.', duration: 8500 },
    { caption: 'Your code trains. The **loss**, a measure of how wrong the model still is, falls over time. Logs and metrics stream to CloudWatch so you can watch.', duration: 10000 },
    {
      caption: 'Training ends: your code has saved the model and exits.',
      duration: 6000,
      checkpoint: {
        prompt: 'Where does the trained model go, and what happens to the machine?',
        options: ['It stays on the machine, which keeps running', 'It is uploaded to the S3 output path and the machine is terminated', 'It is deployed to an endpoint automatically'],
        answer: 1,
        explanation: 'The machine is temporary. SageMaker uploads the saved model to S3 and terminates the machine, so billing stops.',
      },
    },
    { caption: 'SageMaker packs the model into `model.tar.gz`, uploads it to the output path in S3, and **terminates the machine**. You paid only for the minutes it trained. Registering and deploying come next.', duration: 12000 },
    { caption: 'Faster or cheaper, at a price: bigger or more machines cost more; **Spot training** uses spare capacity at a large discount but can be interrupted, so the code must save checkpoints.', duration: 11500 },
    { caption: 'The interview answer: container plus S3 data plus machine type in, model file in S3 out, and the machines exist only while the job runs.', duration: 8500 },
  ],
  Scene,
});
