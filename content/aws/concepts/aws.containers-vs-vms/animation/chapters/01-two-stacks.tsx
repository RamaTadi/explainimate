'use client';
import { Box, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hardware and shared layers ink · guest operating systems (VM side) warning
 *   the shared kernel (container side) accent · apps info · libraries muted · isolation risk danger
 * Start-up times are illustrative.
 */

const VM_COLS = [130, 270, 410];
const CT_COLS = [600, 740, 880];
const COL_W = 124;
const Y = { hw: 650, base: 590, mid: 535, lib: 425, app: 375 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const vmSide = s >= 1 && s <= 5;
  const ctSide = s >= 2 && s <= 6;
  const race = s === 4;
  const appTone: Tone = 'info';

  return (
    <>
      <SceneTitle sub="who carries an operating system?">Containers vs virtual machines</SceneTitle>

      {/* step 0: the goal */}
      <Box x={500} y={560} w={700} h={70} label="one physical machine" tone="ink" show={s === 0} />
      {[300, 500, 700].map((x, i) => (
        <Box key={`g${i}`} x={x} y={420} w={160} h={70} label={`app ${'ABC'[i]}`} tone={appTone} show={s === 0} delay={0.3 + i * 0.2} />
      ))}
      <Label x={500} y={300} size="sm" wrap={760} show={s === 0} delay={1}>run all three without them interfering, and the same everywhere</Label>

      {/* VM stack */}
      <Label x={270} y={200} size="md" weight={650} tone="warning" show={vmSide}>virtual machines</Label>
      <Box x={270} y={Y.hw} w={410} h={50} label="hardware" labelSize="sm" tone="ink" show={vmSide} />
      <Box x={270} y={Y.base} w={410} h={50} label="hypervisor" labelSize="sm" tone="ink" show={vmSide} delay={0.2} />
      {VM_COLS.map((x, i) => (
        <Box key={`vos${i}`} x={x} y={510} w={COL_W} h={90} label="guest OS" sub="full kernel" labelSize="sm" tone="warning" glow={s === 1} show={vmSide} delay={0.4 + i * 0.15} />
      ))}
      {VM_COLS.map((x, i) => (
        <Box key={`vlib${i}`} x={x} y={432} w={COL_W} h={40} label="libs" labelSize="xs" tone="muted" show={vmSide} delay={0.6 + i * 0.15} />
      ))}
      {VM_COLS.map((x, i) => (
        <Box key={`vapp${i}`} x={x} y={380} w={COL_W} h={44} label={`app ${'ABC'[i]}`} labelSize="sm" tone={appTone} show={vmSide} delay={0.8 + i * 0.15} />
      ))}

      {/* container stack */}
      <Label x={740} y={200} size="md" weight={650} tone="accent" show={ctSide}>containers</Label>
      <Box x={740} y={Y.hw} w={410} h={50} label={s === 6 ? 'EC2 instance (itself a VM)' : 'hardware'} labelSize="sm" tone="ink" glow={s === 6} show={ctSide} />
      <Box x={740} y={Y.base} w={410} h={50} label="host OS: one shared kernel" labelSize="sm" tone="accent" glow={s === 2 || s === 5} glowTone={s === 5 ? 'danger' : 'accent'} show={ctSide} delay={0.2} />
      <Box x={740} y={Y.mid} w={410} h={44} label="container runtime (e.g. Docker)" labelSize="xs" tone="ink" show={ctSide} delay={0.3} />
      {CT_COLS.map((x, i) => (
        <Box key={`clib${i}`} x={x} y={Y.lib + 30} w={COL_W} h={40} label="libs" labelSize="xs" tone="muted" show={ctSide} delay={0.5 + i * 0.15} />
      ))}
      {CT_COLS.map((x, i) => (
        <Box key={`capp${i}`} x={x} y={Y.app + 25} w={COL_W} h={44} label={`app ${'ABC'[i]}`} labelSize="sm" tone={appTone} show={ctSide} delay={0.7 + i * 0.15} />
      ))}

      {/* step 3: one image, many containers */}
      <Box x={740} y={280} w={240} h={56} label="image: app A" sub="read-only package" labelSize="sm" tone="info" fill="soft" show={s === 3} />
      <Label x={740} y={330} size="xs" tone="muted" show={s === 3} delay={0.4}>each container is a running copy of an image</Label>

      {/* step 4: start-up race */}
      <Meter x={80} y={290} w={380} value={race ? 1 : 0} tone="warning" label="VM: boot an OS" valueLabel="tens of s" duration={5} delay={0.3} show={race} />
      <Meter x={550} y={290} w={380} value={race ? 1 : 0} tone="accent" label="container: start a process" valueLabel="~1 s" duration={0.8} delay={0.3} show={race} />

      {/* step 5: weaker isolation */}
      <Label x={740} y={290} size="sm" tone="danger" wrap={400} show={s === 5} delay={0.3}>a kernel flaw is shared by every container</Label>
      <Label x={270} y={290} size="sm" tone="warning" wrap={400} show={s === 5} delay={0.6}>hypervisor: a stronger wall between VMs</Label>

      {/* step 6: on AWS */}
      <Label x={270} y={420} size="sm" wrap={380} show={s === 6} delay={0.3}>On AWS, containers usually run on EC2 instances (managed by ECS or EKS) or on Fargate.</Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        A VM carries its own OS on a hypervisor; containers share the host kernel and carry only app plus libraries: lighter and faster, but less isolated.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two ways to isolate apps',
  steps: [
    { caption: 'Three apps must share one physical machine without interfering, and each should run the same on a laptop as in production. There are two ways to do it.', duration: 9500 },
    { caption: 'A **virtual machine (VM)**: a **hypervisor** splits the hardware into pretend machines, and each VM boots a **complete guest operating system** before its app runs. An EC2 instance is a VM.', duration: 12000 },
    { caption: 'A **container**: all apps share the host\'s **kernel**, the core of the OS that manages CPU, memory, files and network. Each container carries only its app and libraries; the kernel keeps their views of files and processes apart.', duration: 13500 },
    { caption: 'A container starts from an **image**: a read-only package of the app and its files, usually built with Docker. Every container is a running copy, so the environment travels with the app.', duration: 11500 },
    {
      caption: 'The start-up race: the VM must boot a whole operating system; the container just starts a process on a kernel that is already running. Containers win by a wide margin and pack far more densely.',
      duration: 12000,
      notes: 'Times are illustrative orders of magnitude.',
      checkpoint: {
        prompt: 'Both are started at the same moment. Which is ready to serve first?',
        options: ['The VM', 'The container', 'They take about the same time'],
        answer: 1,
        explanation: 'The container has no operating system to boot; it is just a process on the already-running host kernel.',
      },
    },
    { caption: 'The price is **isolation**. VMs are walled off by the hypervisor. Containers share one kernel, so a flaw in it can let one container affect the others. For untrusted code from different customers, a VM wall is safer.', duration: 13500 },
    { caption: 'On AWS the two combine: the "hardware" under your containers is usually an **EC2 instance**, itself a VM, managed by ECS or EKS; or Fargate, which hides the machine entirely.', duration: 11000 },
    { caption: 'The interview answer: a VM virtualises hardware and runs a full guest OS; a container shares the host kernel and packages just the app and its libraries. Containers are lighter, start in about a second and pack densely; VMs isolate more strongly.', duration: 13500 },
  ],
  Scene,
});
