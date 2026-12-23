'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   states ink (the current state accent) · the process token warning
 *   a scheduler decision info · an I/O event success · the forbidden move danger
 */

type St = 'new' | 'ready' | 'running' | 'waiting' | 'terminated';
const NODES: Record<St, { x: number; y: number; sub: string }> = {
  new: { x: 115, y: 330, sub: 'being created' },
  ready: { x: 360, y: 330, sub: 'waits for a CPU' },
  running: { x: 640, y: 330, sub: 'on the CPU' },
  terminated: { x: 885, y: 330, sub: 'finished' },
  waiting: { x: 500, y: 580, sub: 'waits for an event' },
};
const W = 180;
const H = 80;

// token routes along each move (start → end), following the arrows
const ROUTE: Record<string, Point[]> = {
  admit: [[205, 330], [270, 330]],
  dispatch: [[400, 290], [500, 240], [600, 290]],
  preempt: [[600, 370], [500, 420], [400, 370]],
  block: [[610, 370], [540, 540]],
  wake: [[460, 540], [390, 370]],
  exit: [[730, 330], [795, 330]],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  const at = c.pick<St>({ 0: 'new', 1: 'ready', 2: 'running', 3: 'ready', 4: 'waiting', 5: 'ready', 6: 'terminated', 7: 'ready' });
  const moves = c.pick<{ key: string; tone: Tone }[]>({
    0: [],
    1: [{ key: 'admit', tone: 'warning' }],
    2: [{ key: 'dispatch', tone: 'info' }],
    3: [{ key: 'preempt', tone: 'info' }],
    4: [{ key: 'dispatch', tone: 'info' }, { key: 'block', tone: 'warning' }],
    5: [{ key: 'wake', tone: 'success' }],
    6: [{ key: 'dispatch', tone: 'info' }, { key: 'exit', tone: 'warning' }],
    7: [],
  });
  const lit = (k: string) => moves.some((m) => m.key === k);

  return (
    <>
      <SceneTitle sub="where a process is, and what moves it">Process states</SceneTitle>

      {(Object.keys(NODES) as St[]).map((k) => {
        const n = NODES[k];
        const here = at === k && s <= 6;
        return <Box key={k} x={n.x} y={n.y} w={W} h={H} radius={40} label={k} labelSize="sm" sub={n.sub} tone={here ? 'accent' : 'ink'} fill={here ? 'soft' : 'surface'} show={diagram} glow={here} delay={here && moves.length ? 0.4 + moves.length * 1.1 : 0} />;
      })}

      {/* the six moves */}
      <Arrow from={[205, 330]} to={[270, 330]} tone={lit('admit') ? 'warning' : 'faint'} show={diagram} />
      <Label x={238} y={290} size="xs" tone="faint" show={diagram}>admitted</Label>
      <Arrow from={[390, 290]} to={[610, 290]} bend={-0.25} tone={lit('dispatch') ? 'info' : 'faint'} show={diagram} />
      <Label x={500} y={205} size="xs" tone={lit('dispatch') ? 'info' : 'faint'} show={diagram}>scheduler picks it</Label>
      <Arrow from={[610, 370]} to={[390, 370]} bend={-0.25} tone={lit('preempt') ? 'info' : 'faint'} show={diagram} />
      <Label x={500} y={455} size="xs" tone={lit('preempt') ? 'info' : 'faint'} show={diagram}>time slice over</Label>
      <Arrow from={[615, 372]} to={[545, 538]} tone={lit('block') ? 'warning' : 'faint'} show={diagram} />
      <Label x={680} y={470} size="xs" anchor="start" tone={lit('block') ? 'warning' : 'faint'} show={diagram}>asks for I/O</Label>
      <Arrow from={[455, 538]} to={[385, 372]} tone={lit('wake') ? 'success' : 'faint'} show={diagram} />
      <Label x={320} y={470} size="xs" anchor="end" tone={lit('wake') ? 'success' : 'faint'} show={diagram}>I/O done</Label>
      <Arrow from={[730, 330]} to={[795, 330]} tone={lit('exit') ? 'warning' : 'faint'} show={diagram} />
      <Label x={763} y={290} size="xs" tone="faint" show={diagram}>exit</Label>

      {/* the process token travelling */}
      {moves.map((m, i) => (
        <Travel key={`${s}-${m.key}`} path={ROUTE[m.key]!} label="P" size="xs" tone="warning" glow absorb duration={0.9} delay={0.3 + i * 1.1} />
      ))}

      {/* step 4: the CPU goes to someone else */}
      <Label x={800} y={600} size="sm" tone="muted" wrap={300} show={s === 4} delay={2.6}>
        meanwhile the CPU runs other processes
      </Label>
      {/* step 7: the forbidden shortcut */}
      <Arrow from={[560, 540]} to={[630, 372]} tone="danger" dashed show={s === 7} delay={0.3} />
      <Label x={572} y={456} size="md" tone="danger" show={s === 7} delay={0.5}>
        ✗
      </Label>
      <Label x={800} y={600} size="sm" tone="danger" wrap={300} show={s === 7} delay={0.6}>
        waiting → running: never. Only ready leads to running.
      </Label>

      {/* step 8: summary table */}
      <Table
        x={70}
        y={170}
        columns={['move', 'what happened']}
        colW={[330, 530]}
        rowH={58}
        rows={[
          ['new → ready', 'the OS finished creating it'],
          ['ready → running', 'the scheduler picked it'],
          ['running → ready', 'its time slice ran out'],
          ['running → waiting', 'it asked for I/O'],
          ['waiting → ready', 'the I/O finished'],
          ['running → terminated', 'it exited'],
        ]}
        show={s === 8}
      />
    </>
  );
}

export default defineChapter({
  title: 'Five states, six moves',
  steps: [
    { caption: 'You start a program. The OS is still building the process: its record, its memory. The process is **new**.', duration: 8500 },
    { caption: 'Creation is done. The process could run, but the CPU core is busy, so it joins the line of **ready** processes.', duration: 8500 },
    { caption: 'The **scheduler**, the part of the OS that picks who runs next, chooses it. Now it is **running**: its instructions execute on the core.', duration: 9500 },
    { caption: 'Its time slice runs out. A timer interrupt lets the OS take the CPU back, and the process goes back to **ready**. Not waiting: it could still run, it just has to queue.', duration: 11500 },
    { caption: 'It is picked again, runs, and reaches `open("big.csv").read()`. Data must come from the disk, so it moves to **waiting** (also called blocked) and gives up the CPU.', duration: 11500 },
    {
      caption: 'The disk finishes and signals the CPU. The process goes to **ready**, not straight to running: another process may hold the CPU, and only the scheduler hands it out.',
      duration: 11500,
      checkpoint: {
        prompt: 'The disk read the process was waiting for has finished. Which state does the process move to?',
        options: ['Running, straight back onto the CPU', 'Ready, to wait for the scheduler', 'Terminated'],
        answer: 1,
        explanation: 'Finishing the wait only means it could run again. It joins the ready line, and the scheduler decides when it gets the CPU.',
      },
    },
    { caption: 'Later it is picked once more, finishes its work and exits. It is **terminated**, and the OS cleans up its memory and record.', duration: 9000 },
    { caption: 'The trick question: can a process go from waiting straight to running? **No.** Only **ready** leads to running. Waiting always passes through ready first.', duration: 10000 },
    { caption: 'The interview answer: new, ready, running, waiting, terminated. The scheduler moves ready to running; the timer moves running back to ready; I/O moves running to waiting; when I/O is done it returns to ready.', duration: 12000 },
  ],
  Scene,
});
