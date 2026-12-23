'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user mode and apps info · kernel mode and kernel code accent · OS services (file system, driver) success
 *   a request or message in flight warning · a crash danger
 */

// left: monolithic
const L_APP = { x: 255, y: 270 };
const L_SVC = [
  { key: 'sched', label: 'scheduler', x: 145, y: 470 },
  { key: 'mem', label: 'memory', x: 365, y: 470 },
  { key: 'fs', label: 'file system', x: 145, y: 610 },
  { key: 'drv', label: 'disk driver', x: 365, y: 610 },
];
// right: microkernel
const R_APP = { x: 630, y: 270 };
const R_FS = { x: 860, y: 270 };
const R_DRV = { x: 860, y: 420 };
const R_K = { x: 745, y: 630 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const left = s !== 3 && s !== 4;
  const right = s >= 3;
  const crash = s === 5;

  return (
    <>
      <SceneTitle sub="which OS services run inside the kernel?">Monolithic vs microkernel</SceneTitle>

      {/* ── left: monolithic ── */}
      <Label x={255} y={150} size="md" weight={650} tone="accent" show={diagram} opacity={left ? 1 : 0.3}>
        monolithic
      </Label>
      <Swimlane x={30} y={180} w={450} h={160} title="user mode" tone="info" dim={!left} show={diagram} />
      <Box x={L_APP.x} y={L_APP.y + 10} w={200} h={60} label="app" labelSize="sm" tone="info" fill="soft" show={diagram} opacity={left ? 1 : 0.3} />
      <Swimlane x={30} y={370} w={450} h={330} title="kernel mode: one big program" tone={crash ? 'danger' : 'accent'} active={s === 1 || crash} dim={!left} show={diagram} />
      {L_SVC.map((v) => (
        <Box key={v.key} x={v.x} y={v.y} w={190} h={70} label={v.label} labelSize="sm" tone={crash ? 'danger' : v.key === 'fs' || v.key === 'drv' ? 'success' : 'accent'} fill="soft" show={diagram} opacity={left ? 1 : 0.3} glow={crash && v.key === 'drv'} glowTone="danger" />
      ))}
      {s === 2 && <Travel key="lreq" path={[[L_APP.x - 60, L_APP.y + 42], [L_APP.x - 60, 400], [145, 400], [145, 573]]} label="read" size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      {s === 2 && <Travel key="lcall" path={[[242, 610], [268, 610]]} label="call" size="xs" tone="warning" absorb duration={0.5} delay={1.7} />}
      <Label x={255} y={680} size="xs" tone="success" show={s === 2} delay={2.3}>
        one trip in, plain function calls: fast
      </Label>
      <Label x={255} y={680} size="sm" tone="danger" show={crash} delay={0.9}>
        whole machine crashes
      </Label>

      {/* ── right: microkernel ── */}
      <Label x={745} y={150} size="md" weight={650} tone="accent" show={right && diagram}>
        microkernel
      </Label>
      <Swimlane x={520} y={180} w={450} h={330} title="user mode" tone="info" show={right && diagram} />
      <Box x={R_APP.x} y={R_APP.y + 10} w={180} h={60} label="app" labelSize="sm" tone="info" fill="soft" show={right && diagram} />
      <Box x={R_FS.x} y={R_FS.y + 10} w={180} h={60} tag="process" label="file server" labelSize="sm" tone="success" fill="soft" show={right && diagram} />
      <Box x={R_DRV.x} y={R_DRV.y} w={180} h={60} tag="process" label={crash ? 'crashed' : 'disk driver'} labelSize="sm" tone={crash ? 'danger' : 'success'} fill="soft" show={right && diagram} glow={crash} glowTone="danger" />
      <Swimlane x={520} y={540} w={450} h={160} title="kernel mode" tone="accent" active={s === 3} show={right && diagram} />
      <Box x={R_K.x} y={R_K.y + 10} w={400} h={70} label="microkernel" sub="scheduling · memory · messages" tone="accent" fill="soft" show={right && diagram} glow={s === 3} />

      {/* a read as messages through the kernel */}
      {s === 4 && <Travel key="m1" path={[[600, 312], [600, 600]]} label="msg" size="xs" tone="warning" absorb duration={0.8} delay={0.3} />}
      {s === 4 && <Travel key="m2" path={[[830, 600], [830, 302]]} label="msg" size="xs" tone="warning" absorb duration={0.8} delay={1.2} />}
      {s === 4 && <Travel key="m3" path={[[890, 302], [890, 360], [940, 360], [940, 600]]} label="msg" size="xs" tone="warning" absorb duration={0.9} delay={2.1} />}
      {s === 4 && <Travel key="m4" path={[[900, 600], [900, 452]]} label="msg" size="xs" tone="warning" absorb duration={0.7} delay={3.1} />}
      <Label x={630} y={470} size="xs" tone="muted" wrap={200} show={s === 4} delay={3.8}>
        every hop crosses into the kernel: slower
      </Label>
      <Label x={660} y={430} size="sm" tone="success" wrap={230} show={crash} delay={1.3}>
        only the driver died: restart it
      </Label>

      {/* step 6: trade-offs */}
      <Table
        x={60}
        y={175}
        columns={['', 'monolithic', 'microkernel']}
        colW={[260, 300, 320]}
        rowH={66}
        rows={[
          ['services run in', 'kernel mode', 'user processes'],
          ['a request is', 'function calls', 'messages'],
          ['speed', 'faster', 'slower'],
          ['a driver crash', 'can crash all', 'restart one'],
          ['example', 'Linux', 'QNX (cars)'],
        ]}
        show={s === 6}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.8}>
        Windows and macOS are hybrids: mostly monolithic, a few services moved out.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Monolithic: all services in kernel mode, fast function calls, one bad driver can crash everything. Microkernel: only the minimum in the kernel, services as user processes, isolated but slower.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where the services live',
  steps: [
    { caption: 'An OS offers many services: scheduling, memory, file systems, **drivers** (code that talks to one device). The design question: which of them run inside the kernel, with full power?', duration: 10500 },
    { caption: 'A **monolithic kernel** puts them all inside. Scheduler, memory manager, file system and disk driver run in kernel mode as **one big program**. Linux works this way.', duration: 10500 },
    { caption: 'A file read enters the kernel once. The file system calls the disk driver with an ordinary **function call**. Nothing else to cross, so it is fast.', duration: 9500 },
    { caption: 'A **microkernel** keeps only the minimum inside: scheduling, basic memory management and **message passing** between processes. The file system and the driver run as separate **user-mode processes**.', duration: 11500 },
    { caption: 'Now the same read is a chain of **messages**: app to kernel to file server, file server to kernel to driver, and back. Every hop switches into and out of kernel mode, so it is slower.', duration: 12000 },
    {
      caption: 'The disk driver has a bug and crashes. On the left it ran with full power, so it can take the **whole machine** down. On the right it is just one process: it dies alone and can be **restarted**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The disk driver crashes. What happens in each design?',
        options: ['Both machines crash', 'Monolithic: the whole system can crash. Microkernel: only the driver process dies', 'Monolithic survives, the microkernel crashes'],
        answer: 1,
        explanation: 'In a monolithic kernel the driver shares kernel memory with everything else. In a microkernel it is an isolated user process, so the kernel can restart it.',
      },
    },
    { caption: 'The trade-off in one table: speed versus isolation. Microkernels such as QNX run in cars and medical devices, where staying up matters most. Windows and macOS sit in between as hybrids.', duration: 11500 },
    { caption: 'The interview answer: a monolithic kernel runs all services in kernel mode, fast but one bad driver can crash it all; a microkernel runs services as user processes, isolated and restartable but slower.', duration: 11000 },
  ],
  Scene,
});
