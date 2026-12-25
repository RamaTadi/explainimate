'use client';
import { Label, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   caller's useful work info · callee's processing muted · caller idle waiting = ghost
 *   request in flight warning · reply / callback success · a stall caused by a slow callee danger
 * Times are illustrative units, not measurements.
 */

const X = 60;
const W = 880;
const LABEL_W = 150;
const SYNC_Y = 200;
const ASYNC_Y = 470;
const LANE_H = 64;
const sx = (t: number) => X + LABEL_W + (t / 10) * (W - LABEL_W);

const syncLanes = (slow: boolean): Lane[] => [
  {
    id: 'caller',
    label: 'caller',
    segments: [
      { start: 0, end: 2, tone: 'info', label: 'work' },
      { start: 2, end: slow ? 10 : 7, ghost: true, label: slow ? 'stuck waiting' : 'waiting (idle)', tone: slow ? 'danger' : undefined },
      ...(slow ? [] : [{ start: 7, end: 9, tone: 'info' as const, label: 'use reply' }]),
    ],
  },
  { id: 'svc', label: 'service', segments: [{ start: 2, end: slow ? 10 : 7, tone: slow ? 'danger' : 'muted', label: slow ? 'very slow' : 'processing' }] },
];

const asyncLanes = (slow: boolean): Lane[] => [
  {
    id: 'caller',
    label: 'caller',
    segments: [
      { start: 0, end: 2, tone: 'info', label: 'work' },
      ...(slow
        ? [{ start: 2, end: 10, tone: 'info' as const, label: 'carries on with other work' }]
        : [
            { start: 2, end: 7, tone: 'info' as const, label: 'other work' },
            { start: 7, end: 8.5, tone: 'success' as const, label: 'result' },
            { start: 8.5, end: 10, tone: 'info' as const, label: 'more' },
          ]),
    ],
  },
  { id: 'svc', label: 'service', segments: [{ start: 2, end: slow ? 10 : 7, tone: 'muted', label: slow ? 'slow, nobody waits' : 'processing' }] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 6;
  const slow = s === 6;
  const syncUntil = c.pick({ 0: 0, 1: 2.05, 2: 7, 3: 9, 6: 10 });
  const asyncUntil = c.pick({ 0: 0, 4: 7, 5: 10 });

  return (
    <>
      <SceneTitle sub="wait for the reply, or hand off and carry on">Sync vs async</SceneTitle>

      {/* synchronous */}
      <Label x={X} y={SYNC_Y - 30} size="sm" anchor="start" tone="ink" weight={650} show={lanes}>
        synchronous: the caller waits
      </Label>
      <Timeline lanes={syncLanes(slow)} x={X} y={SYNC_Y} w={W} laneH={LANE_H} domain={[0, 10]} until={syncUntil} show={lanes} />
      {s === 1 && <Travel key="sreq" path={[[sx(2), SYNC_Y + 32], [sx(2), SYNC_Y + 96]]} label="request" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      {s === 3 && <Travel key="srep" path={[[sx(7), SYNC_Y + 96], [sx(7), SYNC_Y + 32]]} label="reply" size="xs" tone="success" absorb delay={0.2} duration={1} />}
      <Label x={sx(4.5)} y={SYNC_Y + 158} size="xs" tone="muted" show={s === 2} delay={0.9}>
        the caller can do nothing else meanwhile
      </Label>
      <Label x={sx(6)} y={SYNC_Y + 158} size="xs" tone="danger" show={slow} delay={0.8}>
        a slow service makes the caller slow too
      </Label>

      {/* asynchronous */}
      <Label x={X} y={ASYNC_Y - 30} size="sm" anchor="start" tone="ink" weight={650} show={lanes && s >= 4}>
        asynchronous: the caller carries on
      </Label>
      <Timeline lanes={asyncLanes(slow)} x={X} y={ASYNC_Y} w={W} laneH={LANE_H} domain={[0, 10]} until={asyncUntil} show={lanes && s >= 4} />
      {s === 4 && <Travel key="areq" path={[[sx(2), ASYNC_Y + 32], [sx(2), ASYNC_Y + 96]]} label="hand off" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      {s === 5 && <Travel key="acb" path={[[sx(7), ASYNC_Y + 96], [sx(7), ASYNC_Y + 32]]} label="callback" size="xs" tone="success" glow absorb delay={0.2} duration={1.2} />}
      <Label x={sx(7)} y={ASYNC_Y + 158} size="xs" tone="success" show={s === 5} delay={1.6}>
        result arrives later: a callback
      </Label>
      <Label x={sx(6)} y={ASYNC_Y + 158} size="xs" tone="muted" show={slow} delay={1.2}>
        the work just waits in line; the caller is unaffected
      </Label>

      {/* step 7: when to use which */}
      <Table
        x={50}
        y={190}
        columns={['', 'synchronous', 'asynchronous']}
        colW={[200, 330, 370]}
        rowH={70}
        rows={[
          ['caller', 'waits for the reply', 'continues at once'],
          ['result', 'right away', 'later, by callback'],
          ['slow callee', 'slows the caller', 'work waits, caller fine'],
          ['use for', 'need the answer now', 'work that can wait'],
          ['checkout', 'charge the card', 'send the email'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        Sync: send and wait, simple but coupled. Async: hand off and continue, decoupled but the result comes later.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wait or carry on',
  steps: [
    { caption: 'A **caller** (say, a checkout service) needs another service to do something. Time runs left to right. The caller has two ways to ask.', duration: 8500 },
    { caption: '**Synchronous**: the caller does some work, then sends a **request** to the service.', duration: 8000 },
    { caption: 'Now it **waits**. The dashed bar is idle time: the caller is blocked, doing nothing, until the reply comes back. Like staying on a phone call until you get an answer.', duration: 11000 },
    { caption: 'The **reply** arrives and only then does the caller continue. Simple: when the call returns, you have the answer in hand.', duration: 9000 },
    {
      caption: '**Asynchronous**: the caller hands the work off and immediately **carries on** with other work, while the service processes in the background. Like sending a text message.',
      duration: 11500,
      checkpoint: {
        prompt: 'The caller hands the work to the service asynchronously. What does the caller do while the service is processing?',
        options: ['Waits idle for the reply', 'Carries on with other work', 'Cancels the request'],
        answer: 1,
        explanation: 'Asynchronous means the caller does not block. It continues at once and learns the result later.',
      },
    },
    { caption: 'When the service finishes, the result reaches the caller later, through a **callback**: the service calls back, or sends a notification, when it is done.', duration: 10000 },
    { caption: 'Now the service is very slow. The synchronous caller is **stuck** for the whole time. The asynchronous caller is not affected: the work just waits until the service catches up. The two sides are **decoupled**.', duration: 13000 },
    { caption: 'So the choice is about the caller\'s needs. Need the answer to continue, like charging a card? Synchronous. Work that can finish later, like an email? Asynchronous, at the cost of tracking results that arrive later.', duration: 13000 },
    { caption: 'The interview answer: synchronous means send and wait, so the caller is slowed or broken by the callee. Asynchronous means hand off and continue, getting the result later. Use sync when you need the answer now, async for work that can wait.', duration: 12000 },
  ],
  Scene,
});
