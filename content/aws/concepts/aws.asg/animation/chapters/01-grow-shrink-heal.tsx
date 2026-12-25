'use client';
import { Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   launch template info · Auto Scaling group accent · instances ink (newly launched glow accent)
 *   copies travelling from the template warning · traffic level muted/danger · unhealthy instance danger
 * Traffic levels are illustrative.
 */

const TEMPLATE = 'image: web-v7 AMI\ntype: t3.small\nsecurity group: web\nuser data: start app';
// six slots: AZ a on the left column, AZ b on the right
const SLOTS: [number, number][] = [
  [520, 300],
  [800, 300],
  [520, 420],
  [800, 420],
  [520, 540],
  [800, 540],
];
const DESIRED = [0, 2, 2, 4, 4, 4, 2, 2];
const SHOWN_DESIRED = [0, 2, 4, 4, 4, 4, 2, 2];
const TRAFFIC = [0.2, 0.3, 0.9, 0.9, 0.85, 0.85, 0.15, 0.3];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = DESIRED[s]!;
  const sick = s === 4 ? 2 : -1;
  const replaced = s === 5;

  const toneOf = (i: number): Tone => (i === sick ? 'danger' : 'ink');
  const isNew = (i: number) => (s === 1 && i < 2) || (s === 3 && i >= 2) || (replaced && i === 2);

  return (
    <>
      <SceneTitle sub="the right number of identical instances, automatically">Auto Scaling group</SceneTitle>

      <CodeBlock x={30} y={200} w={300} code={TEMPLATE} lang="text" lineNumbers={false} title="launch template" size="xs" lineH={38} highlight={s === 0 ? [1, 2, 3, 4] : []} highlightTone="info" />
      <Label x={180} y={460} size="xs" tone="info" show={s === 0} delay={0.8} wrap={290}>
        the recipe for one instance
      </Label>

      {/* the group */}
      <Box x={660} y={420} w={560} h={420} fill="none" dashed tone="accent" tag="Auto Scaling group" show={s >= 1} glow={s === 1} />
      <Label x={520} y={240} size="xs" tone="faint" show={s >= 1}>
        AZ a
      </Label>
      <Label x={800} y={240} size="xs" tone="faint" show={s >= 1}>
        AZ b
      </Label>

      {SLOTS.map(([x, y], i) => (
        <NetNode
          key={i === 2 && s >= 5 ? 'i2-new' : `i${i}`}
          kind="server"
          x={x}
          y={y}
          size={70}
          tone={toneOf(i)}
          glow={isNew(i) || i === sick}
          label={i === sick ? 'unhealthy' : replaced && i === 2 ? 'replacement' : undefined}
          show={i < n}
          delay={isNew(i) ? 1.6 + (i % 2) * 0.3 : 0}
        />
      ))}

      {/* copies travel from the template into the group */}
      {SLOTS.map(([x, y], i) =>
        isNew(i) ? <Travel key={`t${s}-${i}`} path={[[330, 300], [x - 45, y]]} label="launch" size="xs" tone="warning" absorb delay={0.3 + (i % 2) * 0.3} duration={1.3} /> : null,
      )}

      {/* the three numbers */}
      <Label x={660} y={665} size="sm" mono show={s >= 1}>
        {`min 2 · desired ${SHOWN_DESIRED[s]} · max 6`}
      </Label>
      <Meter x={60} y={600} w={260} value={TRAFFIC[s]!} tone={TRAFFIC[s]! > 0.8 ? 'danger' : 'muted'} label="traffic (illustrative)" duration={1.4} />

      <Label x={180} y={680} size="xs" tone="accent" show={s === 2} delay={1.2} wrap={300}>
        a scaling policy sets desired = 4
      </Label>
      <Label x={180} y={680} size="xs" tone="accent" show={s === 3} delay={2.2} wrap={300}>
        new instances join the load balancer
      </Label>
      <Label x={180} y={680} size="xs" tone="danger" show={s === 5} wrap={300}>
        healthy 3 &lt; desired 4: replace it
      </Label>
      <Label x={180} y={680} size="xs" tone="muted" show={s === 6} delay={1} wrap={300}>
        2 instances terminated: no longer billed
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        An ASG keeps desired = healthy instances, between min and max, built from a launch template and spread across AZs. It grows, shrinks and heals by itself.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow, shrink, heal',
  steps: [
    { caption: 'Start with the recipe. A **launch template** says how to build one instance: the machine image (AMI) with the app installed, the instance type, the security group, and a start-up script called **user data**.', duration: 12000 },
    { caption: 'An **Auto Scaling group** (ASG) runs copies of that recipe. You set a **minimum**, a **maximum** and a **desired capacity**: min 2, desired 2, max 6. It launches two, one in each Availability Zone.', duration: 12500 },
    { caption: 'Traffic spikes and the instances are overloaded. A **scaling policy**, a rule watching a metric such as CPU, raises the desired capacity to 4.', duration: 10500 },
    { caption: 'The group sees 2 running but 4 desired, so it launches two more from the same template. They register with the load balancer\'s target group and start taking traffic.', duration: 12000 },
    {
      caption: 'One instance fails its health check. Desired is still 4.',
      duration: 7500,
      checkpoint: {
        prompt: 'An instance in the group fails its health check. What does the Auto Scaling group do?',
        options: ['Nothing until someone fixes it', 'Terminates it and launches a replacement', 'Raises the maximum to 7'],
        answer: 1,
        explanation: 'The group only ever compares healthy instances with the desired number. 3 healthy is less than 4, so it replaces the broken one.',
      },
    },
    { caption: 'Healthy count 3 is below desired 4, so the group **terminates** the broken instance and launches a **replacement**. Self-healing works only because every instance is a disposable copy.', duration: 12000 },
    { caption: 'At night traffic drops and desired falls back to 2. The group **terminates** two instances, and you stop paying for them. It never goes below the minimum or above the maximum.', duration: 11500 },
    { caption: 'The interview answer: an Auto Scaling group keeps a desired number of identical instances between a min and a max, built from a launch template and spread across AZs. It scales out, scales in and replaces unhealthy instances.', duration: 13000 },
  ],
  Scene,
});
