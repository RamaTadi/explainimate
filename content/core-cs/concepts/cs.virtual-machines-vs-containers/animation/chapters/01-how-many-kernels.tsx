'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hardware muted · hypervisor info · kernels (guest or host) accent
 *   apps ink · system calls in flight warning · isolation tools (namespaces, cgroups) success
 *   the shared-kernel risk danger
 */

const LX = [142, 372];
const RX = [628, 858];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 6;
  const vm = s >= 1 && scene;
  const ct = s >= 4 && scene;
  const ns = s >= 5 && scene;

  return (
    <>
      <SceneTitle sub="two apps, isolated, on one physical server">VMs vs containers</SceneTitle>

      <Swimlane x={30} y={140} w={455} h={540} title="virtual machines" tone="info" show={scene} active={s >= 1 && s <= 3} dim={s >= 4 && s <= 5} />
      <Swimlane x={515} y={140} w={455} h={540} title="containers" tone="success" show={scene} active={s >= 4 && s <= 5} dim={s >= 1 && s <= 3} />

      {/* hardware */}
      <Box x={257} y={630} w={420} h={60} label="hardware" labelSize="sm" tone="muted" fill="surface" show={scene} />
      <Box x={743} y={630} w={420} h={60} label="hardware" labelSize="sm" tone="muted" fill="surface" show={scene} />

      {/* VM side */}
      <Box x={257} y={550} w={420} h={60} label="hypervisor" sub="splits one machine into virtual ones" labelSize="sm" tone="info" fill="soft" show={vm} />
      {LX.map((x, i) => (
        <Box key={`vm${i}`} x={x} y={380} w={210} h={230} tag={`VM ${i + 1}`} tone="info" fill="none" dashed show={vm} delay={0.4 + i * 0.3} />
      ))}
      {LX.map((x, i) => (
        <Box key={`gk${i}`} x={x} y={445} w={180} h={64} label="guest kernel" sub="a whole OS" labelSize="sm" tone="accent" fill="soft" show={vm} delay={0.8 + i * 0.3} glow={s === 3} />
      ))}
      {LX.map((x, i) => (
        <Box key={`va${i}`} x={x} y={320} w={180} h={64} label={`app ${i === 0 ? 'A' : 'B'}`} labelSize="sm" tone="ink" fill="surface" show={vm} delay={1.1 + i * 0.3} />
      ))}
      {s === 2 && <Travel key="sa" path={[[LX[0]!, 352], [LX[0]!, 413]]} label="syscall" size="xs" tone="warning" absorb duration={0.8} delay={0.3} />}
      {s === 2 && <Travel key="sb" path={[[LX[1]!, 352], [LX[1]!, 413]]} label="syscall" size="xs" tone="warning" absorb duration={0.8} delay={0.9} />}
      <Label x={257} y={225} size="xs" tone="info" wrap={400} show={s === 2} delay={1.6}>
        each app has its own kernel
      </Label>
      <Label x={257} y={225} size="xs" tone="danger" wrap={400} show={s === 3} delay={0.4}>
        two full OSes: heavy, slow to start
      </Label>

      {/* container side */}
      <Box x={743} y={550} w={420} h={60} label="host kernel (one)" labelSize="sm" tone={s === 6 ? 'danger' : 'accent'} fill="soft" show={ct} glow={s === 4 || s === 6} glowTone={s === 6 ? 'danger' : 'accent'} />
      {RX.map((x, i) => (
        <Box key={`ct${i}`} x={x} y={420} w={210} h={130} tag={`container ${i === 0 ? 'A' : 'B'}`} label={`app ${i === 0 ? 'A' : 'B'} + libs`} sub="ordinary processes" labelSize="sm" tone={ns ? 'success' : 'ink'} fill={ns ? 'soft' : 'surface'} dashed={ns} show={ct} delay={s === 4 ? 0.6 + i * 0.3 : 0} />
      ))}
      {s === 4 && <Travel key="ca" path={[[RX[0]!, 485], [RX[0]!, 520]]} label="syscall" size="xs" tone="warning" absorb duration={0.7} delay={1.4} />}
      {s === 4 && <Travel key="cb" path={[[RX[1]!, 485], [RX[1]!, 520]]} label="syscall" size="xs" tone="warning" absorb duration={0.7} delay={1.8} />}
      <Label x={743} y={225} size="xs" tone="success" wrap={420} show={ns && s === 5} delay={0.4}>
        namespaces: own PIDs, files, network
      </Label>
      <Label x={743} y={275} size="xs" tone="success" wrap={420} show={ns && s === 5} delay={1.2}>
        cgroups: limits on CPU and memory
      </Label>
      <Label x={743} y={225} size="xs" tone="success" wrap={420} show={s === 6} delay={0.2}>
        light: starts like a process
      </Label>
      <Label x={743} y={275} size="xs" tone="danger" wrap={420} show={s === 6} delay={1}>
        shared kernel: one bug hits all
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A VM virtualizes hardware: each runs a full guest OS with its own kernel. A container virtualizes the OS: processes share the host kernel, fenced by namespaces and limited by cgroups.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How many kernels?',
  steps: [
    { caption: 'We want to run two apps, A and B, on one physical server, without them seeing or disturbing each other. There are two classic ways. Both start from the same hardware.', duration: 9500 },
    { caption: 'Way one: a **hypervisor**, software that splits the machine into **virtual machines**, each with virtual CPUs, memory and disks. Each VM boots its own **guest operating system**, kernel included, and runs one app.', duration: 12500 },
    { caption: 'When app A makes a **system call**, a request to the kernel, it goes to VM 1\'s own kernel. B\'s goes to VM 2\'s. They share only the hypervisor and the hardware: strong isolation, and each VM could even run a different OS.', duration: 13000 },
    { caption: 'The price: there are two complete operating systems to store and run. Memory and disk fill with copies of an OS, and starting a VM means booting one.', duration: 10500 },
    {
      caption: 'Way two: **containers**. There is only **one kernel**, the host\'s. Containers A and B are ordinary processes on it, and both send their system calls to that same kernel.',
      duration: 12000,
      checkpoint: {
        prompt: 'Two containers run on one Linux server. How many operating-system kernels are running?',
        options: ['One per container, so two', 'One: the host kernel, shared by both', 'None: containers need no kernel'],
        answer: 1,
        explanation: 'A container image holds the app and its libraries but no kernel. Its processes run on the host kernel like any other process.',
      },
    },
    { caption: 'The kernel fences each group off. **Namespaces** give it a private view: inside container A, `ps` lists only A\'s processes, and it has its own files and network. **cgroups** (control groups) cap its CPU and memory.', duration: 13500 },
    { caption: 'Result: a container is small and starts about as fast as a process. But the kernel is shared, so every container must use the host\'s OS, and a kernel bug or an escape can reach all of them.', duration: 12000 },
    { caption: 'The interview answer: a VM virtualizes hardware, so each runs a full guest OS with its own kernel: strong isolation, heavy. A container virtualizes the OS: processes share one kernel, isolated by namespaces and limited by cgroups.', duration: 11500 },
  ],
  Scene,
});
