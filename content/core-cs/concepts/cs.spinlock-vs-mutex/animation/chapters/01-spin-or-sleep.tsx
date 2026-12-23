'use client';
import { Label, SceneTitle, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   T1, the lock holder, info · T2, the waiter, accent · spinning (wasted CPU) warning
 *   context switches (sleep / wake) dashed ghost · T3, other useful work on the freed core, success
 * Time units and the cost of a switch (1 unit each) are ILLUSTRATIVE.
 */

function lanes(hold: number, withMutex: boolean): Lane[] {
  const out: Lane[] = [
    { id: 'holder', label: 'core 1', segments: [{ start: 0, end: hold, tone: 'info', label: hold > 3 ? 'T1 holds lock' : 'T1' }] },
    { id: 'spin', label: 'core 2: spin', segments: [{ start: 0, end: hold, tone: 'warning', label: 'T2 spins' }, { start: hold, end: 10, tone: 'accent', label: 'T2 runs' }] },
  ];
  if (withMutex)
    out.push({
      id: 'sleep',
      label: 'core 2: sleep',
      segments: [
        { start: 0, end: 1, ghost: true, label: 'sleep' },
        ...(hold > 1 ? [{ start: 1, end: hold, tone: 'success' as const, label: hold > 3 ? 'T3 useful work' : 'T3' }] : []),
        { start: hold, end: hold + 1, ghost: true, label: 'wake' },
        { start: hold + 1, end: 10, tone: 'accent', label: 'T2 runs' },
      ],
    });
  return out;
}

const SHORT = 2;
const LONG = 7;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const until = c.pick<number>({ 0: 0.01, 1: 10 });

  return (
    <>
      <SceneTitle sub="burn the CPU, or let the OS park you">Spinlock vs mutex</SceneTitle>

      <Label x={60} y={155} size="sm" tone="muted" anchor="start" show={s >= 1}>
        {`short hold: lock held ${SHORT} units`}
      </Label>
      <Timeline x={60} y={180} w={880} laneH={56} labelW={200} domain={[0, 10]} until={until} lanes={lanes(SHORT, s >= 2)} ticks={[0, 2, 4, 6, 8, 10]} />


      <Label x={60} y={465} size="sm" tone="muted" anchor="start" show={s >= 4}>
        {`long hold: lock held ${LONG} units`}
      </Label>
      <Timeline x={60} y={490} w={880} laneH={56} labelW={200} domain={[0, 10]} lanes={lanes(LONG, true)} ticks={[0, 2, 4, 6, 8, 10]} show={s >= 4} />

      <Label x={500} y={425} size="sm" tone="success" wrap={900} show={s === 3} delay={0.6}>
        Short hold: the spinner runs 1 unit sooner. The switches cost more than the wait.
      </Label>
      <Label x={500} y={728} size="sm" tone="warning" wrap={900} show={s === 4} delay={1.2}>
        Long hold: the spinner wastes 7 units; the sleeper lets T3 work.
      </Label>
      <Label x={500} y={728} size="sm" tone="danger" wrap={900} show={s === 5} delay={0.3}>
        One core only: the spinner keeps the holder off the CPU.
      </Label>
      <Label x={500} y={728} size="sm" wrap={900} show={s === 6} delay={0.3}>
        Short waits: spin. Long waits: sleep. Many mutexes spin, then sleep.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Spin or sleep?',
  steps: [
    { caption: 'T1 holds a lock on core 1. T2, on core 2, needs the same lock. It can wait in two ways: **spin**, looping on "is it free yet?", or **sleep**, letting the operating system park it until the lock is released.', duration: 11000 },
    { caption: 'A **spinlock** spins: T2 keeps checking and keeps core 2 busy doing nothing useful. But the instant T1 releases, T2 sees it and runs, with no help from the OS.', duration: 10500 },
    { caption: 'A regular **mutex** sleeps: the OS puts T2 to sleep, a **context switch** (saving one thread\'s state, loading another\'s), and core 2 runs other work. On release, the OS wakes T2: a second switch.', duration: 11500 },
    {
      caption: 'Here the lock is held only 2 units. The spinner starts running at 2; the sleeper only at 3, after paying for two switches. For **short holds, spinning wins**.',
      duration: 10500,
      checkpoint: {
        prompt: 'The lock is held for less time than a sleep plus a wake-up costs. Which waiter gets going sooner?',
        options: ['The spinner', 'The sleeper', 'They tie'],
        answer: 0,
        explanation: 'The spinner sees the release immediately. The sleeper still has to be woken, which costs more than the short wait it avoided.',
      },
    },
    { caption: 'Now the lock is held 7 units. The spinner burns a whole core for all 7. The sleeper pays the same two switches but frees core 2 for T3\'s **useful work**. For **long holds, sleeping wins**.', duration: 11500 },
    { caption: 'Spinning only helps when the holder runs on **another core** at the same time. On one core, a spinner keeps the CPU from the holder, so the lock cannot be released until the OS switches threads anyway.', duration: 11000 },
    { caption: 'The interview answer: a spinlock busy-waits, burning CPU but grabbing the lock the instant it is free; a mutex sleeps, freeing the CPU but paying for a sleep and wake-up. Spin for very short holds on multi-core machines; sleep for long ones.', duration: 12500 },
  ],
  Scene,
});
