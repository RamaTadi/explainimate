'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user-level threads info · kernel-level threads accent · CPU cores ink
 *   a blocking system call in flight warning · blocked / stopped danger · still running success
 */

const UY = 285;
const KY = 485;
const CY = 610;
const DIV = 385;
const LEFT_U = [120, 255, 390];
const RIGHT_U = [610, 745, 880];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const leftUsers = s >= 1;
  const rightUsers = s >= 2;
  const blocked = s === 4;
  const cores = s === 5;

  const leftUTone = (i: number): Tone => (blocked ? (i === 0 ? 'warning' : 'danger') : 'info');
  const rightUTone = (i: number): Tone => (blocked ? (i === 0 ? 'warning' : 'success') : 'info');
  const rightKTone = (i: number): Tone => (blocked && i === 0 ? 'danger' : 'accent');

  return (
    <>
      <SceneTitle sub="does the kernel know the thread exists?">User vs kernel threads</SceneTitle>

      <Swimlane x={30} y={160} w={450} h={510} title="many-to-one" sub="threads made by a library" tone="ink" active={s === 1 || blocked} dim={s === 2} show={lanes} />
      <Swimlane x={520} y={160} w={450} h={510} title="one-to-one" sub="every thread is a kernel thread" tone="ink" active={s === 2} dim={s === 1} show={lanes} />

      {/* the user / kernel boundary in both lanes */}
      <Arrow from={[45, DIV]} to={[465, DIV]} head="none" dashed tone="faint" show={lanes} />
      <Arrow from={[535, DIV]} to={[955, DIV]} head="none" dashed tone="faint" show={lanes} />
      <Label x={465} y={DIV - 16} size="xs" tone="faint" anchor="end" show={lanes}>
        user space
      </Label>
      <Label x={465} y={DIV + 18} size="xs" tone="faint" anchor="end" show={lanes}>
        kernel space
      </Label>

      {/* left: three user threads on ONE kernel thread */}
      {LEFT_U.map((x, i) => (
        <Box key={`lu${i}`} x={x} y={UY} w={110} h={64} label={blocked ? (i === 0 ? 'waits' : 'stuck') : `U${i + 1}`} labelSize="sm" tone={leftUTone(i)} fill="soft" show={lanes && leftUsers} delay={s === 1 ? 0.3 + i * 0.2 : 0} />
      ))}
      {LEFT_U.map((x, i) => (
        <Arrow key={`la${i}`} from={[x, UY + 34]} to={[255, KY - 36]} tone="faint" head="none" show={lanes && leftUsers} delay={s === 1 ? 1 : 0} />
      ))}
      <Box x={255} y={KY} w={170} h={70} label={blocked ? 'asleep' : 'K'} labelSize="sm" tone={blocked ? 'danger' : 'accent'} fill="soft" show={lanes} glow={blocked} glowTone="danger" />

      {/* right: each user thread is its own kernel thread */}
      {RIGHT_U.map((x, i) => (
        <Box key={`ru${i}`} x={x} y={UY} w={110} h={64} label={blocked ? (i === 0 ? 'waits' : 'runs') : `T${i + 1}`} labelSize="sm" tone={rightUTone(i)} fill="soft" show={lanes && rightUsers} glow={blocked && i > 0} glowTone="success" />
      ))}
      {RIGHT_U.map((x, i) => (
        <Arrow key={`ra${i}`} from={[x, UY + 34]} to={[x, KY - 36]} tone="faint" head="none" show={lanes && rightUsers} />
      ))}
      {RIGHT_U.map((x, i) => (
        <Box key={`rk${i}`} x={x} y={KY} w={110} h={70} label={blocked && i === 0 ? 'asleep' : `K${i + 1}`} labelSize="sm" tone={rightKTone(i)} fill="soft" show={lanes} />
      ))}

      {/* step 3: U1 / T1 call read() on a slow disk */}
      {s === 3 && <Travel key="l-read" path={[[120, UY + 36], [120, 420], [210, 450]]} label="read()" size="xs" tone="warning" absorb delay={0.4} duration={1.4} />}
      {s === 3 && <Travel key="r-read" path={[[610, UY + 36], [610, KY - 40]]} label="read()" size="xs" tone="warning" absorb delay={0.4} duration={1.4} />}
      <Label x={500} y={700} size="sm" tone="muted" show={s === 3} delay={1.8}>
        a blocking system call: wait until the disk answers
      </Label>
      <Label x={255} y={700} size="sm" tone="danger" show={blocked} delay={0.4}>
        the whole process stops
      </Label>
      <Label x={745} y={700} size="sm" tone="success" show={blocked} delay={0.4}>
        only T1 waits
      </Label>

      {/* step 5: CPU cores */}
      <Box x={170} y={CY} w={130} h={56} label="core 1" labelSize="sm" tone="success" fill="soft" show={cores} />
      <Box x={340} y={CY} w={130} h={56} label="idle" labelSize="sm" tone="faint" dashed show={cores} delay={0.3} />
      <Box x={660} y={CY} w={130} h={56} label="core 1" labelSize="sm" tone="success" fill="soft" show={cores} />
      <Box x={830} y={CY} w={130} h={56} label="core 2" labelSize="sm" tone="success" fill="soft" show={cores} delay={0.3} />
      {cores && <Travel key="c-l" path={[[255, KY + 36], [170, CY - 30]]} tone="accent" w={18} h={18} absorb delay={0.6} duration={0.8} />}
      {cores && <Travel key="c-r1" path={[[610, KY + 36], [660, CY - 30]]} tone="accent" w={18} h={18} absorb delay={0.6} duration={0.8} />}
      {cores && <Travel key="c-r2" path={[[745, KY + 36], [830, CY - 30]]} tone="accent" w={18} h={18} absorb delay={0.6} duration={0.8} />}

      {/* step 6: switching cost */}
      <Meter x={120} y={300} w={760} h={26} value={0.15} tone="info" label="switch user threads: inside the process, no kernel" valueLabel="cheap" duration={0.5} show={s === 6} />
      <Meter x={120} y={440} w={760} h={26} value={0.6} tone="accent" label="switch kernel threads: a trip into the kernel" valueLabel="costlier" duration={1.8} delay={0.4} show={s === 6} />
      <Label x={500} y={560} size="xs" tone="faint" show={s === 6} delay={2.2}>
        bar lengths are illustrative, not measurements
      </Label>

      {/* step 7: summary table */}
      <Table
        x={70}
        y={180}
        columns={['', 'many-to-one', 'one-to-one']}
        colW={[280, 300, 300]}
        rowH={66}
        rows={[
          ['kernel sees', 'one thread', 'every thread'],
          ['switch cost', 'cheap', 'higher'],
          ['one blocks', 'all stop', 'others run'],
          ['several cores', 'no', 'yes'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={555} size="sm" tone="muted" wrap={840} show={s === 7} delay={0.6}>
        Many-to-many spreads many user threads over a few kernel threads (Go&apos;s goroutines).
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Kernel threads are scheduled by the OS. User threads live in a library the kernel cannot see: cheap to switch, but one blocking call stops them all.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who knows the thread exists',
  steps: [
    { caption: 'A **kernel-level thread** is a thread the operating system\'s kernel knows about. Only those can be put on a CPU core by the kernel. Each side starts with kernel threads below the line, in kernel space.', duration: 11500 },
    { caption: 'Left: a library inside the process makes three **user-level threads**, U1 to U3, and runs them all on **one** kernel thread. The library switches between them itself; the kernel sees only K. This is **many-to-one**.', duration: 13000 },
    { caption: 'Right: **one-to-one**. Each thread the program makes is its own kernel thread, so the kernel sees and schedules all three. Python\'s `threading` module works this way on mainstream systems.', duration: 11500 },
    { caption: 'Now the first thread on each side calls `read()` on a slow disk. That is a **blocking system call**: the kernel puts the calling kernel thread to sleep until the data arrives.', duration: 11000 },
    {
      caption: 'Left: the kernel put K to sleep, and K was carrying **all three** user threads. U2 and U3 have work but cannot run: the whole process stops. Right: only K1 sleeps, and T2 and T3 keep running.',
      duration: 13500,
      checkpoint: {
        prompt: 'In the many-to-one model, U1 makes a blocking read(). What happens to U2 and U3?',
        options: ['They keep running', 'They stop too, until the read finishes', 'The kernel moves them to new kernel threads'],
        answer: 1,
        explanation: 'The kernel only knows about the one kernel thread, and it puts that thread to sleep. The library cannot run U2 or U3 without it.',
      },
    },
    { caption: 'Cores tell the same story. The kernel can only place threads it knows about. Left: one kernel thread, so one core, however many user threads. Right: T2 and T3 run on **two cores at once**.', duration: 11500 },
    { caption: 'What many-to-one wins: switching user threads happens inside the process with no trip into the kernel, so it is **cheap**, and you can have huge numbers of them. Kernel thread switches cost more.', duration: 11500 },
    { caption: 'Side by side. **Many-to-many** mixes them: many cheap user threads spread over a few kernel threads, and the runtime moves work off a thread that blocks. Go\'s goroutines work like this.', duration: 12000 },
    { caption: 'The interview answer: kernel threads are scheduled by the OS; user threads are managed by a library the kernel cannot see. They switch cheaply, but one blocking call stops them all and they share one core.', duration: 10000 },
  ],
  Scene,
});
