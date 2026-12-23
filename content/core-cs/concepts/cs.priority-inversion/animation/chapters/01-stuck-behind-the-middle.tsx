'use client';
import { Label, SceneTitle, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   H (high priority) danger when blocked, else info · M (medium) accent · L (low) success
 *   L holding the lock warning · L boosted by inheritance warning · waiting = dashed ghost
 * One CPU core: only one segment runs at any moment. Time units are ILLUSTRATIVE.
 */

const BAD: Lane[] = [
  { id: 'h', label: 'H  high', segments: [{ start: 2, end: 3, tone: 'info', label: 'H' }, { start: 3, end: 10, ghost: true, label: 'blocked on the lock' }, { start: 10, end: 12, tone: 'info', label: 'H runs' }] },
  { id: 'm', label: 'M  medium', segments: [{ start: 3, end: 9, tone: 'accent', label: 'M: other work, no lock' }] },
  { id: 'l', label: 'L  low', segments: [{ start: 0, end: 2, tone: 'warning', label: 'L: lock' }, { start: 2, end: 9, ghost: true, label: 'preempted' }, { start: 9, end: 10, tone: 'warning', label: 'L' }] },
];

const FIXED: Lane[] = [
  { id: 'h', label: 'H  high', segments: [{ start: 2, end: 3, tone: 'info', label: 'H' }, { start: 3, end: 4, ghost: true }, { start: 4, end: 6, tone: 'info', label: 'H runs' }] },
  { id: 'm', label: 'M  medium', segments: [{ start: 3, end: 6, ghost: true, label: 'must wait' }, { start: 6, end: 12, tone: 'accent', label: 'M: other work' }] },
  { id: 'l', label: 'L  low', segments: [{ start: 0, end: 2, tone: 'warning', label: 'L: lock' }, { start: 3, end: 4, tone: 'warning', label: 'L↑' }] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const until = c.pick<number>({ 0: 0.01, 1: 2, 2: 3, 3: 9, 4: 12 });
  const fixUntil = c.pick<number>({ 5: 4, 6: 12 });

  return (
    <>
      <SceneTitle sub="high waits for medium, because of low's lock">Priority inversion</SceneTitle>

      <Label x={60} y={160} size="sm" tone="muted" anchor="start">
        no fix: H and L share a lock; M does not use it
      </Label>
      <Timeline x={60} y={180} w={880} laneH={52} labelW={170} domain={[0, 12]} until={until} cursor={s >= 1 && s <= 4 ? until : undefined} lanes={BAD} ticks={[0, 2, 4, 6, 8, 10, 12]} />

      <Label x={500} y={410} size="sm" tone="danger" wrap={900} show={s === 3} delay={1.4}>
        H (high) is waiting for M (medium): priorities inverted
      </Label>
      <Label x={500} y={410} size="sm" tone="danger" wrap={900} show={s === 4} delay={0.8}>
        H finishes at 12; more medium tasks would delay it further.
      </Label>

      <Label x={60} y={455} size="sm" tone="success" anchor="start" show={s >= 5}>
        priority inheritance: L runs at H&apos;s priority while H waits
      </Label>
      <Timeline x={60} y={475} w={880} laneH={52} labelW={170} domain={[0, 12]} until={fixUntil} cursor={s === 5 || s === 6 ? fixUntil : undefined} lanes={FIXED} ticks={[0, 2, 4, 6, 8, 10, 12]} show={s >= 5} />
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 6} delay={1.2}>
        H done at 6, not 12: it waits only for L&apos;s critical section
      </Label>
      <Label x={500} y={712} size="sm" wrap={900} show={s === 7} delay={0.3}>
        Also: priority ceiling, short critical sections
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stuck behind the middle',
  steps: [
    { caption: 'One CPU core and a **preemptive priority scheduler**: it always runs the highest-priority task that is ready, interrupting lower ones. Three tasks: H (high), M (medium), L (low). H and L share a lock.', duration: 11500 },
    { caption: 'L is the only task ready, so it runs and **takes the lock**.', duration: 6500 },
    { caption: 'H arrives and preempts L. H runs, then needs the lock. L holds it, so H **blocks**. That is fine if L can finish its short critical section and release.', duration: 10500 },
    {
      caption: 'But M arrives. M does not need the lock, and it outranks L, so **M runs**. L cannot run, so it cannot release the lock, so H keeps waiting, now for M. That is **priority inversion**.',
      duration: 13000,
      checkpoint: {
        prompt: 'H is blocked on the lock L holds. M arrives; it does not use the lock. Which task runs now?',
        options: ['H', 'M', 'L'],
        answer: 1,
        explanation: 'H is blocked, so it is not ready. Of the ready tasks, M outranks L, so the scheduler runs M, and L still holds the lock.',
      },
    },
    { caption: 'Only when M finishes does L run, release the lock, and let H go. H, the most important task, finished at 12. The delay is **unbounded**: more medium tasks would push it later still.', duration: 11500 },
    { caption: 'The fix: **priority inheritance**. When H blocks on L\'s lock, L temporarily **inherits** H\'s high priority. Now M arrives but cannot preempt L.', duration: 10500 },
    { caption: 'L finishes its critical section, releases the lock and drops back to low. H takes the lock and runs at once; M runs after. H finishes at **6** instead of 12.', duration: 11000 },
    { caption: 'The interview answer: priority inversion is when a high-priority task waits on a lock a low-priority task holds, and a medium task preempts the low one. Priority inheritance fixes it by running the holder at the waiter\'s priority until it releases. A priority ceiling on the lock also works.', duration: 13500 },
  ],
  Scene,
});
