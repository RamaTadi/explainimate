'use client';
import { Box, Cells, Label, LineChart, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   congestion window (the sender's estimate) accent · threshold muted, dashed
 *   other senders info · packets in flight warning · loss / timeout / drops danger
 * The run is illustrative: classic loss-based congestion control, computed below.
 */

// Simulate the congestion window, one value per round trip.
const LOSS_AT = new Set([8, 15]); // repeated ACKs reveal a loss in these rounds
const TIMEOUT_AT = 20; // the retransmission timer runs out in this round
const ROUNDS = 26;
function simulate() {
  let cw = 1;
  let ss = 16;
  const win: [number, number][] = [];
  const thr: [number, number][] = [];
  for (let r = 0; r <= ROUNDS; r++) {
    win.push([r, cw]);
    thr.push([r, ss]);
    if (LOSS_AT.has(r)) {
      ss = Math.floor(cw / 2);
      cw = ss;
    } else if (r === TIMEOUT_AT) {
      ss = Math.floor(cw / 2);
      cw = 1;
    } else if (cw < ss) cw = Math.min(cw * 2, ss);
    else cw += 1;
  }
  return { win, thr };
}
const { win: WIN, thr: THR } = simulate();

// chart geometry (kept in sync with the LineChart props)
const CX = 120;
const CY = 180;
const CW = 720;
const CH = 370;
const YMAX = 22;
const sx = (r: number) => CX + (r / ROUNDS) * CW;
const sy = (v: number) => CY + CH - (v / YMAX) * CH;
const at = (r: number) => WIN[r]![1];

// last round revealed on the chart, per step
const UNTIL: Record<number, number> = { 1: 4, 2: 8, 3: 9, 4: 20, 5: ROUNDS };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const until = UNTIL[s];
  const chart = until !== undefined;
  const upto = until ?? 0;

  return (
    <>
      <SceneTitle sub="speed up while it works, back off hard on loss">Congestion control</SceneTitle>

      {/* step 0: many senders, one busy link */}
      {['A', 'B', 'C'].map((k, i) => (
        <Box key={k} x={120} y={230 + i * 110} w={150} h={70} label={`sender ${k}`} labelSize="sm" tone="info" fill="soft" show={s === 0} />
      ))}
      <Box x={460} y={340} w={170} h={100} label="router" sub="one shared link" labelSize="sm" tone="ink" fill="surface" show={s === 0} />
      {s === 0 &&
        [0, 1, 2, 0, 1, 2].map((i, n) => (
          <Travel key={`p${n}`} path={[[195, 230 + i * 110], [375, 340]]} label="pkt" size="xs" tone={n === 5 ? 'danger' : 'warning'} absorb={n !== 5} until={n === 5 ? 0.75 : 1} duration={1} delay={0.3 + n * 0.45} />
        ))}
      <Cells x={600} y={340} cell={60} gap={8} values={['pkt', 'pkt', 'pkt', 'pkt']} highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' }} indices={false} label="router queue: full" show={s === 0} stagger={0.4} delay={0.6} />
      <Label x={460} y={480} size="sm" tone="danger" wrap={560} show={s === 0} delay={3.2}>
        no room in the queue: the next packet is dropped
      </Label>

      {/* steps 1 to 5: the congestion window over time */}
      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[0, ROUNDS]}
        yDomain={[0, YMAX]}
        xLabel="round trips →"
        yLabel="congestion window (segments)"
        series={[
          { id: 'thr', points: THR.slice(0, upto + 1), tone: 'muted', dashed: true, label: 'threshold' },
          { id: 'win', points: WIN.slice(0, upto + 1), tone: 'accent' },
        ]}
        show={chart}
      />
      {[1, 8, 16, 20].map((v) => (
        <Label key={v} x={CX - 14} y={sy(v)} size="xs" tone="faint" anchor="end" mono show={chart}>
          {String(v)}
        </Label>
      ))}

      <Label x={CX + 20} y={sy(at(4)) - 40} size="sm" tone="accent" anchor="start" show={s === 1} delay={1}>
        slow start: 1, 2, 4, 8, 16 (doubles)
      </Label>
      <Label x={sx(6.5)} y={sy(20) - 30} size="sm" tone="accent" show={s === 2} delay={1.2}>
        +1 per round trip
      </Label>
      <Label x={sx(9) + 16} y={sy(10) + 40} size="sm" tone="danger" anchor="start" show={s === 3} delay={1.4}>
        loss: halve 20 → 10
      </Label>
      <Label x={sx(15)} y={sy(16) - 34} size="sm" tone="accent" show={s === 4} delay={1.6}>
        the sawtooth (AIMD)
      </Label>
      <Label x={sx(22.5)} y={sy(15)} size="sm" tone="danger" wrap={300} show={s === 5} delay={1.6}>
        timeout: back to 1, slow start again
      </Label>

      {/* step 6: why AIMD, and the two limits */}
      <Box x={270} y={300} w={400} h={170} tag="gentle up, sharp down" label="keeps a shared link stable" sub="competing flows drift to a fair share" labelSize="sm" tone="accent" fill="soft" show={s === 6} />
      <Box x={730} y={300} w={400} h={170} tag="two limits" label="send ≤ the smaller of" sub="congestion window · receiver's window" labelSize="sm" tone="info" fill="soft" show={s === 6} delay={0.4} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={1}>
        congestion control protects the network; flow control protects the receiver
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Slow start doubles the window each round trip up to a threshold, then +1 per round trip. Loss halves it; a timeout resets it to 1.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Slow start and the sawtooth',
  steps: [
    { caption: 'Many senders share one link. When they send more than it can carry, the router\'s queue fills and packets are **dropped**: **congestion**. Nobody tells a sender the link\'s capacity, so it has to probe.', duration: 12000 },
    { caption: 'The sender keeps a **congestion window**: the most unacknowledged data it allows in flight. **Slow start** begins at 1 segment and adds one per ACK, which **doubles** it every round trip: 1, 2, 4, 8, 16.', duration: 13000 },
    { caption: 'At the **threshold** (16 here, illustrative) it switches to **congestion avoidance**: just one more segment per round trip. 17, 18, 19, 20.', duration: 10500 },
    {
      caption: 'At 20, repeated ACKs reveal a lost segment: the link was overfull. The sender **halves** the window to 10, sets the threshold there, and starts adding one again.',
      duration: 12000,
      checkpoint: {
        prompt: 'The window is 20 when repeated ACKs reveal a lost segment. What does the sender do?',
        options: ['Keeps adding one', 'Halves the window to 10', 'Stops sending until the loss is fixed', 'Doubles to 40'],
        answer: 1,
        explanation: 'A loss means "too much". Classic TCP cuts the window in half, then grows it by one per round trip again.',
      },
      notes: 'Classic loss-based behaviour. Modern defaults such as CUBIC grow along a curve and cut by less than half, but keep the same probe-and-back-off idea.',
    },
    { caption: 'Climb by one, halve on loss, climb again: **AIMD**, additive increase, multiplicative decrease. The window draws a **sawtooth** that keeps probing just below what the network can carry.', duration: 12000 },
    { caption: 'A **timeout** is a worse sign: nothing seems to get through. The window drops back to **1**, and slow start runs again up to the new, halved threshold, then +1 per round trip.', duration: 12000 },
    { caption: 'Why this shape? Gentle increases and sharp cuts keep a shared network stable, and flows competing for one link drift toward a fair share. The sender always obeys the smaller of its congestion window and the receiver\'s window.', duration: 13000 },
    { caption: 'The interview answer: slow start doubles the congestion window each round trip up to a threshold, then it grows by one per round trip. A loss halves it (AIMD, the sawtooth); a timeout resets it to one.', duration: 11000 },
  ],
  Scene,
});
