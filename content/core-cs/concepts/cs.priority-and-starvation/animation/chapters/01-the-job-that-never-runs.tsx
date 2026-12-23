'use client';
import { Arrow, Box, Counter, Label, SceneTitle, Timeline, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   low-priority job L info · urgent jobs H warning
 *   starvation danger · aging (the fix) success · the moment that matters accent
 * A bigger number means more urgent. Times and priorities are illustrative.
 */

const L = (start: number, end: number, label = 'L'): Segment => ({ start, end, tone: 'info', label });
const H = (start: number, end: number, label = 'H'): Segment => ({ start, end, tone: 'warning', label });

const PREEMPT: Lane[] = [
  { id: 'pre', label: 'preemptive', segments: [L(0, 1), H(1, 3), L(3, 5)] },
  { id: 'non', label: 'non-preempt.', segments: [L(0, 3), H(3, 5)] },
];

const hs = (n: number) => Array.from({ length: n }, (_, i) => H(i * 2, i * 2 + 2, `H${i + 1}`));
const STARVE = (until: number): Lane[] => [
  { id: 'cpu', label: 'CPU', segments: hs(7) },
  { id: 'L', label: 'job L', segments: [{ start: 0, end: until, ghost: true, label: 'ready, waiting' }] },
];
const AGING: Lane[] = [
  { id: 'cpu', label: 'CPU', segments: [...hs(5), L(10, 13), H(13, 14, 'H6')] },
  { id: 'L', label: 'job L', segments: [{ start: 0, end: 10, ghost: true, label: 'waiting, priority rising' }, L(10, 13, 'runs')] },
];

const TL = { x: 60, y: 300, w: 880, laneH: 96, labelW: 170 };
const sx = (v: number, max: number) => TL.x + TL.labelW + (v / max) * (TL.w - TL.labelW);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const starve = s === 3 || s === 4;
  const aging = s === 5 || s === 6;
  const agingPrio = c.pick<number>({ 0: 1, 6: 6 });

  return (
    <>
      <SceneTitle sub="the most important ready job runs first">Priority and starvation</SceneTitle>

      {/* step 0: the rule */}
      <Box x={330} y={330} w={260} h={130} label="job L" sub="priority 1" tone="info" fill="soft" show={s === 0} />
      <Box x={670} y={330} w={260} h={130} label="job H" sub="priority 5" tone="warning" fill="soft" show={s === 0} delay={0.3} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.7}>
        both ready: H runs first (bigger number = more urgent)
      </Label>

      {/* steps 1-2: preemptive vs non-preemptive */}
      <Timeline lanes={PREEMPT} x={TL.x} y={TL.y} w={TL.w} laneH={TL.laneH} labelW={TL.labelW} domain={[0, 5]} ticks={[0, 1, 3, 5]} show={s === 1 || s === 2} until={s === 1 ? 1 : 5} />
      <Arrow from={[sx(1, 5), 220]} to={[sx(1, 5), TL.y + 8]} tone="warning" show={s === 1 || s === 2} delay={0.4} />
      <Label x={sx(1, 5) + 16} y={235} anchor="start" size="sm" tone="warning" show={s === 1 || s === 2} delay={0.4}>
        H arrives at 1 ms
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={820} show={s === 2} delay={1}>
        preemptive: H starts at once · non-preemptive: H waits for L to finish
      </Label>

      {/* steps 3-4: starvation */}
      <Timeline lanes={STARVE(s === 3 ? 6 : 14)} x={TL.x} y={TL.y} w={TL.w} laneH={TL.laneH} labelW={TL.labelW} domain={[0, 14]} until={s === 3 ? 6 : 14} ticks={[0, 2, 4, 6, 8, 10, 12, 14]} show={starve} />
      <Label x={500} y={230} size="sm" tone="muted" wrap={820} show={starve}>
        a new urgent job arrives every 2 ms
      </Label>
      <Label x={500} y={610} size="md" tone="danger" show={s === 4} delay={1.2}>
        L is ready, yet never runs: starvation
      </Label>

      {/* steps 5-6: aging */}
      <Timeline lanes={AGING} x={TL.x} y={TL.y} w={TL.w} laneH={TL.laneH} labelW={TL.labelW} domain={[0, 14]} until={s === 5 ? 8 : 14} ticks={[0, 2, 4, 6, 8, 10, 12, 14]} show={aging} />
      {[0, 2, 4, 6, 8, 10].map((t, i) => (
        <Label key={t} x={sx(t, 14) + 14} y={TL.y + TL.laneH * 2 + 66} size="xs" tone={t === 10 ? 'accent' : 'success'} show={aging && (s === 6 || t <= 8)} delay={s === 5 ? 0.3 + i * 0.25 : t === 10 ? 1 : 0}>
          {String(i + 1)}
        </Label>
      ))}
      <Label x={TL.x} y={TL.y + TL.laneH * 2 + 66} anchor="start" size="xs" tone="faint" show={aging}>
        L's priority
      </Label>
      <Counter x={820} y={225} value={s === 5 ? 5 : agingPrio} size="lg" tone={s === 6 ? 'accent' : 'success'} label="L's PRIORITY" show={aging} />
      <Label x={380} y={225} size="sm" tone="muted" wrap={520} show={aging}>
        +1 for every 2 ms of waiting; must beat H's 5
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={820} show={s === 6} delay={1.2}>
        at 10 ms L reaches 6, beats 5, and finally runs
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Priority scheduling runs the most important ready job. Endless urgent work starves the rest; aging raises a waiting job's priority until it runs.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The job that never runs',
  steps: [
    { caption: '**Priority scheduling**: every job has a priority number, and the scheduler always runs the most important ready job. Here a bigger number means more urgent, so H (priority 5) goes before L (priority 1).', duration: 11500 },
    { caption: 'L is alone, so it runs. At 1 ms an urgent job H arrives. What happens to L depends on one design choice.', duration: 8500 },
    { caption: '**Preemptive**: the scheduler takes the CPU from L at once, runs H, then lets L continue. **Non-preemptive**: H waits until L finishes. Preemptive reacts faster to urgent work; non-preemptive is simpler but can leave urgent work stuck.', duration: 14000 },
    { caption: 'Now urgent jobs keep coming: a new H arrives every 2 ms. Each time the CPU frees up, there is an H with priority 5 ready, and L, with priority 1, loses again.', duration: 11000 },
    {
      caption: 'L is ready the whole time: it is not waiting for a lock or for input. It simply never wins. A ready job that is passed over forever is **starving**. The system keeps working; one job just never makes progress.',
      duration: 13000,
      checkpoint: {
        prompt: 'Urgent priority-5 jobs keep arriving forever. When does L (priority 1) get the CPU?',
        options: ['After a few H jobs, when it is its turn', 'Never, as long as H jobs keep coming', 'Only after a time quantum expires'],
        answer: 1,
        explanation: 'Priority scheduling only asks "who is most important right now?". There is always a ready H, so L never qualifies. Nothing in the rule makes waiting count.',
      },
    },
    { caption: 'The fix is **aging**: the longer a job waits, the higher its priority climbs. Here L gains +1 for every 2 ms it waits: 1, 2, 3, 4, 5.', duration: 10500 },
    { caption: 'At 10 ms L reaches priority 6, which beats the newcomers\' 5, so L finally runs. After it runs, its priority returns to normal. Urgent work still usually goes first, but **every job is guaranteed to run eventually**.', duration: 14000 },
    { caption: 'The interview answer: priority scheduling runs the most important ready job, preemptively or not. If urgent work never stops, low-priority jobs starve; aging raises a job\'s priority as it waits so it eventually runs.', duration: 11000 },
  ],
  Scene,
});
