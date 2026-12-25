'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your app muted · Bedrock API accent · models info (the chosen one glows)
 *   prompt in flight warning · response success · self-hosting burden danger
 */

const CODE = `br = boto3.client("bedrock-runtime")
resp = br.converse(
    modelId=MODEL_ID,
    messages=[{"role": "user",
               "content": [{"text": prompt}]}],
)
print(resp["output"]["message"]["content"][0]["text"])`;

const APP: [number, number] = [130, 400];
const API: [number, number] = [430, 400];
const MODELS = ['model A', 'model B', 'model C', 'model D'];
const my = (i: number) => 230 + i * 115;
const MX = 800;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s === 1 || s === 3 || s === 4;
  const chosen = s === 3 ? 2 : 0;

  return (
    <>
      <SceneTitle sub="foundation models from several providers behind one serverless API">Amazon Bedrock</SceneTitle>

      {/* step 0: hosting one yourself */}
      {['find GPU machines', 'download model weights', 'serve and scale it', 'patch and monitor'].map((t, i) => (
        <Box key={t} x={500} y={220 + i * 95} w={560} h={72} label={t} labelSize="sm" tone="danger" show={s === 0} delay={i * 0.3} />
      ))}
      <Label x={500} y={620} size="sm" tone="danger" wrap={800} show={s === 0} delay={1.4}>
        just to summarise support tickets with a large language model
      </Label>

      {/* the flow */}
      <NetNode kind="client" x={APP[0]} y={APP[1]} size={90} label="your app" tone="muted" show={flow} />
      <Box x={API[0]} y={API[1]} w={200} h={120} label="Bedrock" sub="one API" tone="accent" show={flow} />
      {MODELS.map((m, i) => (
        <Box key={m} x={MX} y={my(i)} w={220} h={80} label={m} sub={i === 0 ? 'Amazon' : 'other providers'} labelSize="sm" tone="info" glow={flow && i === chosen && s !== 4} glowTone="info" show={flow} delay={s === 1 ? 0.3 + i * 0.2 : 0} />
      ))}
      <Arrow from={[APP[0] + 50, APP[1]]} to={[API[0] - 105, API[1]]} tone="faint" show={flow} />
      {MODELS.map((m, i) => (
        <Arrow key={`a${m}`} from={[API[0] + 100, API[1]]} to={[MX - 115, my(i)]} tone={i === chosen && s !== 4 ? 'info' : 'faint'} show={flow} />
      ))}
      {(s === 1 || s === 3) && <Travel key={`p${s}`} path={[[APP[0] + 50, APP[1] - 20], [API[0] - 100, API[1] - 20]]} label="prompt" size="xs" tone="warning" absorb delay={0.6} duration={0.9} />}
      {(s === 1 || s === 3) && <Travel key={`m${s}`} path={[[API[0] + 100, API[1]], [MX - 115, my(chosen)]]} label="prompt" size="xs" tone="warning" absorb delay={1.6} duration={0.9} />}
      {(s === 1 || s === 3) && <Travel key={`r${s}`} path={[[API[0] - 100, API[1] + 30], [APP[0] + 50, APP[1] + 30]]} label="summary" size="xs" tone="success" absorb delay={2.8} duration={0.9} />}
      <Label x={API[0]} y={API[1] + 110} size="sm" mono tone="accent" show={s === 3} delay={0.3}>
        only modelId changed
      </Label>

      {/* step 2: the code */}
      <CodeBlock x={40} y={190} w={920} code={CODE} highlight={[3]} show={s === 2} />

      {/* step 4: what you do not manage */}
      <Label x={API[0]} y={API[1] + 100} size="sm" tone="success" show={s === 4} delay={0.2}>
        no GPUs, no endpoints
      </Label>
      <Label x={API[0]} y={API[1] + 140} size="sm" tone="success" show={s === 4} delay={0.5}>
        pay per token
      </Label>
      <Label x={API[0]} y={API[1] - 110} size="sm" tone="muted" wrap={300} show={s === 4} delay={0.8}>
        prompts not used to train the models
      </Label>

      {/* step 5: question */}
      <Box x={500} y={330} w={800} h={110} label="predict machine failures from YOUR sensor data" sub="a model trained from scratch, on machines you choose" tone="info" show={s === 5} />

      <Table
        x={60}
        y={190}
        columns={['', 'Bedrock', 'SageMaker']}
        colW={[200, 370, 310]}
        rowH={70}
        rows={[
          ['you get', 'ready foundation models', 'a platform to build'],
          ['machines', 'none to manage', 'you choose them'],
          ['you pay for', 'tokens', 'machine hours'],
          ['best for', 'text and chat tasks', 'your own models'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 6}
      />

      {[
        ['Knowledge Bases', 'answers from your own documents (RAG)'],
        ['Agents', 'the model calls your APIs step by step'],
        ['Guardrails', 'filters unsafe or off-topic content'],
        ['Customisation', 'fine-tune on your examples'],
      ].map(([t, d], i) => (
        <Box key={t} x={500} y={230 + i * 105} w={800} h={84} label={t} sub={d} tone="accent" show={s === 7} delay={i * 0.3} />
      ))}

      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Bedrock is serverless access to foundation models from several providers through one API: send a prompt, pay per token, manage no GPUs. SageMaker is for training and hosting your own models.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One API, many models',
  steps: [
    { caption: 'You want to summarise support tickets with a **large language model** (LLM). Running one yourself means GPU machines, huge model files, scaling and patching.', duration: 10000 },
    { caption: '**Bedrock** offers **foundation models**, large models pre-trained on broad data that do many tasks from a **prompt**, from several providers behind one API. Your app sends a prompt and gets the answer back.', duration: 12000 },
    { caption: 'In code it is one call with boto3: `converse`, naming a `modelId` and passing the messages. The reply\'s text is the summary.', duration: 9000 },
    { caption: 'Want to try another model? Change `modelId`. The app code and the API stay the same, which makes comparing models cheap.', duration: 9000 },
    { caption: 'AWS runs the GPUs and the scaling. You pay per **token**, a small chunk of text, sent and received. Your prompts are not used to train the providers\' models.', duration: 10000 },
    {
      caption: 'A different job: predict machine failures from your own sensor readings, with a model trained from scratch on hardware you choose.',
      duration: 8500,
      checkpoint: {
        prompt: 'Bedrock or SageMaker for this job?',
        options: ['Bedrock: send the sensor data as a prompt', 'SageMaker: train and host your own model'],
        answer: 1,
        explanation: 'Bedrock serves ready foundation models. A specialised model trained on your own data, on machines you control, is SageMaker\'s job.',
      },
    },
    { caption: 'Bedrock gives you ready foundation models with nothing to manage, paid per token. SageMaker is a platform to train and host **your own** models on machines you choose, paid per machine hour.', duration: 11500 },
    { caption: 'Around Bedrock sit building blocks: Knowledge Bases for answers from your documents, Agents that call your APIs, Guardrails that filter content, and fine-tuning.', duration: 10500 },
    { caption: 'The interview answer: Bedrock is one serverless API to many foundation models, paid per token; SageMaker is where you build and host your own.', duration: 8500 },
  ],
  Scene,
});
