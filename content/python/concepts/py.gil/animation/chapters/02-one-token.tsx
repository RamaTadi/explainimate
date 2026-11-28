'use client';
import { Box, Label, NetNode, Packet, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const THREADS = [0, 1, 2, 3];

function Scene() {
  const c = useLessonClock();
  const holder = c.pick({ 0: -1, 2: 0, 4: 1, 5: 2, 6: 3 });
  const cores = c.at(7);
  return (
    <>
      <SceneTitle sub="a mutex you must hold to run Python bytecode">One token, one running thread</SceneTitle>
      <Box x={500} y={200} w={220} h={86} label="GIL" sub={holder < 0 ? 'free' : `held by T${holder + 1}`} tone="accent" fill="soft" glow={holder >= 0} />
      {THREADS.map((i) => {
        const x = 170 + i * 220;
        const runs = i === holder;
        return (
          <g key={i}>
            <NetNode kind="thread" x={x} y={430} size={110} label={`T${i + 1}`} sub={c.at(1) ? (runs ? 'running Python' : 'waiting') : ''} active={runs} show={c.at(1)} delay={i * 0.08} />
          </g>
        );
      })}
      {holder >= 0 && <Packet from={[500, 243]} to={[170 + holder * 220, 375]} at={1} label="GIL" />}
      {cores &&
        THREADS.map((i) => <NetNode key={`c${i}`} kind="cpu" x={170 + i * 220} y={640} size={80} label={`core ${i}`} tone={i === holder ? 'accent' : 'faint'} active={i === holder} />)}
      <Label x={500} y={730} size="sm" tone="muted" show={c.at(8)}>
        4 cores, 4 threads — still one core doing Python work at a time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One token, one running thread',
  steps: [
    { caption: 'Picture the GIL as a single token. It is a mutex inside the interpreter; to execute Python bytecode or touch Python objects, a thread **must hold it**.' },
    { caption: 'Start four threads with `threading.Thread`. These are **real OS threads** — the operating system schedules all four.' },
    { caption: 'Thread 1 acquires the GIL and starts executing bytecode. The other three are runnable as far as the OS is concerned…' },
    {
      caption: '…but each is blocked waiting for the GIL. They cannot run a single Python instruction until the token comes to them.',
      checkpoint: {
        prompt: 'Four threads, four CPU cores, all running pure-Python loops. How many execute Python bytecode at the same instant?',
        options: ['Four — one per core', 'One — whoever holds the GIL', 'Two — the GIL allows a reader and a writer'],
        answer: 1,
        explanation: 'The OS can schedule all four, but only the GIL holder may execute bytecode. The rest wait.',
      },
    },
    { caption: 'The token moves: T2 now holds it, T1 waits. The handoff policy is the subject of the next chapter.' },
    { caption: 'Then T3…' },
    { caption: '…then T4. Over time every thread makes progress — **concurrently**, interleaved — but never **in parallel** on Python code.' },
    { caption: 'Add the hardware. Four cores are available. The OS is happy to run four threads at once.' },
    { caption: 'Yet at any instant only the GIL holder does Python work. For CPU-bound pure-Python code, threads give you **interleaving, not speedup**.' },
  ],
  Scene,
});
