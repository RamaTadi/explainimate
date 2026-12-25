'use client';
import { Arrow, Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the server and its threads ink (idle) · a thread busy waiting danger · a thread freed by a timeout success
 *   the payment service info (danger while it hangs) · requests in flight warning
 * Pool size (4 threads) and all times are illustrative.
 */

const TH_X = 330;
const TH_Y = [270, 360, 450, 540];
const API: [number, number] = [850, 390];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pool = s <= 3;
  const stuck = c.pick<number>({ 0: 0, 1: 1, 2: 4, 3: 0 });
  const thTone = (i: number): Tone => (s === 3 ? 'success' : i < stuck ? 'danger' : s === 0 && i === 0 ? 'accent' : 'muted');

  return (
    <>
      <SceneTitle sub="every network call needs a limit on how long it may wait">Timeouts</SceneTitle>

      <Swimlane x={200} y={190} w={400} h={440} title="checkout server" sub="4 worker threads" tone="ink" show={pool} />
      {TH_Y.map((y, i) => (
        <Box key={`t${i}`} x={TH_X} y={y + 20} w={170} h={60} label={`thread ${i + 1}`} labelSize="sm" tone={thTone(i)} fill="soft" show={pool} />
      ))}
      {TH_Y.map((y, i) => (
        <Meter key={`m${i}-${s}`} x={440} y={y + 20} w={130} h={14} value={s === 3 ? 0.35 : i < stuck ? 1 : 0} tone={s === 3 ? 'success' : 'danger'} valueLabel={s === 3 ? '2 s, cut' : i < stuck ? '∞' : undefined} duration={s === 3 ? 0.8 : 6} delay={s === 2 ? 0.3 + i * 0.3 : 0.4} show={pool && (i < stuck || s === 3)} />
      ))}

      <NetNode kind="server" x={API[0]} y={API[1]} label="payment service" size={100} tone={s === 0 ? 'info' : 'danger'} glow={s === 1} show={pool} />
      <Label x={API[0]} y={API[1] + 105} size="xs" tone="danger" show={pool && s >= 1} delay={0.3}>
        hangs: never answers
      </Label>
      <Arrow from={[600, 390]} to={[API[0] - 56, API[1]]} tone={s === 0 ? 'info' : 'danger'} dashed={s >= 1} show={pool} />

      {s === 0 && <Travel key="ok-go" path={[[TH_X + 90, TH_Y[0]! + 20], [API[0] - 55, API[1]]]} label="charge" size="xs" tone="warning" absorb duration={0.9} delay={0.3} />}
      {s === 0 && <Travel key="ok-back" path={[[API[0] - 55, API[1] + 20], [TH_X + 90, TH_Y[0]! + 40]]} label="200 OK" size="xs" tone="success" absorb duration={0.9} delay={1.5} />}
      <Label x={400} y={650} size="sm" tone="muted" show={s === 0} delay={2.4}>
        normal: answer in a fraction of a second
      </Label>

      {/* the home-page request that cannot get a thread */}
      <Box x={100} y={670} w={180} h={56} label="home page" labelSize="sm" tone={s === 3 ? 'success' : 'danger'} fill="soft" show={s === 2 || s === 3} delay={s === 2 ? 1.8 : 0} />
      <Label x={420} y={670} size="sm" tone={s === 3 ? 'success' : 'danger'} anchor="start" show={s === 2 || s === 3} delay={s === 2 ? 2.4 : 1}>
        {s === 2 ? 'no free thread: the whole site is down' : 'a thread is free again: served'}
      </Label>
      <Label x={API[0]} y={210} size="sm" tone="success" wrap={260} show={s === 3} delay={0.6}>
        after 2 s: give up, reply "try again"
      </Label>

      {/* the code */}
      <CodeBlock
        x={60}
        y={190}
        w={880}
        code={`# no timeout: may wait forever if the service hangs\nrequests.post(PAYMENT_URL, json=order)\n\n# with a timeout: give up after about 2 seconds\nrequests.post(PAYMENT_URL, json=order, timeout=2)`}
        highlight={c.pick({ 4: [2, 5] })}
        highlightTone="accent"
        show={s === 4}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.6}>
        on timeout the library raises an error; catch it and return a clear failure fast
      </Label>

      {/* nested deadlines */}
      <Timeline
        x={60}
        y={230}
        w={880}
        labelW={210}
        laneH={74}
        domain={[0, 6]}
        ticks={[0, 1, 2, 3, 4, 5, 6]}
        tickFormat={(v) => `${v} s`}
        lanes={[
          { id: 'u', label: 'user waits', segments: [{ start: 0, end: 5, tone: 'info', label: '5 s' }] },
          { id: 'g', label: 'gateway', segments: [{ start: 0, end: 4, tone: 'info', label: '4 s' }] },
          { id: 'p', label: 'payment call', segments: [{ start: 0, end: 2, tone: 'accent', label: '2 s' }] },
        ]}
        show={s === 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.8}>
        inner timeouts are shorter than outer ones, and longer than a normal slow answer
      </Label>

      <Box x={500} y={330} w={620} h={120} label="timed out ≠ failed" sub="the charge may still have gone through" tone="warning" fill="soft" show={s === 6} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        retry only if the call is safe to repeat, or check the status first
      </Label>

      <Label x={500} y={400} size="md" wrap={860} show={s >= 7} delay={0.2}>
        A timeout caps how long a call may wait, so a hung dependency costs seconds instead of every thread.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stop waiting',
  steps: [
    { caption: 'A checkout server has **4 worker threads** (illustrative), each handling one request at a time. To charge a card, a thread calls the payment service over the network and waits for the answer. Normally it comes back quickly.', duration: 12000 },
    { caption: 'The payment service hangs: it accepts the connection but never answers. Thread 1 has **no timeout**, so it waits, and waits, with no limit.', duration: 10000 },
    {
      caption: 'Three more checkouts arrive and each thread gets stuck the same way. Now a request for the **home page**, which never touches payments, finds no free thread. One hung dependency has taken down the whole server.',
      duration: 13000,
      checkpoint: {
        prompt: 'All 4 threads are waiting forever on the hung payment service. A home-page request arrives. What happens?',
        options: ['It is served normally', 'It waits too: no thread is free', 'The payment service answers it'],
        answer: 1,
        explanation: 'Threads are shared by every kind of request. While all four wait on payments, nothing else can run.',
      },
    },
    { caption: 'Now each call has a **timeout** of 2 seconds: the most time it may wait. After 2 s the call is cut off, the user gets a quick "payment unavailable, try again", and the thread is **freed** for the next request.', duration: 12500 },
    { caption: 'In code it is one argument. A popular Python HTTP library waits forever unless you pass `timeout`. With it, the call raises an error after about 2 seconds, which you catch and turn into a clear failure.', duration: 11500 },
    { caption: 'Choosing the value: longer than a normal slow answer, so healthy calls are not cut off, and shorter than whoever is waiting on you. Timeouts nest: the payment call\'s 2 s fits inside the gateway\'s 4 s, inside the user\'s patience.', duration: 13000 },
    { caption: 'One subtlety: a timeout means **you stopped waiting**, not that the call failed. The charge may have gone through. Retry only if the call is safe to repeat, or check its status first.', duration: 11000 },
    { caption: 'The interview answer: every network call needs a timeout, because a dependency that hangs otherwise ties up threads until the whole service stops. Set it above normal latency and below the caller\'s deadline, and remember a timeout leaves the outcome unknown.', duration: 12500 },
  ],
  Scene,
});
