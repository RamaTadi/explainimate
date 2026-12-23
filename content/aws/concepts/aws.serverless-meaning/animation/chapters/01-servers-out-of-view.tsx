'use client';
import { Box, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   what you manage info · what AWS manages muted (out of view) · your code accent
 *   traffic warning · trade-offs danger · serverless examples success
 * Traffic levels are illustrative.
 */

const LAYERS = ['your code', 'scaling: how many machines', 'runtime (e.g. Python)', 'operating system + patches', 'servers + hardware'];
const layerY = (i: number) => 230 + i * 82;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stack = s <= 1;
  const owner = (i: number): Tone => {
    if (i === 0) return 'accent';
    if (s === 0) return i < 4 ? 'info' : 'muted';
    return 'muted';
  };

  return (
    <>
      <SceneTitle sub="the servers are still there, just not your job">What serverless means</SceneTitle>

      <Label x={500} y={175} size="sm" tone="muted" show={stack}>
        {s === 0 ? 'a server you rent (such as EC2)' : 'serverless (such as Lambda)'}
      </Label>
      {LAYERS.map((t, i) => (
        <Box key={`l${i}`} x={s === 1 && i > 0 ? 560 : 500} y={layerY(i)} w={520} h={64} label={t} labelSize="sm" tone={owner(i)} fill={i === 0 || (s === 0 && i < 4) ? 'soft' : 'surface'} dashed={s === 1 && i > 0} show={stack} delay={s === 1 ? 0.3 + i * 0.15 : i * 0.15} />
      ))}
      <Label x={130} y={(layerY(0) + layerY(3)) / 2} size="sm" tone="info" wrap={160} show={s === 0} delay={0.8}>
        you manage all of this
      </Label>
      <Label x={130} y={layerY(4)} size="sm" tone="muted" show={s === 0} delay={0.8}>
        AWS
      </Label>
      <Label x={130} y={layerY(0)} size="sm" tone="accent" show={s === 1} delay={0.6}>
        you
      </Label>
      <Label x={150} y={(layerY(1) + layerY(4)) / 2} size="sm" tone="muted" wrap={200} show={s === 1} delay={1.2}>
        AWS runs all of this, out of your view
      </Label>

      {/* step 2: scaling with traffic, down to zero */}
      {['morning', 'peak', 'night'].map((t, i) => (
        <Meter key={`t${i}`} x={120} y={250 + i * 140} w={330} value={[0.3, 0.95, 0][i]!} tone="warning" label={`traffic: ${t}`} duration={1.2} delay={i * 0.8} show={s === 2} />
      ))}
      {['morning', 'peak', 'night'].map((_, i) => (
        <Meter key={`c${i}`} x={550} y={250 + i * 140} w={330} value={[0.32, 0.97, 0][i]!} tone="success" label="capacity (and the bill)" valueLabel={i === 2 ? 'zero' : ''} duration={1.2} delay={0.5 + i * 0.8} show={s === 2} />
      ))}
      {s === 2 && [0, 1, 2].map((i) => (
        <Travel key={`a${i}`} path={[[460, 258 + i * 140], [540, 258 + i * 140]]} size="xs" tone="warning" delay={0.3 + i * 0.8} duration={0.5} absorb />
      ))}
      <Label x={500} y={680} size="sm" wrap={820} show={s === 2} delay={2.8}>
        capacity follows traffic automatically, and you pay for use, not for idle machines
      </Label>

      {/* step 3: examples */}
      {[['Lambda', 'run functions'], ['S3', 'store files'], ['DynamoDB', 'database'], ['SQS', 'queues'], ['API Gateway', 'HTTP front door'], ['Fargate', 'containers']].map(([n, d], i) => (
        <Box key={`e${i}`} x={i % 2 === 0 ? 270 : 730} y={250 + Math.floor(i / 2) * 120} w={400} h={90} label={n!} sub={d} labelSize="md" tone="success" fill="soft" show={s === 3} delay={i * 0.25} />
      ))}

      {/* step 4: trade-offs */}
      {['less control: no machine or OS tuning', 'limits: e.g. 15-minute Lambda calls', 'cold starts when new capacity spins up', 'steady heavy load can cost more', 'tied to one provider\'s services'].map((t, i) => (
        <Box key={`d${i}`} x={500} y={230 + i * 92} w={820} h={72} label={t} labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={i * 0.3} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 5} delay={0.2}>
        Serverless means the provider runs the servers out of your view: nothing to provision, automatic scaling (often to zero), and pay per use.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Servers out of view',
  steps: [
    { caption: 'Running an app on a server you rent, such as an EC2 instance: AWS supplies the hardware, but **you** pick the size, patch the operating system, install the runtime and decide how many machines to run.', duration: 12500 },
    {
      caption: '**Serverless**: you hand over only your code. The servers, operating system, runtime and scaling **still exist**; AWS runs them out of your view.',
      duration: 11500,
      checkpoint: {
        prompt: 'In a serverless service, what happens to the servers?',
        options: ['There are none', 'They still exist; AWS runs and hides them', 'You rent them by the hour as before'],
        answer: 1,
        explanation: 'Serverless is about who manages the servers, not whether they exist.',
      },
    },
    { caption: 'Capacity follows traffic by itself: a little in the morning, a lot at peak, and often **zero** at night. You pay for actual use, per request or per second, not for idle machines.', duration: 12000 },
    { caption: 'On AWS, Lambda, S3, DynamoDB, SQS and API Gateway are serverless, and Fargate runs containers without servers to manage. A whole app can be built from them.', duration: 10500 },
    { caption: 'What you give up: control over machines, hard limits such as a Lambda call\'s 15 minutes, **cold starts** when new capacity spins up, higher cost at steady heavy load, and code tied to one provider.', duration: 12500 },
    { caption: 'The interview answer: serverless doesn\'t mean no servers; the provider runs them out of view. Nothing to provision or patch, capacity scales automatically, often to zero, and you pay per use, trading away control.', duration: 12000 },
  ],
  Scene,
});
