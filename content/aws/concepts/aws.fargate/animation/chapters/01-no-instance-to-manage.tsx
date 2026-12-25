'use client';
import { BarChart, Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ECS info · tasks accent · EC2 servers you manage warning
 *   Fargate capacity muted (dashed: AWS manages it) · waste / limits danger · image warning
 * Task sizes and the cost ratio are illustrative; the 4x ratio follows from
 * billing being proportional to requested CPU and memory times duration.
 */

const ECS: [number, number] = [150, 300];
const SLOTS = [470, 650, 830];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fargate = s >= 1 && s <= 2;

  return (
    <>
      <SceneTitle sub="you size the task; AWS finds the machine">Fargate: serverless containers</SceneTitle>

      {/* step 0: the EC2 way */}
      {[0, 1].map((i) => (
        <Box key={`ec2-${i}`} x={420 + i * 300} y={380} w={260} h={200} tone="warning" fill="none" tag="EC2 instance: yours" show={s === 0} delay={i * 0.2} />
      ))}
      <Box x={360} y={400} w={110} h={60} label="task" labelSize="sm" tone="accent" show={s === 0} delay={0.5} />
      <Box x={660} y={400} w={110} h={60} label="task" labelSize="sm" tone="accent" show={s === 0} delay={0.6} />
      <Label x={480} y={400} size="xs" tone="danger" show={s === 0} delay={1}>idle</Label>
      <Label x={780} y={400} size="xs" tone="danger" show={s === 0} delay={1}>idle</Label>
      <Label x={570} y={530} size="sm" tone="warning" wrap={560} show={s === 0} delay={1.3}>you pick types, patch, scale, and pay for the empty space</Label>

      {/* steps 1-2: Fargate */}
      <NetNode kind="cloud" x={ECS[0]} y={ECS[1]} size={100} label="ECS" sub="run 3 tasks" tone="info" show={fargate} />
      <Box x={ECS[0]} y={ECS[1] + 170} w={220} h={90} label="0.5 vCPU, 1 GB" sub="per task (requested)" labelSize="sm" tone="info" show={fargate} />
      {SLOTS.map((x, i) => (
        <Box key={`cap${i}`} x={x} y={330} w={150} h={150} tone="muted" fill="none" dashed show={fargate} delay={0.8 + i * 0.3} />
      ))}
      {SLOTS.map((x, i) => (
        <Box key={`t${i}`} x={x} y={315} w={110} h={60} label="task" labelSize="sm" tone="accent" show={fargate} delay={1.6 + i * 0.3} />
      ))}
      {SLOTS.map((x, i) => (
        <Travel key={`img${i}-${s}`} path={[[ECS[0] + 55, ECS[1]], [x, 250]]} label="image" size="xs" tone="warning" absorb show={s === 1} delay={0.6 + i * 0.3} duration={1} />
      ))}
      <Label x={650} y={200} size="sm" tone="muted" show={s === 1} delay={2.4}>no EC2 instance in your account</Label>
      {SLOTS.map((x, i) => (
        <Label key={`ip${i}`} x={x} y={375} size="xs" mono tone="ink" show={s === 2} delay={0.3 + i * 0.2}>{`10.0.1.${11 + i}`}</Label>
      ))}
      <Label x={650} y={460} size="sm" tone="ink" wrap={520} show={s === 2} delay={1}>each task: its own isolated environment, own network interface and security group</Label>

      {/* steps 3-4: billing */}
      <Meter x={120} y={250} w={760} value={s >= 3 && s <= 4 ? 1 : 0} tone="muted" label="billed per second: image pull starts → task stops" duration={3} show={s >= 3 && s <= 4} />
      <BarChart
        x={200}
        y={340}
        w={600}
        h={240}
        max={4}
        format={(v) => `${v}x`}
        bars={[
          { label: '0.5 vCPU, 1 GB, 2 h', value: 1, tone: 'accent' },
          { label: '2 vCPU, 4 GB, 2 h', value: 4, tone: 'accent' },
          { label: '0.5 vCPU, 1 GB, 8 h', value: 4, tone: 'accent' },
        ]}
        yLabel="relative cost"
        show={s === 3}
        delay={0.5}
      />
      <Box x={500} y={450} w={420} h={110} tone="accent" fill="none" show={s === 4} />
      <Meter x={320} y={430} w={360} value={s === 4 ? 0.1 : 0} tone="success" label="CPU actually used" valueLabel="10%" show={s === 4} delay={0.3} />
      <Label x={500} y={480} size="sm" tone="danger" show={s === 4} delay={1.2}>billed for all 2 vCPU requested</Label>

      {/* step 5: trade-offs */}
      {[
        { t: 'no host access: no SSH, no per-host agents, no GPUs', tone: 'danger' as const },
        { t: 'slower start: each task pulls its image fresh', tone: 'danger' as const },
        { t: 'higher unit price than busy EC2 (Fargate Spot is cheaper)', tone: 'danger' as const },
        { t: 'nothing to patch, no cluster capacity to plan', tone: 'success' as const },
      ].map((r, i) => (
        <Label key={r.t} x={500} y={250 + i * 90} size="sm" tone={r.tone} wrap={820} show={s === 5} delay={0.3 + i * 0.4}>{r.t}</Label>
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        Fargate: set CPU and memory per task, AWS supplies isolated capacity, you pay per second for what you request. No servers, less control.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A task with no server to manage',
  steps: [
    { caption: 'With ECS on EC2, servers come first: you choose instance types, start enough of them, patch them, and pay for every instance even when much of it sits idle.', duration: 10500 },
    { caption: '**AWS Fargate** removes that layer. The task definition says each task needs, say, half a vCPU and 1 GB. ECS asks for capacity of that size, AWS pulls the image and starts the task. There is no instance in your account.', duration: 13500 },
    { caption: 'Each task runs in its **own isolated environment** and gets its **own network interface**, with a private IP and a security group, so traffic is controlled per task.', duration: 11000 },
    { caption: 'Billing: per second, for the CPU and memory the task **requests**, from image pull until it stops. Four times the size, or four times as long, costs four times as much.', duration: 12000, notes: 'Relative costs are illustrative; they follow from billing being proportional to requested resources times duration.' },
    {
      caption: 'This task requests 2 vCPU but uses only 10% of them. You still pay for all **2 vCPU**. On Fargate, right-sizing tasks is the main cost lever.',
      duration: 11000,
      checkpoint: {
        prompt: 'A Fargate task requests 2 vCPU but uses only 10% of it all day. What are you billed for?',
        options: ['10% of 2 vCPU', 'The full 2 vCPU requested', 'Nothing while it is idle'],
        answer: 1,
        explanation: 'Fargate bills the requested CPU and memory for as long as the task runs, not what it actually uses.',
      },
    },
    { caption: 'The trade-offs: no access to the host, slower starts because every task pulls its image fresh, and a higher price per unit than well-used EC2. In return: nothing to patch and no cluster capacity to plan.', duration: 13000 },
    { caption: 'The interview answer: Fargate runs ECS tasks or EKS pods without servers you manage. You set CPU and memory per task, AWS supplies isolated capacity, and you pay per second for what you request.', duration: 12000 },
  ],
  Scene,
});
