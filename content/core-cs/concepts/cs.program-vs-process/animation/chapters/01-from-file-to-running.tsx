'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the program file ink · process 1 info · process 2 accent
 *   code being loaded (in flight) warning · a freed process muted
 * PIDs and values are illustrative.
 */

const FILE = { x: 190, y: 330 };
const P1X = 540;
const P2X = 820;
const ROW_Y = [350, 415, 480, 545];

interface Proc {
  pid: string;
  notes: number;
  next: string;
}

function ProcessCard({ x, p, tone, show, delay = 0, glowRow, dim }: { x: number; p: Proc; tone: Tone; show: boolean; delay?: number; glowRow?: number; dim?: boolean }) {
  const rows = [`PID ${p.pid}`, 'code (a copy)', `data: notes=${p.notes}`, `next: ${p.next}`];
  const t: Tone = dim ? 'muted' : tone;
  return (
    <>
      <Box x={x} y={450} w={270} h={310} tone={t} fill="soft" tag="process" show={show} delay={delay} dashed={dim} />
      {rows.map((r, i) => (
        <Box key={i} x={x} y={ROW_Y[i]!} w={240} h={54} label={r} mono labelSize="sm" tone={t} fill="surface" show={show && !dim} delay={delay + 0.2 + i * 0.15} glow={glowRow === i} glowTone={tone} />
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const p1: Proc = c.pick<Proc>({ 0: { pid: '4120', notes: 0, next: 'line 1' }, 3: { pid: '4120', notes: 3, next: 'line 7' } });
  const p2: Proc = c.pick<Proc>({ 0: { pid: '4187', notes: 0, next: 'line 1' }, 5: { pid: '4187', notes: 1, next: 'line 7' } });

  return (
    <>
      <SceneTitle sub="the recipe vs the cooking">Program vs process</SceneTitle>

      {/* the disk and the program file */}
      <Swimlane x={60} y={160} w={260} h={500} title="disk" sub="files stay here" tone="ink" dim={s >= 2 && s <= 5} show={diagram} />
      <Box x={FILE.x} y={FILE.y} w={200} h={120} label="notes_app" sub="instructions" mono tone="ink" fill="surface" glow={s === 0 || s === 6} glowTone="ink" show={diagram} />
      <Label x={FILE.x} y={470} size="sm" tone="muted" wrap={220} show={s === 0} delay={0.6}>
        a program: just a file, doing nothing
      </Label>

      {/* memory */}
      <Swimlane x={380} y={160} w={590} h={500} title="memory (RAM)" sub="running things live here" tone="ink" show={diagram && s >= 1} />

      {/* load: the OS copies the code into memory */}
      {s === 1 && <Travel key="load1" path={[[FILE.x + 100, FILE.y], [P1X - 130, FILE.y]]} label="copy code" size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      {s === 4 && <Travel key="load2" path={[[FILE.x + 100, FILE.y + 30], [360, FILE.y + 30], [360, 640], [P2X, 640], [P2X, 610]]} label="copy code" size="xs" tone="warning" absorb duration={2} delay={0.2} />}

      <ProcessCard x={P1X} p={p1} tone="info" show={diagram && s >= 1} delay={s === 1 ? 1.4 : 0} glowRow={s === 2 ? 0 : s === 3 ? 2 : undefined} dim={s === 6} />
      <ProcessCard x={P2X} p={p2} tone="accent" show={diagram && s >= 4} delay={s === 4 ? 2.1 : 0} glowRow={s === 4 ? 0 : s === 5 ? 2 : undefined} />

      <Label x={P1X} y={635} size="xs" tone="faint" show={s === 2} delay={0.4}>
        PID: the OS's name for it
      </Label>
      <Label x={P1X} y={635} size="xs" tone="faint" show={s === 3} delay={0.6}>
        you typed 3 notes
      </Label>
      <Label x={P1X} y={635} size="xs" tone="info" show={s === 5} delay={0.8}>
        still 3: untouched
      </Label>
      <Label x={P1X} y={450} size="sm" tone="muted" wrap={220} show={s === 6} delay={0.6}>
        exited: memory freed
      </Label>
      <Label x={FILE.x} y={470} size="sm" tone="ink" wrap={220} show={s === 6} delay={1}>
        the program is still here
      </Label>

      <Table
        x={70}
        y={190}
        columns={['', 'program', 'process']}
        colW={[230, 300, 330]}
        rowH={66}
        rows={[
          ['lives', 'on disk', 'in memory'],
          ['state', 'passive', 'running'],
          ['how many', 'one file', 'any number'],
          ['lifetime', 'until deleted', 'until it exits'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        A program is a passive file on disk. A process is that program running, with its own PID, memory, program counter and open files.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From file to running',
  steps: [
    { caption: 'On the disk sits `notes_app`, a **program**: a file full of instructions. Like a recipe in a book, it does nothing by itself.', duration: 9000 },
    { caption: 'You start it. The **operating system** (OS) copies the program\'s instructions from the disk into memory (RAM), where the CPU can run them.', duration: 9500 },
    { caption: 'Around that code the OS builds a **process**: a program in execution. It gets a **process ID** (PID), its own memory for code and data, and a **program counter**: a marker for which instruction runs next.', duration: 12000 },
    { caption: 'The process runs. You type three notes, so its data changes and its program counter moves on. All of this lives in the process, not in the file.', duration: 9500 },
    {
      caption: 'You start the same program again while the first is still running. The OS builds a **second, separate process** with its own PID and its own memory, starting fresh.',
      duration: 11000,
      checkpoint: {
        prompt: 'The first process is still running. You start notes_app a second time. What does the OS create?',
        options: ['Nothing new: it reuses process 4120', 'A second process with its own PID and memory', 'A copy of the program file on disk'],
        answer: 1,
        explanation: 'Each run of a program is its own process. The OS gives it a new PID and separate memory; the program file is shared and unchanged.',
      },
    },
    { caption: 'You type one note in the second window. Only process 4187 changes. Process 4120 still holds its three notes: the two processes cannot see each other\'s memory.', duration: 10500 },
    { caption: 'You close the first window. Process 4120 **exits**: the OS frees its memory and closes its files. The program file on disk is untouched, ready to run again.', duration: 10000 },
    { caption: 'Side by side: a program lives on disk, is passive, is one file and lasts until deleted. A process lives in memory, runs, can exist many times over, and lasts until it exits.', duration: 11000 },
    { caption: 'The interview answer: a program is a passive file of instructions; a process is that program in execution, with its own PID, memory, program counter and resources. One program can run as many processes.', duration: 10500 },
  ],
  Scene,
});
