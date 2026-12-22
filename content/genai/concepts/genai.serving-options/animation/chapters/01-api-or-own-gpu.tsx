'use client';
import { Box, Label, LineChart, NetNode, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your app ink · hosted API info · self-hosted GPU success
 *   prompts in flight warning · the break-even point accent · risks danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Prices are illustrative: API $5 per million tokens; one GPU server $2,000 per month.
 * Break-even = 2000 / 5 = 400 million tokens a month (computed in Python).
 */

const CX = 140; // chart left
const CY = 210; // chart top
const CW = 740;
const CH = 330;
const sx = (m: number) => CX + (m / 1000) * CW;
const sy = (d: number) => CY + CH - (d / 5000) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 2;
  const chart = s >= 3 && s <= 5;
  return (
    <>
      <SceneTitle sub="pay per token, or pay for the GPU">Hosted API vs self-hosting</SceneTitle>

      {/* two lanes: the two ways to run a model */}
      <Swimlane x={50} y={160} w={440} h={500} title="hosted API" sub="the provider runs the model" tone="info" show={lanes} active={s === 1} dim={s === 2} />
      <Swimlane x={510} y={160} w={440} h={500} title="self-hosted" sub="your GPUs, an open-weight model" tone="success" show={lanes} active={s === 2} dim={s === 1} />
      <Place show={lanes}>
        <NetNode kind="client" x={150} y={330} label="your app" size={90} />
        <NetNode kind="cloud" x={380} y={330} label="provider" tone="info" size={90} />
        <NetNode kind="client" x={610} y={330} label="your app" size={90} />
        <NetNode kind="cpu" x={840} y={330} label="your GPU" tone="success" size={90} />
      </Place>
      {s === 1 && <Travel key="p1" path={[[200, 330], [330, 330]]} tone="warning" label="prompt" duration={1} />}
      {s === 2 && <Travel key="p2" path={[[660, 330], [790, 330]]} tone="warning" label="prompt" duration={1} />}
      <Place show={s >= 1 && lanes}>
        <Label x={70} y={470} anchor="start" size="sm" tone="success">+ nothing to operate</Label>
        <Label x={70} y={515} anchor="start" size="sm" tone="success">+ often the strongest models</Label>
        <Label x={70} y={560} anchor="start" size="sm" tone="danger">− data leaves your network</Label>
        <Label x={70} y={605} anchor="start" size="sm" tone="danger">− provider's limits and changes</Label>
      </Place>
      <Place show={s === 2}>
        <Label x={530} y={470} anchor="start" size="sm" tone="success">+ data stays inside</Label>
        <Label x={530} y={515} anchor="start" size="sm" tone="success">+ pin a version, fine-tune freely</Label>
        <Label x={530} y={560} anchor="start" size="sm" tone="danger">− GPU bill even when idle</Label>
        <Label x={530} y={605} anchor="start" size="sm" tone="danger">− you run it: scaling, on-call</Label>
      </Place>

      {/* cost vs volume */}
      <Place show={chart}>
        <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[0, 1000]} yDomain={[0, 5000]} xLabel="million tokens per month →" yLabel="dollars per month (illustrative)" series={[
          { id: 'api', points: [[0, 0], [1000, 5000]], tone: 'info', label: 'API' },
          { id: 'gpu', points: [[0, 2000], [1000, 2000]], tone: 'success', label: 'GPU' },
        ]} />
        <Label x={CX - 14} y={sy(2000)} anchor="end" size="sm" tone="success" mono>$2k</Label>
        <Label x={CX - 14} y={sy(5000)} anchor="end" size="sm" tone="info" mono>$5k</Label>
      </Place>
      <Place show={s === 4}>
        <Box x={sx(50)} y={sy(250)} w={20} h={20} radius={10} tone="info" fill="solid" />
        <Box x={sx(50)} y={sy(2000)} w={20} h={20} radius={10} tone="success" fill="solid" />
        <Label x={CX + 30} y={sy(4400)} anchor="start" size="sm" tone="info">at 50M tokens: API $250</Label>
        <Label x={CX + 30} y={sy(3700)} anchor="start" size="sm" tone="success">at 50M tokens: GPU $2,000</Label>
      </Place>
      <Place show={s === 5}>
        <Box x={sx(400)} y={sy(2000)} w={26} h={26} radius={13} tone="accent" fill="solid" glow />
        <Label x={sx(400) - 24} y={sy(2000) - 44} anchor="end" size="sm" tone="accent" weight={650}>break-even ≈ 400M</Label>
        <Label x={sx(700)} y={sy(2000) + 60} size="sm" tone="success" wrap={300} delay={0.6}>self-hosting cheaper, if GPUs stay busy</Label>
      </Place>
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.8}>
        the API line grows with every token; the GPU bill is flat until you need another server
      </Label>
      <Label x={500} y={640} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.2}>
        not on the chart: engineers' time to run it
      </Label>

      {/* how to decide */}
      <Table x={70} y={200} colW={[430, 430]} rowH={62} show={s === 6} columns={['favours the API', 'favours self-hosting']} rows={[
        ['low or spiky volume', 'high, steady volume'],
        ['small team, move fast', 'team that can run GPUs'],
        ['need the strongest model', 'data must stay in-house'],
        ['prove the product first', 'need a customised model'],
      ]} />
      <Label x={500} y={570} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        common path: start on an API, move steady high-volume work in-house later
      </Label>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>API: pay per token, nothing to run</Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="info">but data leaves, limited control</Label>
        <Label x={90} y={440} anchor="start" size="sm" tone="success">self-host: data stays, full control, fixed GPU bill</Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="accent">low volume → API; high steady volume → maybe self-host</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Two ways to run a model',
  steps: [
    { caption: 'Your app needs a large language model. Two ways to run it: call a **hosted API**, or **self-host** an open-weight model, one whose weights you can download, on GPUs you rent or own.', duration: 10500 },
    { caption: 'Hosted API: your prompt travels to the provider, who runs the model and bills **per token**. Nothing to operate, often the strongest models. But your data **leaves your network**, and the provider sets the limits.', duration: 12000 },
    { caption: 'Self-hosted: the prompt stays on your own GPU. Data stays in, and you can pin and fine-tune the model. But you pay for the GPU **every hour, busy or idle**, and your team runs it.', duration: 11500 },
    { caption: 'Cost against volume, with illustrative prices: the API at $5 per million tokens is a line rising from zero. One GPU server at $2,000 a month is **flat**, whether you send one token or a billion.', duration: 12000 },
    {
      caption: 'At 50 million tokens a month the API costs **$250**, the GPU server still **$2,000**. At low volume the API wins easily.',
      checkpoint: {
        prompt: 'A new app sends about 50 million tokens a month. Which is cheaper with these prices?',
        options: ['The hosted API', 'Self-hosting', 'They cost the same'],
        answer: 0,
        explanation: '50 × $5 = $250 on the API, against a $2,000 fixed GPU bill. A fixed cost only pays off at high volume.',
      },
      duration: 10000,
    },
    { caption: 'The lines cross near **400 million tokens a month**. Above that, self-hosting is cheaper on hardware, but only if the GPUs stay busy, and the engineers who run them are an extra cost.', duration: 12000 },
    { caption: 'So the decision weighs more than price: volume and how steady it is, whether data must stay in-house, the team\'s skills, and whether an open-weight model is good enough for the task.', duration: 11000 },
    { caption: 'Interview answer: an API is pay-per-token with nothing to run, but data leaves and control is limited. Self-hosting keeps data in and gives control at a fixed GPU and people cost. Low or spiky volume favours the API.', duration: 12000 },
  ],
  Scene,
});
