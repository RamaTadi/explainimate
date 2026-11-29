'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

type Frame = { ready: string[]; waiting: string[]; running: string; clock: string; out: string };
const F: Record<number, Frame> = {
  0: { ready: ['main'], waiting: [], running: '—', clock: '0.0 s', out: '' },
  1: { ready: ['ta', 'tb'], waiting: ['main (until ta is done)'], running: 'main', clock: '0.0 s', out: '' },
  2: { ready: ['tb'], waiting: ['main (until ta is done)', 'ta (timer: 1.0 s)'], running: 'ta', clock: '0.0 s', out: 'hi a' },
  3: { ready: [], waiting: ['main (until ta is done)', 'ta (timer: 1.0 s)', 'tb (timer: 1.0 s)'], running: 'tb', clock: '0.0 s', out: 'hi a · hi b' },
  4: { ready: [], waiting: ['main (until ta is done)', 'ta (timer: 1.0 s)', 'tb (timer: 1.0 s)'], running: 'nothing: loop sleeps', clock: '0.0 → 1.0 s', out: 'hi a · hi b' },
  5: { ready: ['ta', 'tb'], waiting: ['main (until ta is done)'], running: '—', clock: '1.0 s', out: 'hi a · hi b' },
  6: { ready: ['main'], waiting: [], running: 'ta, then tb', clock: '1.0 s', out: 'hi a · hi b · bye a · bye b' },
  7: { ready: [], waiting: [], running: 'main finishes', clock: '1.0 s', out: 'hi a · hi b · bye a · bye b' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(F);
  return (
    <>
      <SceneTitle sub="one thread, two lists">Inside the event loop</SceneTitle>
      <Label x={60} y={160} anchor="start" size="sm" mono>{`running now: ${f.running}`}</Label>
      <Label x={940} y={160} anchor="end" size="sm" mono tone="muted">{`clock: ${f.clock}`}</Label>
      <Box x={270} y={400} w={400} h={300} tag="READY: can run now" tone="success" />
      <Box x={730} y={400} w={420} h={300} tag="WAITING: for a timer or the network" tone="info" />
      {f.ready.map((r, i) => (
        <Label key={`r-${r}`} x={270} y={300 + i * 48} size="sm" mono tone="success">
          {r}
        </Label>
      ))}
      {f.waiting.map((w, i) => (
        <Label key={`w-${w}`} x={730} y={300 + i * 48} size="xs" mono tone="info">
          {w}
        </Label>
      ))}
      <Label x={500} y={610} size="xs" mono tone="muted">{`output: ${f.out}`}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Inside the event loop',
  steps: [
    { caption: 'The **event loop** keeps two lists. **Ready** tasks can run right now. **Waiting** tasks are paused at an `await`, waiting for a timer or for data from the network. At the start, only `main` is ready.' },
    { caption: 'The loop runs `main`. It creates tasks `ta` and `tb`, which join the ready list, then reaches `await ta`. `main` pauses and moves to waiting.' },
    { caption: 'Next ready task: `ta`. It prints `hi a`, then reaches `await asyncio.sleep(1)`. It pauses, with a timer for 1.0 s, and the thread is free again.' },
    { caption: '`tb` runs: `hi b`, then the same sleep. Now nothing is ready; everyone is waiting.' },
    {
      caption: 'What does the loop do now?',
      checkpoint: {
        prompt: 'No task is ready and the first timer is due in 1 second. What does the event loop do?',
        options: ['Checks again and again as fast as it can (busy waiting)', 'Asks the operating system to wake it when the timer is due or network data arrives', 'Exits the program'],
        answer: 1,
        explanation: 'The loop sleeps efficiently, using no CPU, until something it is waiting for happens.',
      },
    },
    { caption: 'At 1.0 s the timers fire, so `ta` and `tb` move back to **ready**.' },
    { caption: 'Each resumes right after its `await`: `bye a`, `bye b`. When `ta` finishes, `main`’s wait is over, so `main` becomes ready too.' },
    { caption: '`main` finishes after about 1 second in total. That is all the event loop does: **run ready tasks until they pause, then sleep until something they wait for happens. Repeat.**', duration: 9000 },
  ],
  Scene,
});
