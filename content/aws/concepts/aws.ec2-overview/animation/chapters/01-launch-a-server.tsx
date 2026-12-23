'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your instance accent · launch choices info · AWS-managed layers faint
 *   your-managed layers accent · failed AZ danger · healthy copy success
 */

const HOST_VMS = ['VM', 'VM', 'VM', 'VM'];
const CHOICES = [
  { k: 'image', v: 'Linux AMI' },
  { k: 'type', v: 't3.micro: 2 vCPU, 1 GB' },
  { k: 'where', v: 'AZ a' },
  { k: 'firewall', v: 'security group' },
];
const AZ_A: [number, number] = [660, 420];
const AZ_B: [number, number] = [880, 420];
const STACK: { name: string; who: 'aws' | 'you' }[] = [
  { name: 'your app', who: 'you' },
  { name: 'installed software', who: 'you' },
  { name: 'operating system + patches', who: 'you' },
  { name: 'hypervisor (virtualisation)', who: 'aws' },
  { name: 'hardware, network', who: 'aws' },
  { name: 'data-centre building', who: 'aws' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const launch = s >= 1 && s <= 3;
  const multiAz = s === 5;

  return (
    <>
      <SceneTitle sub="rent a virtual server by the second">EC2</SceneTitle>

      {/* step 0: one physical host, many virtual machines */}
      <Box x={500} y={400} w={700} h={260} tone="faint" fill="none" tag="one physical machine in an AWS data centre" show={s === 0} />
      {HOST_VMS.map((v, i) => (
        <Box key={i} x={260 + i * 160} y={370} w={140} h={120} label={i === 1 ? 'yours' : v} sub="own OS" labelSize="sm" tone={i === 1 ? 'accent' : 'ink'} fill={i === 1 ? 'soft' : 'surface'} glow={i === 1} show={s === 0} delay={0.5 + i * 0.3} />
      ))}
      <Box x={500} y={490} w={640} h={44} label="hypervisor: splits the machine into isolated VMs" labelSize="xs" tone="faint" fill="soft" show={s === 0} delay={0.3} />

      {/* steps 1-3: launch choices and the AZs */}
      {CHOICES.map((ch, i) => (
        <Box key={ch.k} x={210} y={230 + i * 105} w={340} h={80} label={ch.v} sub={ch.k} labelSize="sm" tone="info" fill="soft" show={launch} delay={s === 1 ? 0.3 + i * 0.5 : 0} />
      ))}
      <Box x={770} y={420} w={440} h={400} tone="faint" fill="none" dashed tag="Region" show={launch || multiAz} />
      <Box x={AZ_A[0]} y={AZ_A[1]} w={190} h={340} tone={multiAz ? "danger" : "faint"} fill="none" tag="AZ a" show={launch || multiAz} />
      <Box x={AZ_B[0]} y={AZ_B[1]} w={190} h={340} tone="faint" fill="none" tag="AZ b" show={launch || multiAz} />
      {s === 2 && <Travel key="go" path={[[380, 390], [AZ_A[0], 390]]} label="launch" size="xs" tone="info" absorb delay={0.4} duration={1.4} />}
      <NetNode kind="server" x={AZ_A[0]} y={AZ_A[1] - 20} size={100} label="instance" sub={multiAz ? "down" : "running"} tone={multiAz ? 'danger' : 'accent'} glow={s === 2} show={(s >= 2 && s <= 3) || multiAz} delay={s === 2 ? 1.9 : 0} />
      <Label x={AZ_A[0]} y={AZ_A[1] + 110} size="xs" tone="muted" mono show={s === 3}>
        IP 10.0.1.25
      </Label>
      {s === 3 && <Travel key="ssh" path={[[210, 650], [AZ_A[0], 650], [AZ_A[0], AZ_A[1] + 130]]} label="log in, install, run app" size="xs" tone="accent" absorb delay={0.4} duration={1.8} />}

      {/* step 4: IaaS - who manages what */}
      {STACK.map((l, i) => (
        <Box key={l.name} x={400} y={200 + i * 78} w={480} h={64} label={l.name} labelSize="sm" tone={(l.who === 'you' ? 'accent' : 'faint') as Tone} fill="soft" show={s === 4} delay={0.3 + (5 - i) * 0.25} />
      ))}
      <Label x={800} y={278} size="md" tone="accent" weight={650} show={s === 4} delay={2}>
        you manage
      </Label>
      <Label x={800} y={512} size="md" tone="muted" weight={650} show={s === 4} delay={2}>
        AWS manages
      </Label>
      <Label x={500} y={690} size="sm" tone="ink" wrap={860} show={s === 4} delay={2.6}>
        IaaS: infrastructure as a service.
      </Label>

      {/* step 5: one instance = one AZ */}
      <Label x={AZ_A[0]} y={AZ_A[1] + 120} size="sm" tone="danger" weight={650} show={multiAz} delay={0.6}>
        AZ outage
      </Label>
      <NetNode kind="server" x={AZ_B[0]} y={AZ_B[1] - 20} size={100} label="copy" sub="still serving" tone="success" show={multiAz} delay={1.2} />
      <Label x={230} y={420} size="sm" tone="muted" wrap={360} show={multiAz} delay={1.8}>
        An instance lives in one AZ. Run copies in several AZs for availability.
      </Label>

      {/* step 6: summary */}
      <Table
        x={60}
        y={200}
        columns={['you choose', 'example']}
        colW={[300, 580]}
        rowH={66}
        rows={[
          ['image (AMI)', 'what is on the disk'],
          ['instance type', 'how much CPU and memory'],
          ['Availability Zone', 'which data-centre group'],
          ['security group', 'which traffic may reach it'],
        ]}
        highlightCols={{ 0: 'info' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Launch a server',
  steps: [
    {
      caption: '**EC2** (Elastic Compute Cloud) rents you virtual servers. A **hypervisor** splits a big physical machine in an AWS data centre into isolated **virtual machines**. One of them can be yours: an **instance**.',
      duration: 11500,
    },
    {
      caption: 'To launch one you choose: an **image** (what is on the disk, such as plain Linux), an **instance type** (how much CPU and memory), **where** it runs (an Availability Zone) and a **security group** (a firewall).',
      duration: 13000,
    },
    {
      caption: 'Press launch. A minute or two later the instance is **running** inside AZ a. You pay for it while it runs, and you can delete it whenever you like.',
      duration: 10000,
    },
    {
      caption: 'From here it is just a server. It has an IP address; you log in, install software and start your app.',
      duration: 8500,
    },
    {
      caption: 'So who looks after what? AWS runs the building, the hardware and the hypervisor. **You** run the operating system and everything above it, including security patches. That split makes EC2 **IaaS** (infrastructure as a service).',
      duration: 13000,
      checkpoint: {
        prompt: 'Is EC2 IaaS or PaaS, and who installs operating system security patches on your instance?',
        options: ['PaaS: AWS patches the OS', 'IaaS: you patch the OS', 'SaaS: nobody needs to patch'],
        answer: 1,
        explanation: 'EC2 gives you a raw virtual machine. AWS manages the layers below it; the OS and everything above are yours.',
      },
    },
    {
      caption: 'An instance lives in **one** Availability Zone. If that zone has an outage, the instance goes down with it. A second instance in AZ b keeps the app serving.',
      duration: 10500,
    },
    {
      caption: 'The interview answer: EC2 rents virtual servers. You pick an image, a size, an AZ and a firewall, and pay while it runs. It is IaaS: AWS runs the hardware, you manage the OS and everything above it.',
      duration: 11500,
    },
  ],
  Scene,
});
