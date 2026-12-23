'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   video export (CPU-heavy) info · text editor (interactive) success · other editors success
 *   the CPU ink · starvation danger · the boost accent
 * Slice lengths and job behaviour are illustrative.
 */

const ROW_TOP = [190, 320, 450];
const rowY = (q: number) => ROW_TOP[q]! + 55;
const slotX = (i: number) => 330 + i * 120;
const CPU: Point = [850, 375];
const IO: Point = [850, 535];
const LEVELS = [
  { title: 'Q0 · highest', sub: 'slice 2 ms' },
  { title: 'Q1 · middle', sub: 'slice 4 ms' },
  { title: 'Q2 · lowest', sub: 'run to finish' },
];

type Where = { q: number; i: number } | 'cpu' | 'io' | 'hidden';
const at = (w: Where): Point | null => (w === 'hidden' ? null : w === 'cpu' ? CPU : w === 'io' ? IO : [slotX(w.i), rowY(w.q)]);

// where each job sits at the END of each step
const PLAN: Record<string, Record<number, Where>> = {
  V: { 0: { q: 0, i: 0 }, 1: { q: 1, i: 0 }, 4: { q: 2, i: 0 }, 6: { q: 2, i: 0 }, 7: { q: 0, i: 2 }, 8: 'hidden' },
  E: { 0: { q: 0, i: 1 }, 1: { q: 0, i: 0 }, 2: 'io', 3: 'cpu', 4: 'io', 5: { q: 0, i: 0 }, 6: { q: 0, i: 0 }, 8: 'hidden' },
  E2: { 0: 'hidden', 6: { q: 0, i: 1 }, 8: 'hidden' },
  E3: { 0: 'hidden', 6: 'cpu', 8: 'hidden' },
};
const LOOK: Record<string, { label: string; tone: Tone }> = {
  V: { label: 'video', tone: 'info' },
  E: { label: 'editor', tone: 'success' },
  E2: { label: 'editor 2', tone: 'success' },
  E3: { label: 'editor 3', tone: 'success' },
};
const NOTE: Record<number, string> = {
  0: 'new jobs start at the top',
  1: 'video used its whole 2 ms: down to Q1',
  2: 'editor ran 1 ms, then waits for a key: stays in Q0',
  3: 'key pressed: editor runs at once, Q0 beats Q1',
  4: 'video used its whole 4 ms: down to Q2',
  5: 'they sorted themselves',
  6: 'Q0 never empties: video starves',
  7: 'boost: everyone back to Q0',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const board = s <= 7;

  return (
    <>
      <SceneTitle sub="queues by priority; behaviour decides the queue">Multilevel feedback queue</SceneTitle>

      {LEVELS.map((lv, q) => (
        <Swimlane key={q} x={60} y={ROW_TOP[q]!} w={640} h={110} title={lv.title} sub={lv.sub} tone={q === 2 && s === 6 ? 'danger' : 'ink'} active={(s === 1 && q === 1) || (s === 4 && q === 2) || (s === 7 && q === 0)} show={board} delay={q * 0.15} />
      ))}
      <NetNode kind="cpu" x={CPU[0]} y={195} size={80} label="CPU" show={board} />
      <Box x={CPU[0]} y={CPU[1]} w={170} h={86} tag="running" tone="muted" fill="none" dashed show={board} />
      <Box x={IO[0]} y={IO[1]} w={170} h={86} tag="waiting for input" tone="muted" fill="none" dashed show={board} />

      {Object.keys(PLAN).map((id) => {
        const p = at(c.pick<Where>(PLAN[id]!));
        const look = LOOK[id]!;
        return p ? <Box key={id} x={p[0]} y={p[1]} w={110} h={56} label={look.label} labelSize="sm" tone={look.tone} fill="soft" glow={(s === 3 && id === 'E') || (s === 7 && id === 'V')} glowTone={id === 'V' ? 'accent' : look.tone} delay={s === 7 && id === 'V' ? 0.8 : 0.2} /> : null;
      })}

      <Label x={380} y={630} size="sm" tone={s === 6 ? 'danger' : s === 7 ? 'accent' : 'muted'} wrap={640} show={board} delay={0.6}>
        {NOTE[s] ?? ''}
      </Label>
      <Label x={slotX(0) + 75} y={rowY(0)} anchor="start" size="xs" tone="success" show={s === 5} delay={0.5}>
        interactive: stays high
      </Label>
      <Label x={slotX(0) + 75} y={rowY(2)} anchor="start" size="xs" tone="info" show={s === 5} delay={0.8}>
        CPU-heavy: sank
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Several priority queues with growing slices. Use a whole slice and you drop; give up the CPU early and you stay. A periodic boost prevents starvation.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Jobs sort themselves',
  steps: [
    { caption: 'A **multilevel feedback queue** keeps several ready queues. Q0 has the highest priority and the shortest slice; lower queues get longer slices. The scheduler always runs a job from the highest non-empty queue. Two new jobs arrive: a video export and a text editor. Both start in **Q0**.', duration: 15000 },
    { caption: 'The video export runs and uses its **whole** 2 ms slice. To the scheduler that looks CPU-heavy, so the video drops one level, to Q1.', duration: 10000 },
    { caption: 'The editor runs for 1 ms, then waits for the next key press. It **gave up the CPU early**, so it stays in Q0.', duration: 9500 },
    { caption: 'A key arrives. The editor is in Q0, which beats Q1, so it gets the CPU **at once**, ahead of the video. That is fast response time for the person typing.', duration: 11000 },
    {
      caption: 'Back to the video: it gets its 4 ms slice in Q1 and uses all of it again, so it drops to **Q2**, the lowest level, where it runs to completion whenever nothing more urgent is ready.',
      duration: 12000,
      checkpoint: {
        prompt: 'The video export uses its whole 4 ms slice in Q1. Where does it go next?',
        options: ['Back to Q0', 'It stays in Q1', 'Down to Q2'],
        answer: 2,
        explanation: 'Using a whole slice is the signal for "CPU-heavy", so the job drops a level. Only giving up the CPU early keeps a job where it is.',
      },
    },
    { caption: 'Nobody told the scheduler which job was which. It **learned from behaviour**: the interactive job stays high and responsive, the long CPU-bound job sinks. This acts much like shortest job first, without needing to know job lengths in advance.', duration: 14000 },
    { caption: 'The danger: more editors arrive and Q0 is never empty. The scheduler always picks from the highest queue, so the video in Q2 never runs. That is **starvation**.', duration: 10500 },
    { caption: 'The fix is a **periodic boost**: every so often, move every job back to Q0. The video gets turns again, and a job whose behaviour changed can climb back up. It is a form of aging.', duration: 12000 },
    { caption: 'The interview answer: a multilevel feedback queue has several priority queues with growing time slices. New jobs start at the top, using a whole slice moves a job down, giving up the CPU early keeps it up, and a periodic boost prevents starvation.', duration: 12500 },
  ],
  Scene,
});
