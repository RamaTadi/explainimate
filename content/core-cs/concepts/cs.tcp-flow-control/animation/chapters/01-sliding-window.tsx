'use client';
import { Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sender info · receiver and its buffer accent
 *   acknowledged data success · sent, waiting for an ACK warning
 *   allowed to send now accent (inside the window) · must wait dimmed
 *   window 0 (stalled) danger · data in flight warning · ACKs success
 * Segments are numbered 1, 2, 3… for simplicity; the buffer size 4 is illustrative.
 */

const SND: readonly [number, number] = [120, 215];
const RCV: readonly [number, number] = [880, 215];
const DATA_Y = 195;
const ACK_Y = 240;
const FROM = SND[0] + 90;
const TO = RCV[0] - 90;

const STREAM = Array.from({ length: 12 }, (_, i) => i + 1);
const SX = 60;
const SY = 480;
const CELL = 64;
const GAP = 6;

interface State {
  acked: number; // highest acknowledged segment
  sent: number; // highest sent segment
  win: number | null; // advertised window (null = not yet known)
  buf: (number | null)[]; // receiver buffer, 4 slots
  app: string; // what the app did this step
  send: number[]; // segments travelling this step
  ack?: string; // ACK travelling back this step
}

const STATES: Record<number, State> = {
  0: { acked: 0, sent: 0, win: null, buf: [null, null, null, null], app: '', send: [] },
  1: { acked: 0, sent: 0, win: 4, buf: [null, null, null, null], app: '', send: [], ack: 'window 4' },
  2: { acked: 0, sent: 4, win: 4, buf: [1, 2, 3, 4], app: '', send: [1, 2, 3, 4] },
  3: { acked: 4, sent: 4, win: 2, buf: [3, 4, null, null], app: 'app read 1, 2', send: [], ack: 'ACK 5, window 2' },
  4: { acked: 4, sent: 6, win: 2, buf: [3, 4, 5, 6], app: '', send: [5, 6] },
  5: { acked: 6, sent: 6, win: 0, buf: [3, 4, 5, 6], app: 'app busy: reads nothing', send: [], ack: 'ACK 7, window 0' },
  6: { acked: 6, sent: 10, win: 4, buf: [7, 8, 9, 10], app: 'app read 3 to 6', send: [7, 8, 9, 10], ack: 'window 4' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = STATES[s];
  const main = st !== undefined;
  const { acked, sent, win, buf, app, send, ack } = st ?? STATES[0]!;

  const hi: Record<number, Tone> = {};
  const dim: number[] = [];
  STREAM.forEach((n, i) => {
    if (n <= acked) hi[i] = 'success';
    else if (n <= sent) hi[i] = 'warning';
    else if (win !== null && n <= acked + win) hi[i] = 'accent';
    else dim.push(i);
  });

  // the window bracket spans acked+1 .. acked+win
  const first = acked; // index of the first segment in the window
  const last = acked + (win ?? 0) - 1;
  const zero = win === 0;
  const left = cellX(SX, first, CELL, GAP) - CELL / 2 - 8;
  const right = zero ? left + 16 : cellX(SX, last, CELL, GAP) + CELL / 2 + 8;
  const ackDelay = s === 6 ? 0.3 : 0.6;
  const sendDelay = s === 6 ? 2.2 : 0.3;

  return (
    <>
      <SceneTitle sub="the receiver says how much room it has; the sender stays inside it">Flow control: the sliding window</SceneTitle>

      <Box x={SND[0]} y={SND[1]} w={170} h={90} label="sender" sub="fast" labelSize="sm" tone="info" fill="soft" show={main} />
      <Box x={RCV[0]} y={RCV[1]} w={170} h={90} label="receiver" sub="slow app" labelSize="sm" tone="accent" fill="soft" show={main} />

      {main && ack && <Travel key={`ack${s}`} path={[[TO, ACK_Y], [FROM, ACK_Y]]} label={ack} size="xs" tone={zero ? 'danger' : 'success'} absorb duration={1.6} delay={ackDelay} />}
      {main && send.map((n, i) => <Travel key={`d${s}-${n}`} path={[[FROM, DATA_Y], [TO, DATA_Y]]} label={String(n)} size="xs" tone="warning" absorb duration={1.4} delay={sendDelay + i * 0.35} />)}
      {s === 5 && <Travel key="probe" path={[[FROM, DATA_Y], [TO, DATA_Y]]} label="probe: room yet?" size="xs" tone="info" absorb duration={1.6} delay={2.8} />}

      {/* the receiver's buffer */}
      <Cells x={700} y={345} cell={56} gap={8} values={buf} highlight={Object.fromEntries(buf.map((v, i) => [i, v === null ? undefined : 'accent']).filter(([, t]) => t)) as Record<number, Tone>} indices={false} label="receiver buffer" show={main} delay={0} />
      <Label x={660} y={345} size="sm" tone={zero ? 'danger' : 'muted'} anchor="end" show={main && app !== ''} delay={0.2}>
        {app}
      </Label>

      {/* the sender's data and its window */}
      <Label x={SX} y={415} size="sm" tone="muted" mono anchor="start" show={main}>
        sender's data, by sequence number
      </Label>
      <Cells x={SX} y={SY} cell={CELL} gap={GAP} values={STREAM} highlight={hi} dim={dim} indices={false} show={main} />
      <Box x={(left + right) / 2} y={SY} w={right - left} h={CELL + 22} tone={zero ? 'danger' : 'accent'} fill="none" dashed strokeWidth="bold" radius={12} glow={s === 3 || s === 6} show={main && win !== null} />
      <Label x={(left + right) / 2} y={SY + 66} size="sm" tone={zero ? 'danger' : 'accent'} show={main && win !== null}>
        {zero ? 'window 0: stop' : `window ${win}`}
      </Label>

      {/* legend */}
      {[
        ['acknowledged', 'success'],
        ['sent, awaiting ACK', 'warning'],
        ['may send now', 'accent'],
        ['must wait', 'faint'],
      ].map(([t, tone], i) => (
        <Label key={t} x={70 + i * 230} y={650} size="xs" tone={tone as Tone} anchor="start" show={main && s >= 1}>
          {`■ ${t}`}
        </Label>
      ))}

      {/* step 7: flow vs congestion */}
      <Box x={270} y={380} w={400} h={250} tag="flow control" label="protects the receiver" sub="receiver advertises its window" labelSize="sm" tone="accent" fill="soft" show={s === 7} />
      <Box x={730} y={380} w={400} h={250} tag="congestion control" label="protects the network" sub="sender estimates from losses, delays" labelSize="sm" tone="info" fill="soft" show={s === 7} delay={0.4} />
      <Label x={500} y={580} size="sm" tone="muted" show={s === 7} delay={1}>
        the sender sends at most the smaller of the two
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Each ACK advertises free buffer space; the sender keeps at most that much unacknowledged, so the window slides as ACKs arrive. Window 0 means stop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The window slides',
  steps: [
    { caption: 'A fast sender, a slow receiving app. Arriving data waits in the receiver\'s **buffer**, here room for 4 segments (illustrative), until the app reads it. Send too much and the buffer overflows.', duration: 11500 },
    { caption: 'So the receiver **advertises a window**: how much free space it has. "Window 4" means the sender may have at most 4 segments sent but not yet acknowledged.', duration: 11000 },
    { caption: 'The sender sends 1 to 4 and must stop: the window is used up. Segment 5 lies outside it.', duration: 9500 },
    { caption: 'The app reads only 1 and 2. The receiver replies **ACK 5, window 2**: it has everything up to 4, but only 2 slots are free. The window **slides** right and now allows 5 and 6.', duration: 13000 },
    { caption: 'The sender sends 5 and 6, and the receiver\'s buffer is full again.', duration: 8000 },
    {
      caption: 'The app is busy and reads nothing. The receiver says **ACK 7, window 0**. The sender must **stop completely**, and only sends a tiny probe now and then to ask whether space has opened.',
      duration: 13000,
      checkpoint: {
        prompt: 'The buffer is full and the app is not reading. The next ACK says "window 0". What does the sender do?',
        options: ['Keeps sending; the receiver will drop the extras', 'Stops sending and waits, probing now and then', 'Closes the connection'],
        answer: 1,
        explanation: 'A zero window means "no room". The sender pauses and occasionally probes until the receiver advertises space again.',
      },
    },
    { caption: 'The app catches up and reads 3 to 6. The receiver sends a **window update**, "window 4", the window reopens, and segments 7 to 10 flow again.', duration: 11000 },
    { caption: '**Flow control** protects the receiver, using the window it advertises. **Congestion control** protects the network in between, using the sender\'s own estimate. The sender obeys the smaller limit.', duration: 12000 },
    { caption: 'The interview answer: each ACK advertises the free buffer space, the sender keeps no more than that unacknowledged, and the window slides as ACKs arrive. A zero window stalls the sender until the app reads.', duration: 11000 },
  ],
  Scene,
});
