'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   apps info · the OS accent · hardware ink
 *   requests in flight warning · conflicts and blocked access danger · an allowed result success
 */

const APP_Y = 220;
const OS_Y = 400;
const HW_Y = 580;
const COL = [210, 500, 790];
const APPS = ['browser', 'music', 'editor'];
const HW = [
  { label: 'CPU', sub: 'runs instructions' },
  { label: 'memory (RAM)', sub: 'holds running data' },
  { label: 'disk', sub: 'keeps files' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const os = s >= 2 && diagram;
  // which hardware box the step is about (-1: all)
  const focus = c.pick<number>({ 0: -1, 3: 0, 4: 1, 6: 2, 7: -1 });
  const hwDim = (i: number) => focus >= 0 && focus !== i;

  return (
    <>
      <SceneTitle sub="programs ask the OS; the OS drives the hardware">What an operating system does</SceneTitle>

      {/* the three apps */}
      {APPS.map((a, i) => (
        <Box key={a} x={COL[i]!} y={APP_Y} w={200} h={70} label={a} tone={s === 5 && i === 1 ? 'danger' : 'info'} fill="soft" show={diagram} glow={s === 5 && i === 1} glowTone="danger" />
      ))}
      <Label x={500} y={150} size="xs" tone="faint" show={s === 0} delay={0.4}>
        programs (apps)
      </Label>

      {/* the hardware */}
      {HW.map((h, i) => (
        <Box key={h.label} x={COL[i]!} y={HW_Y} w={250} h={80} label={h.label} sub={h.sub} tone={s === 1 && i === 0 ? 'danger' : 'ink'} show={diagram} opacity={hwDim(i) ? 0.3 : 1} glow={s === 1 && i === 0} glowTone="danger" />
      ))}
      <Label x={500} y={660} size="xs" tone="faint" show={s === 0} delay={0.6}>
        hardware: one of each, shared by everyone
      </Label>

      {/* step 1: no OS, everyone grabs the CPU at once */}
      {COL.map((x, i) => (
        <Arrow key={`raw${i}`} from={[x, APP_Y + 38]} to={[COL[0]!, HW_Y - 44]} tone="danger" dashed show={s === 1} delay={0.2 * i} />
      ))}
      {s === 1 && COL.map((x, i) => <Travel key={`r${i}`} path={[[x, APP_Y + 40], [COL[0]!, HW_Y - 46]]} label="me!" size="xs" tone="warning" absorb delay={0.6} duration={1.1} />)}
      <Label x={810} y={OS_Y} size="sm" tone="danger" wrap={300} show={s === 1} delay={1.8}>
        No referee: who goes first? Who stops a bad write?
      </Label>

      {/* the OS layer */}
      <Box x={500} y={OS_Y} w={820} h={90} label="operating system (OS)" sub="shares · protects · hides the hardware" tone="accent" fill="soft" show={os} glow={s === 2} from="scale" />
      {COL.map((x, i) => (
        <Arrow key={`up${i}`} from={[x, APP_Y + 38]} to={[x, OS_Y - 48]} tone="info" show={os} />
      ))}
      {COL.map((x, i) => (
        <Arrow key={`dn${i}`} from={[x, OS_Y + 48]} to={[x, HW_Y - 44]} tone="accent" show={os} />
      ))}
      {s === 2 && COL.map((x, i) => <Travel key={`q${i}`} path={[[x, APP_Y + 40], [x, OS_Y - 50]]} label="request" size="xs" tone="warning" absorb delay={0.6 + 0.3 * i} duration={0.9} />)}

      {/* step 3: CPU time slices */}
      <Cells x={64} y={690} cell={44} gap={4} indices={false} values={['B', 'M', 'E', 'B', 'M', 'E']} highlight={{ 0: 'info' }} show={s === 3} delay={0.4} stagger={0.15} />
      <Label x={640} y={690} size="sm" anchor="start" tone="muted" wrap={330} show={s === 3} delay={1.4}>
        short turns, many per second
      </Label>
      {s === 3 && <Travel key="cpu-b" path={[[COL[0]!, OS_Y + 50], [COL[0]!, HW_Y - 46]]} label="B's turn" size="xs" tone="warning" absorb delay={0.4} duration={0.8} />}

      {/* steps 4-5: memory regions */}
      <Cells x={398} y={690} cell={64} gap={6} indices={false} values={['B', 'M', 'E']} highlight={{ 0: 'info', 1: 'info', 2: 'info' }} show={s === 4 || s === 5} delay={0.3} stagger={0.15} />
      <Label x={260} y={690} size="xs" tone="faint" show={s === 4} delay={1}>
        own regions
      </Label>
      {s === 5 && <Travel key="bad" path={[[COL[1]!, APP_Y + 40], [COL[1]!, OS_Y - 50]]} label="write B's data" size="xs" tone="danger" delay={0.3} duration={1} />}
      <Label x={645} y={490} size="sm" tone="danger" show={s === 5} delay={1.5}>
        blocked by the OS
      </Label>

      {/* step 6: a file becomes disk blocks */}
      {s === 6 && <Travel key="save" path={[[COL[2]!, APP_Y + 40], [COL[2]!, OS_Y - 50]]} label='save "notes.txt"' size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      <Cells x={690} y={690} cell={44} gap={4} indices={false} values={['17', '18', '93']} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} show={s === 6} delay={1.6} stagger={0.15} />
      <Label x={600} y={690} size="xs" tone="faint" anchor="end" show={s === 6} delay={1.8}>
        disk blocks
      </Label>

      {/* step 7: the jobs */}
      <Table
        x={60}
        y={170}
        columns={['the OS job', 'what it means']}
        colW={[330, 550]}
        rowH={64}
        rows={[
          ['process management', 'share the CPU in turns'],
          ['memory management', 'own region per program'],
          ['file system', 'files and folders on disk'],
          ['device management', 'drive keyboard, screen, network'],
          ['protection', 'check every request'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        The OS is the layer between programs and hardware: a referee that shares and protects, and a simplifier that turns hardware into files and running programs.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The layer in the middle',
  steps: [
    { caption: 'A laptop runs three programs at once: a browser, a music player and an editor. Below them is one **CPU** (the chip that runs instructions), one memory and one disk. Everyone wants everything.', duration: 11000 },
    { caption: 'Suppose each program drove the hardware itself. All three grab the CPU at the same moment. Nobody decides who goes first, and nothing stops one program from overwriting another\'s data.', duration: 10500 },
    { caption: 'So a layer of software sits in the middle: the **operating system** (OS). Programs never touch the hardware. They send requests to the OS, and the OS does the work for them.', duration: 10500 },
    { caption: 'Job one: **share the CPU**. The OS gives each program a short turn, called a time slice, then switches to the next. It switches so often that all three seem to run at once.', duration: 11000 },
    { caption: 'Job two: **manage memory**. The OS gives each program its own region of memory. A program can use its own region freely.', duration: 9000 },
    {
      caption: 'The music player has a bug and tries to write into the browser\'s region. The OS checks the request and **blocks** it. The browser\'s data is safe, and only the music player is in trouble.',
      duration: 11500,
      checkpoint: {
        prompt: 'The music player has a bug and tries to write into the browser\'s memory. What happens?',
        options: ['The browser\'s data is overwritten', 'The OS blocks the write', 'The whole laptop crashes'],
        answer: 1,
        explanation: 'Every request passes through the OS, and the OS lets a program touch only its own memory. So the bad write is stopped; the browser never notices.',
      },
    },
    { caption: 'Job three: **hide the hardware**. The editor just says "save notes.txt". The OS picks free blocks on the disk and writes the bytes there. Files and folders are an idea the OS invents.', duration: 11000 },
    { caption: 'The main jobs in one table. Devices like the keyboard, screen and network card are also reached only through the OS, and every request is checked.', duration: 9500 },
    { caption: 'The interview answer: the OS is the layer between programs and hardware. It shares the CPU, memory and devices, keeps programs apart, and hides the hardware behind simple ideas like files and processes.', duration: 10500 },
  ],
  Scene,
});
