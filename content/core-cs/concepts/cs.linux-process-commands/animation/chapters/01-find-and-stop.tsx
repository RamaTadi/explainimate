'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the stuck process worker.py accent · other processes ink/muted
 *   SIGTERM (polite) warning · SIGKILL (forced) danger · a removed process muted, dashed
 * PIDs, users and CPU figures are illustrative.
 */

type Row = { pid: string; user: string; cpu: string; stat: string; cmd: string };
const PROCS: Row[] = [
  { pid: '1', user: 'root', cpu: '0.0', stat: 'S', cmd: 'systemd' },
  { pid: '812', user: 'alice', cpu: '2.1', stat: 'S', cmd: 'bash' },
  { pid: '3301', user: 'www', cpu: '12.5', stat: 'S', cmd: 'nginx' },
  { pid: '4210', user: 'alice', cpu: '99.0', stat: 'R', cmd: 'python worker.py' },
  { pid: '5120', user: 'alice', cpu: '0.3', stat: 'S', cmd: 'vim notes.txt' },
];
const BY_CPU = [...PROCS].sort((a, b) => Number(b.cpu) - Number(a.cpu));

const CMD: Record<number, string> = {
  0: '$ ps aux',
  1: '$ top',
  2: '$ pgrep -f worker.py\n4210',
  3: '$ kill 4210',
  4: '$ kill -9 4210',
  5: '$ kill -9 4210',
};

const TERM: [number, number] = [190, 640];
const PROC: [number, number] = [720, 640];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = s <= 5;
  const gone = s >= 4;
  const rows = (s === 0 ? PROCS : BY_CPU).filter((r) => !(gone && r.pid === '4210'));
  const workerIdx = rows.findIndex((r) => r.pid === '4210');
  const hl: Record<number, Tone> = {};
  if (workerIdx >= 0 && s >= 1) hl[workerIdx] = 'accent';

  return (
    <>
      <SceneTitle sub="see what is running, then ask it to stop">ps, top, kill</SceneTitle>

      {CMD[s] && <CodeBlock key={`c${s}`} x={600} y={130} w={360} lineH={38} lang="bash" lineNumbers={false} code={CMD[s]!} show />}

      <Table
        x={40}
        y={245}
        columns={['PID', 'USER', '%CPU', 'STAT', 'COMMAND']}
        colW={[100, 110, 100, 90, 280]}
        rowH={46}
        rows={rows.map((r) => [r.pid, r.user, r.cpu, r.stat, r.cmd])}
        rowKeys={rows.map((r) => r.pid)}
        highlightRows={hl}
        show={list}
        stagger={0.08}
      />
      <Label x={860} y={370} size="xs" tone="faint" wrap={220} show={s === 0} delay={0.8}>
        STAT: R running, S sleeping (waiting)
      </Label>
      <Label x={860} y={290} size="xs" tone="accent" wrap={220} show={s === 1} delay={1}>
        refreshes live, busiest first
      </Label>

      {/* the signal lane */}
      <Box x={TERM[0]} y={TERM[1]} w={240} h={90} label="you" sub="the shell" labelSize="sm" tone="muted" fill="surface" show={list && s >= 3} />
      <Box x={PROC[0]} y={PROC[1]} w={300} h={90} label="worker.py" sub={s >= 4 ? 'removed by the kernel' : 'busy, ignores SIGTERM'} labelSize="sm" mono tone={s >= 4 ? 'muted' : 'accent'} fill="soft" dashed={s >= 4} show={list && s >= 3} glow={s === 4} glowTone="danger" />
      {s === 3 && <Travel key="term" path={[[TERM[0] + 120, TERM[1]], [PROC[0] - 150, PROC[1]]]} label="SIGTERM" size="xs" tone="warning" absorb duration={1.2} delay={0.4} />}
      <Label x={PROC[0]} y={PROC[1] - 75} size="xs" tone="warning" show={s === 3} delay={1.8}>
        please stop: it may clean up, or ignore it
      </Label>
      {s === 4 && <Travel key="kill" path={[[TERM[0] + 120, TERM[1]], [PROC[0] - 150, PROC[1]]]} label="SIGKILL" size="xs" tone="danger" absorb glow duration={0.9} delay={0.4} />}
      <Label x={PROC[0]} y={PROC[1] - 75} size="xs" tone="danger" show={s === 4} delay={1.5}>
        cannot be caught or ignored
      </Label>

      {/* step 5: the price of kill -9 */}
      <Label x={450} y={PROC[1] - 75} size="sm" tone="danger" wrap={820} show={s === 5} delay={0.3}>
        No cleanup: half-written files, temp files, child processes left behind
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Find the PID with top or ps aux. kill sends SIGTERM so the program can shut down cleanly; only if it ignores that, kill -9 sends SIGKILL, which cannot be caught but skips cleanup.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find it, then stop it',
  steps: [
    { caption: 'A server feels slow. `ps aux` prints a **snapshot** of every process: its **PID** (process ID, the number the OS names it by), its user, its share of CPU, its state and its command.', duration: 11500 },
    { caption: '`top` shows the same list **live**, sorted by CPU. The culprit jumps to the top: `python worker.py`, PID 4210, at 99% CPU and always running.', duration: 10500 },
    { caption: 'To get the PID by name, `pgrep -f worker.py` prints 4210 (or filter `ps aux` with grep). Every stop command needs that number.', duration: 9500 },
    { caption: '`kill 4210` does not kill directly: it sends a **signal**, by default **SIGTERM**, a polite "please stop". A healthy program catches it, saves its work and exits. This one is stuck and ignores it.', duration: 13000 },
    {
      caption: '`kill -9 4210` sends **SIGKILL**. A process cannot catch or ignore it: the kernel removes the process at once, and it vanishes from the list.',
      duration: 11500,
      checkpoint: {
        prompt: 'worker.py ignored SIGTERM and is still at 99% CPU. What reliably stops it?',
        options: ['Send SIGTERM again', 'kill -9: SIGKILL, which the process cannot catch', 'Close the terminal window'],
        answer: 1,
        explanation: 'SIGKILL never reaches the program\'s code: the kernel ends the process directly, so the program cannot ignore it.',
      },
    },
    { caption: 'So why not always use `-9`? Because the program gets **no chance to clean up**: half-written files, temporary files and child processes can be left behind. Try `kill` first, wait, then `kill -9`.', duration: 11500 },
    { caption: 'The interview answer: find the PID with `top` or `ps aux`. `kill` sends SIGTERM so the program can shut down cleanly; only if it ignores that, `kill -9` sends SIGKILL, which cannot be caught but skips cleanup.', duration: 11000 },
  ],
  Scene,
});
