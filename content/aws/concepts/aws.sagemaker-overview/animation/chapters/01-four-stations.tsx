'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stations idle muted, the active station accent · S3 ink · data / model files in flight warning
 *   training machines info · app and predictions success
 * House sizes and prices are illustrative.
 */

const SY = 320;
const ST = [
  { id: 'nb', x: 150, label: 'notebook', sub: 'explore, write code' },
  { id: 'tr', x: 390, label: 'training job', sub: 'big machines' },
  { id: 'rg', x: 630, label: 'model registry', sub: 'versions' },
  { id: 'ep', x: 870, label: 'endpoint', sub: 'predictions' },
];
const S3Y = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const conv = s >= 1 && s <= 6;
  const active = c.pick<string>({ 1: '', 2: 'nb', 3: 'tr', 5: 'tr', 6: 'ep' });

  const tone = (id: string): Tone => (active === id ? 'accent' : 'muted');

  return (
    <>
      <SceneTitle sub="a managed machine for every stage of building your own model">Amazon SageMaker</SceneTitle>

      {/* step 0: model, training, inference */}
      <Table x={60} y={220} columns={['size m²', 'price']} colW={[150, 150]} rowH={52} rows={[[60, '120k'], [80, '160k'], [100, '200k']]} label="past examples" show={s === 0} />
      <Arrow from={[370, 330]} to={[500, 330]} label="training" tone="info" show={s === 0} delay={0.6} />
      <Box x={630} y={330} w={220} h={90} label="model" sub="learned: price from size" tone="accent" show={s === 0} delay={1} />
      <Arrow from={[630, 380]} to={[630, 470]} label="inference" labelOffset={60} tone="success" show={s === 0} delay={1.6} />
      <Box x={630} y={520} w={300} h={70} label="new house, 90 m² → 180k" labelSize="sm" tone="success" show={s === 0} delay={2} />

      {/* the conveyor */}
      {ST.map((st, i) => (
        <Box key={st.id} x={st.x} y={SY} w={200} h={100} label={st.label} sub={st.sub} labelSize="sm" tone={tone(st.id)} glow={active === st.id} show={conv} delay={s === 1 ? i * 0.3 : 0} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[ST[i]!.x + 100, SY]} to={[ST[i + 1]!.x - 100, SY]} tone="faint" show={conv} delay={s === 1 ? 0.3 + i * 0.3 : 0} />
      ))}
      <Box x={390} y={S3Y} w={660} h={60} label="S3: data and model files" labelSize="sm" tone="ink" show={conv} delay={s === 1 ? 1.2 : 0} />
      <NetNode kind="client" x={870} y={560} size={80} label="your app" tone="success" show={conv && s >= 6} />

      {s === 2 && <Travel key="d2" path={[[150, S3Y - 30], [150, SY + 50]]} label="data" size="xs" tone="warning" absorb delay={0.4} duration={0.9} />}
      {s === 3 && <Travel key="d3" path={[[360, S3Y - 30], [360, SY + 50]]} label="data" size="xs" tone="warning" absorb delay={0.4} duration={0.9} />}
      {s === 3 && <Travel key="m3" path={[[420, SY + 50], [420, S3Y - 30]]} label="model file" size="xs" tone="warning" absorb delay={3} duration={0.9} />}
      <Meter x={290} y={200} w={200} h={18} value={s === 3 ? 1 : 0} tone={s === 3 ? 'info' : 'muted'} label="GPU machines" valueLabel={s === 3 ? 'on' : 'off'} show={s >= 3 && s <= 5} />
      <Label x={390} y={445} size="xs" tone="success" show={s === 5} delay={0.4}>
        billing for them stops
      </Label>

      <Label x={630} y={400} size="sm" mono tone="accent" show={s === 6} delay={1}>
        v1 · v2 approved
      </Label>
      {s === 6 && <Travel key="m6" path={[[630, S3Y - 30], [630, SY + 50]]} label="model v2" size="xs" tone="warning" absorb delay={0.3} duration={0.9} />}
      {s === 6 && <Travel key="dep" path={[[730, SY], [770, SY]]} label="approved" size="xs" tone="accent" absorb delay={1.4} duration={0.6} />}
      {s === 6 && <Travel key="req" path={[[870, 520], [870, SY + 50]]} label="90 m²?" size="xs" tone="success" absorb delay={2.3} duration={0.8} />}
      {s === 6 && <Travel key="ans" path={[[905, SY + 50], [905, 520]]} label="180k" size="xs" tone="success" absorb delay={3.3} duration={0.8} />}

      <Table
        x={60}
        y={190}
        columns={['option', 'use it when']}
        colW={[330, 550]}
        rowH={74}
        rows={[
          ['managed AI API', 'a common task, no training'],
          ['SageMaker', 'your own model, managed machines'],
          ['DIY on EC2', 'full control, you run everything'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        SageMaker is AWS&apos;s managed ML platform: a notebook to explore, training jobs that start big machines only while training and save the model to S3, a registry of versions, and endpoints that serve predictions.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four stations, one platform',
  steps: [
    { caption: 'First, three words. A **model** is a program learned from examples, here one that predicts a house price from its size. **Training** is the learning step. **Inference** is using the model on new data.', duration: 12000 },
    { caption: '**SageMaker** is AWS\'s managed platform for building your own models. It is a conveyor of four stations, with data and model files waiting in S3 between them.', duration: 10000 },
    { caption: '**Notebook.** A small, cheap machine (SageMaker Studio) where you read the data from S3, explore it and write the training code.', duration: 9000 },
    { caption: '**Training job.** SageMaker starts big machines, often with GPUs, chips that speed up training. They read the data from S3, learn, and save the trained model file back to S3.', duration: 11500 },
    {
      caption: 'The training job finishes at 3 a.m.',
      duration: 6000,
      checkpoint: {
        prompt: 'What happens to the expensive GPU machines when the job ends?',
        options: ['They keep running until someone stops them', 'SageMaker shuts them down and billing stops', 'They start serving predictions'],
        answer: 1,
        explanation: 'A training job owns its machines only for the job. The model file is already safe in S3.',
      },
    },
    { caption: 'SageMaker shuts the training machines down. You pay only for the minutes they trained. The model file stays in S3.', duration: 8500 },
    { caption: 'The **model registry** records the version, its score and an approval status. The approved version goes to an **endpoint**, an always-on web service: your app sends 90 m² and gets back a price.', duration: 12500 },
    { caption: 'Where SageMaker fits: managed AI APIs when the task is common and needs no training; SageMaker for your own model on managed machines; plain EC2 when you want to run every machine yourself.', duration: 11000 },
    { caption: 'The interview answer: notebook, training job, registry, endpoint, each stage on the right machine, with S3 in between.', duration: 8000 },
  ],
  Scene,
});
