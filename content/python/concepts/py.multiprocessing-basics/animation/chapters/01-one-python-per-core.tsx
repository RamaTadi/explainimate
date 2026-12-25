'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CORES = [200, 400, 600, 800];
const WORKERS = [
  { n: 1, r: 1, x: 200 },
  { n: 2, r: 4, x: 400 },
  { n: 3, r: 9, x: 600 },
  { n: 4, r: 16, x: 800 },
];

function Proc({ x, title, count, gil, tone, glow, show, countTone = 'ink' }: { x: number; title: string; count: string; gil: string; tone: Tone; glow?: boolean; show: boolean; countTone?: Tone }) {
  return (
    <Box x={x} y={440} w={300} h={200} tone={tone} glow={glow} show={show}>
      <Label y={-62} size="md" weight={650}>
        {title}
      </Label>
      <Label y={-8} size="xs" tone="faint">
        its memory
      </Label>
      <Label y={26} size="sm" mono tone={countTone}>
        {count}
      </Label>
      <Label y={72} size="xs" tone="muted">
        {gil}
      </Label>
    </Box>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const procs = c.during(0, 4);
  const pool = s === 5;
  const table = s === 6;
  const summary = c.at(7);

  const busy = c.pick<number[]>({ 0: [0], 2: [0, 3], 4: [], 5: [0, 1, 2, 3], 6: [] });
  const code = c.pick<string>({ 0: 'two threads: one GIL, one at a time', 1: 'p = Process(target=bump); p.start()', 2: 'both run at once, on two cores', 3: 'child: count += 1', 4: 'results travel as copies', 5: 'pool.map(square, [1, 2, 3, 4])  →  [1, 4, 9, 16]' });
  const child = c.at(1);

  return (
    <>
      <SceneTitle sub="each process has its own memory, Python and GIL">multiprocessing</SceneTitle>

      {CORES.map((x, i) => (
        <Box key={x} x={x} y={200} w={170} h={70} label={`core ${i + 1}`} tone={busy.includes(i) ? 'accent' : 'faint'} fill={busy.includes(i) ? 'soft' : 'surface'} show={!table && !summary} />
      ))}

      {/* processes */}
      <Proc x={280} title="main process" count="count = 0" gil={child ? 'own GIL' : 'threads A, B share one GIL'} tone="accent" glow={s === 0} show={procs} />
      <Proc x={720} title="child process" count={c.at(3) ? 'count = 1' : 'count = 0'} countTone={s === 3 ? 'accent' : 'ink'} gil="own GIL" tone="info" glow={s === 1 || s === 3} show={procs && child} />
      <Arrow from={[260, 340]} to={[210, 240]} tone="accent" show={procs && (s === 0 || s === 2)} />
      <Arrow from={[740, 340]} to={[790, 240]} tone="info" show={procs && s === 2} />
      <Arrow from={[570, 400]} to={[430, 400]} tone="info" dashed label="copy" labelSize="xs" labelOffset={-22} show={procs && s === 4} />
      <Label x={280} y={570} size="sm" weight={620} tone="success" show={procs && s === 3}>
        parent still sees 0
      </Label>

      {/* pool */}
      {WORKERS.map((w, i) => (
        <Box key={w.n} x={w.x} y={420} w={170} h={110} label={`square(${w.n})`} sub={`→ ${w.r}`} mono tone="success" show={pool} delay={i * 0.12} />
      ))}
      {WORKERS.map((w, i) => (
        <Arrow key={w.n} from={[w.x, 365]} to={[w.x, 240]} tone="success" show={pool} delay={i * 0.12} />
      ))}
      <Label x={500} y={540} size="xs" tone="faint" show={pool}>
        Pool(4): four worker processes
      </Label>

      <Label x={500} y={650} size="sm" mono weight={620} tone="accent" wrap={900} show={!table && !summary}>
        {code}
      </Label>

      {/* threads vs processes */}
      <Table
        x={110}
        y={200}
        colW={[290, 230, 260]}
        rowH={64}
        columns={['', 'threads', 'processes']}
        rows={[
          ['memory', 'shared', 'separate'],
          ['GIL', 'one for all', 'one each'],
          ['CPU-heavy Python', 'one at a time', 'in parallel'],
          ['cost to start', 'small', 'larger'],
          ['best for', 'waiting', 'computing'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={table}
      />

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        One Python per process
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        own memory and own GIL, so CPU-heavy work runs in parallel
      </Label>
      <Label x={500} y={450} size="md" tone="warning" wrap={820} show={summary} delay={0.4}>
        no shared variables: data is copied between processes
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        slower to start than threads; launch them under
      </Label>
      <Label x={500} y={590} size="sm" mono tone="muted" show={summary} delay={0.6}>
        {"if __name__ == '__main__':"}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One Python per core',
  steps: [
    { caption: 'A machine has several **cores**, each able to run code. Two threads in one process share one GIL, so only one runs Python at a time: one core works, the rest sit idle.', duration: 9500 },
    { caption: '`Process(target=bump)` and `start()` launch a **new process**: a separate running program with its **own memory**, its own Python and its **own GIL**.', duration: 9000 },
    { caption: 'Each process has its own GIL, so neither waits for the other. The operating system runs them **at the same time** on two cores.' },
    {
      caption: 'The child runs `count += 1`. Its own `count` becomes 1. The parent\'s `count` is **still 0**: processes do not share variables.',
      duration: 9000,
      checkpoint: {
        prompt: 'The child process changes the global count to 1. After join(), what does the parent print?',
        options: ['1', '0', 'It raises an error'],
        answer: 1,
        explanation: 'The child changed its own copy of count. The parent\'s memory is separate, so it still sees 0.',
      },
    },
    { caption: 'To get a result back, the data is **sent** from one process to the other, and it is **copied** on the way. Big data means slow copying.', duration: 8000 },
    { caption: '`Pool(4)` starts four worker processes. `pool.map(square, [1, 2, 3, 4])` hands one number to each, runs them in parallel on four cores, and collects `[1, 4, 9, 16]` in order.', duration: 10000 },
    { caption: 'Threads vs processes. Processes win for **CPU-heavy** Python. But they cost more to start and share nothing, so for work that mostly **waits**, threads are lighter.', duration: 9500 },
    { caption: 'Remember: each process has its own memory, Python and GIL, so it runs in parallel. Data is copied between them, and the starting code goes under `if __name__ == \'__main__\':`.', duration: 9500 },
  ],
  Scene,
});
