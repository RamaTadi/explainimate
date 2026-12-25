'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   model / machines accent · app muted · request in flight warning · prediction success
 *   live lane info · batch lane ink · idle cost / cold start danger
 * Transaction ids, scores and row counts are illustrative.
 */

const TOP = 300;
const BOT = 570;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const live = s >= 1 && s <= 5;
  const batch = s >= 3 && s <= 5;
  const batchRunning = s === 4;

  return (
    <>
      <SceneTitle sub="is someone waiting for the answer?">Serving a SageMaker model</SceneTitle>

      <Box x={500} y={400} w={300} h={90} label="model.tar.gz" sub="one trained model in S3" mono labelSize="sm" tone="accent" show={s === 0} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        live, one request at a time? or a whole file, nobody waiting?
      </Label>

      {/* lanes */}
      <Swimlane x={40} y={170} w={920} h={250} title="real-time endpoint" sub="a user is waiting" tone="info" active={s === 1 || s === 2} dim={s >= 3} show={live} />
      <Swimlane x={40} y={440} w={920} h={260} title="batch transform" sub="nobody is waiting" tone="ink" active={batch} dim={!batch} show={lanes && s >= 3} />

      {/* real-time */}
      <NetNode kind="client" x={170} y={TOP + 20} size={80} label="checkout app" tone="muted" show={live} />
      <NetNode kind="server" x={520} y={TOP + 20} size={90} label="endpoint" sub="always on" tone="accent" glow={s === 1} show={live} />
      <Arrow from={[215, TOP + 20]} to={[470, TOP + 20]} tone="faint" show={live} />
      {s === 1 && <Travel key="req" path={[[215, TOP], [470, TOP]]} label="txn 7731" size="xs" tone="warning" absorb delay={0.4} duration={0.8} />}
      {s === 1 && <Travel key="rep" path={[[470, TOP + 40], [215, TOP + 40]]} label="risk 0.92" size="xs" tone="success" absorb delay={1.5} duration={0.8} />}
      <Label x={340} y={TOP + 90} size="xs" tone="success" show={s === 1} delay={2.3}>
        answered in milliseconds
      </Label>
      <Meter x={700} y={TOP - 10} w={220} h={18} value={1} tone={s === 2 ? 'danger' : 'accent'} valueLabel="machines billed 24 h" show={live} />
      <Label x={810} y={TOP + 50} size="sm" tone="danger" wrap={240} show={s === 2} delay={0.4}>
        3 a.m., no requests: still paying
      </Label>

      {/* batch */}
      <Box x={170} y={BOT + 20} w={220} h={80} label="customers.csv" sub="all customers" mono labelSize="sm" tone="ink" show={batch} />
      <NetNode kind="cpu" x={520} y={BOT + 20} size={90} label={batchRunning ? 'batch job' : s === 3 ? '?' : 'no machine'} sub={batchRunning ? 'running' : s === 3 ? undefined : 'until the next job'} tone={batchRunning ? 'accent' : 'muted'} glow={s === 4} show={batch} />
      <Box x={840} y={BOT + 20} w={220} h={80} label="scores.csv" sub="one score per row" mono labelSize="sm" tone="success" show={s >= 4 && s <= 5} delay={s === 4 ? 2.2 : 0} />
      <Arrow from={[280, BOT + 20]} to={[470, BOT + 20]} tone="faint" show={batch} />
      <Arrow from={[570, BOT + 20]} to={[725, BOT + 20]} tone="faint" show={batch} />
      {batchRunning && [0, 1, 2].map((i) => (
        <Travel key={`b${s}-${i}`} path={[[280, BOT + 20], [470, BOT + 20]]} label="rows" size="xs" tone="warning" absorb delay={0.4 + i * 0.4} duration={0.8} />
      ))}
      {s === 4 && <Travel key="out" path={[[570, BOT + 20], [725, BOT + 20]]} label="scores" size="xs" tone="success" absorb delay={1.6} duration={0.7} />}

      {/* step 6: in-between options */}
      <Box x={270} y={260} w={420} h={90} label="serverless inference" sub="runs only when requests arrive" tone="info" show={s === 6} />
      <Box x={270} y={400} w={420} h={80} label="scales to zero: no idle bill" labelSize="sm" tone="success" show={s === 6} delay={0.4} />
      <Box x={270} y={510} w={420} h={80} label="cold start after a quiet spell" labelSize="sm" tone="danger" show={s === 6} delay={0.8} />
      <Box x={730} y={260} w={420} h={90} label="asynchronous inference" sub="requests wait in a queue" tone="info" show={s === 6} delay={1.2} />
      <Box x={730} y={400} w={420} h={80} label="big inputs, minutes per request" labelSize="sm" tone="success" show={s === 6} delay={1.6} />
      <Box x={730} y={510} w={420} h={80} label="result to S3, then a notification" labelSize="sm" tone="success" show={s === 6} delay={2} />

      <Table
        x={60}
        y={190}
        columns={['need', 'choose']}
        colW={[560, 320]}
        rowH={70}
        rows={[
          ['user waiting, steady traffic', 'real-time endpoint'],
          ['user waiting, rare or spiky traffic', 'serverless'],
          ['big inputs, minutes per request', 'asynchronous'],
          ['a whole dataset, nobody waiting', 'batch transform'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        A real-time endpoint answers in milliseconds but is billed while idle; batch transform scores a whole S3 dataset and shuts down. Serverless scales to zero with cold starts; async queues large, slow requests.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same model, four ways to serve',
  steps: [
    { caption: 'Training left one model file in S3. **Inference**, using it to predict, can happen in different ways. The deciding question: is someone waiting for the answer?', duration: 9500 },
    { caption: 'A **real-time endpoint** keeps machines running the model behind an HTTPS address. The checkout app sends one transaction and gets a fraud score back in milliseconds, while the customer waits.', duration: 11500 },
    { caption: 'The price of always-on: at 3 a.m. there are no requests, yet the machines are still running and still **billed**.', duration: 8500 },
    {
      caption: 'A second job: every night, score every customer\'s risk of leaving, so tomorrow\'s emails can target them. Nobody waits for any single answer.',
      duration: 10000,
      checkpoint: {
        prompt: 'Which serving style fits this nightly job?',
        options: ['A real-time endpoint called once per customer', 'Batch transform over the whole customer file'],
        answer: 1,
        explanation: 'Nobody is waiting, and the input is a whole dataset. A batch job scores it all and then shuts down, with no endpoint running all day.',
      },
    },
    { caption: '**Batch transform**: SageMaker starts machines, runs the model over every row of the file in S3, writes the scores back to S3 and shuts down. You pay only while the job runs.', duration: 11000 },
    { caption: 'The job is done and the machines are gone. Until the next run there is nothing to pay for, because no endpoint exists.', duration: 6000 },
    { caption: 'Two options in between. **Serverless** runs only when requests arrive and scales to zero, but the first request after a quiet spell waits for a **cold start**. **Asynchronous** queues big, slow requests and writes results to S3.', duration: 13000 },
    { caption: 'How to choose: steady live traffic, real-time; rare live traffic, serverless; big slow requests, asynchronous; a whole dataset with nobody waiting, batch.', duration: 10000 },
    { caption: 'The interview answer: same model, served live or offline. Pick by who is waiting, how big each request is, and whether traffic justifies always-on machines.', duration: 9000 },
  ],
  Scene,
});
