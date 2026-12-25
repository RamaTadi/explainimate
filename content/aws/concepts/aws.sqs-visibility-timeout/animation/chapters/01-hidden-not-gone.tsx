'use client';
import { Label, Meter, NetNode, Queue, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   SQS queue ink (dashed lane) · consumers success · message warning · hidden message faint
 *   visibility timer info · crash / duplicate danger
 */

const Y = 260;
const QX = 80;
const SLOT = 84;
const A: Point = [780, 230];
const B: Point = [780, 440];
const FRONT: Point = [QX + 8 + SLOT / 2, Y];

const m = (id: string, tone: Tone = 'warning') => ({ id, label: id, tone });

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 3;

  const items = c.pick({ 0: [m('m1', 'faint'), m('m2')], 1: [m('m2')], 2: [m('m2', 'faint')], 3: [m('m2', 'warning')] });
  const timer = c.pick({ 0: 0.35, 1: 0, 2: 0.6, 3: 1 });
  const timerLabel = c.pick({ 0: 'm1 hidden', 1: '', 2: 'm2 hidden', 3: 'visible again' });
  const aDown = s === 2 || s === 3;

  return (
    <>
      <SceneTitle sub="receiving hides a message; only delete removes it">Visibility timeout</SceneTitle>

      <Queue items={items} x={QX} y={Y} slot={SLOT} capacity={3} label="SQS queue" show={flow} />
      <NetNode kind="function" x={A[0]} y={A[1]} size={84} label="worker A" sub={aDown ? 'crashed' : undefined} tone={aDown ? 'danger' : 'success'} show={flow} />
      <NetNode kind="function" x={B[0]} y={B[1]} size={84} label="worker B" tone="success" glow={s === 3} show={flow} />
      <Meter x={QX} y={470} w={480} value={timer} tone={s === 3 ? 'warning' : 'info'} label="visibility timeout" valueLabel={timerLabel} duration={s === 3 ? 2 : 1.4} delay={0.6} show={flow && s !== 1} />

      {/* step 0: A receives m1; the copy travels, the original stays hidden */}
      {s === 0 && <Travel key="r0" path={[[FRONT[0], Y - 52], [FRONT[0], 150], [A[0], 150], [A[0], A[1] - 50]]} label="m1" size="xs" tone="warning" delay={0.3} duration={1.6} />}
      {/* step 1: A deletes in time */}
      {s === 1 && <Travel key="d1" path={[[A[0] - 50, A[1] + 20], [FRONT[0] + 40, Y + 20]]} label="delete m1" size="xs" tone="success" absorb delay={0.3} duration={1.2} />}
      <Label x={QX + 240} y={470} size="sm" tone="success" show={s === 1} delay={1.4}>
        deleted before the timer ran out: done once
      </Label>
      {/* step 2: A receives m2 then crashes */}
      {s === 2 && <Travel key="r2" path={[[FRONT[0], Y - 52], [FRONT[0], 150], [A[0], 150], [A[0], A[1] - 50]]} label="m2" size="xs" tone="warning" delay={0.2} duration={1.4} />}
      {/* step 3: the timer ends, B gets m2 */}
      {s === 3 && <Travel key="r3" path={[[FRONT[0], Y + 52], [FRONT[0], 360], [B[0] - 110, 360], [B[0] - 110, B[1]], [B[0] - 50, B[1]]]} label="m2" size="xs" tone="warning" delay={2.4} duration={1.6} />}
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 3} delay={3.6}>
        the crash cost nothing: the work is retried automatically
      </Label>

      {/* step 4: timeout shorter than the work -> duplicate (illustrative times) */}
      <Timeline
        x={40}
        y={220}
        w={920}
        laneH={78}
        labelW={210}
        domain={[0, 80]}
        ticks={[0, 15, 30, 45, 60, 75]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          { id: 'hide', label: 'm3 hidden', segments: [{ start: 0, end: 30, tone: 'info', label: 'timeout 30 s' }, { start: 30, end: 31, tone: 'warning' }] },
          { id: 'a', label: 'worker A', segments: [{ start: 0, end: 45, tone: 'success', label: 'processes m3 (45 s)' }] },
          { id: 'b', label: 'worker B', segments: [{ start: 31, end: 76, tone: 'danger', label: 'processes m3 again' }] },
        ]}
        cursor={c.pick({ 4: 31, 5: 80 })}
        show={s === 4 || s === 5}
      />
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 4} delay={1}>
        at 30 s SQS assumes A has failed, so m3 goes to B while A is still working
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={860} show={s === 5} delay={0.4}>
        fix: timeout comfortably longer than the slowest normal job, and a consumer safe to run twice
      </Label>

      {/* step 6: short vs long polling over 20 s (illustrative) */}
      <Timeline
        x={40}
        y={220}
        w={920}
        laneH={84}
        labelW={210}
        domain={[0, 20]}
        ticks={[0, 5, 10, 15, 20]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          {
            id: 'short',
            label: 'short polling',
            segments: [0, 2, 4, 6, 8, 10, 12].map((t) => ({ start: t, end: t + 0.6, tone: 'danger' as Tone })).concat([{ start: 14, end: 15.6, tone: 'warning' as Tone }]),
          },
          { id: 'long', label: 'long polling', segments: [{ start: 0, end: 13, tone: 'info', ghost: true, label: 'one call, waiting' }, { start: 13, end: 14.6, tone: 'warning' }] },
        ]}
        until={c.pick({ 6: 20 })}
        show={s === 6}
      />
      <Label x={500} y={540} size="sm" tone="danger" wrap={900} show={s === 6} delay={0.8}>
        short: 7 empty answers first, each one a billed request
      </Label>
      <Label x={500} y={600} size="sm" tone="info" wrap={900} show={s === 6} delay={1.4}>
        long: one call waits up to 20 s, returns when a message lands
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Receiving only hides a message for the visibility timeout. Not deleted in time, it reappears: crashes are retried, but a too-short timeout causes duplicates. Long polling waits for messages instead of returning empty.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hidden, not gone',
  steps: [
    { caption: 'Worker A receives m1. SQS does not remove it: it **hides** it from other consumers and starts a timer, the **visibility timeout** (30 seconds unless you change it).', duration: 11000 },
    { caption: 'A finishes and calls delete before the timer runs out. Now m1 is gone for good. This is the happy path: processed exactly once.', duration: 8500 },
    { caption: 'A receives m2, starts working, and crashes. It will never send the delete. The timer keeps running.', duration: 8000 },
    {
      caption: 'The timer runs out. SQS cannot tell a slow worker from a dead one, so it assumes failure and makes m2 **visible again**. Worker B receives it and does the work.',
      duration: 12000,
      checkpoint: {
        prompt: 'Worker A crashed while holding m2. What happens to m2 when the visibility timeout ends?',
        options: ['It is lost with the crashed worker', 'It becomes visible again and another worker gets it', 'SQS deletes it as failed'],
        answer: 1,
        explanation: 'Only a delete removes a message. When the timer ends without one, the message reappears in the queue.',
      },
    },
    { caption: 'The same rule bites when work is slow. A needs 45 s for m3, but the timeout is 30 s (illustrative). At 30 s m3 reappears and B starts it too: **processed twice**.', duration: 12000 },
    { caption: 'The fix: set the visibility timeout comfortably longer than your slowest normal processing time, extend it for a single long job, and keep consumers safe to run twice anyway.', duration: 11000 },
    { caption: 'Receiving is a call too. **Short polling** answers at once, often empty, so an idle worker keeps calling. **Long polling** keeps one call open for up to 20 seconds and returns as soon as a message lands: fewer empty, billed calls.', duration: 14000 },
    { caption: 'The interview answer: receiving hides a message for the visibility timeout; only a delete removes it. A crash means a retry, a too-short timeout means duplicates. Long polling cuts empty responses and cost.', duration: 11000 },
  ],
  Scene,
});
