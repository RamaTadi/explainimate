'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   server A info · server B accent · real time ink/faint
 *   wall-clock stamps warning · Lamport counters success · the wrong result danger
 * The 100 ms skew and the times are illustrative.
 */

const LA = 215;
const LB = 405;
const LH = 150;
const AXIS_Y = 610;
const X1 = 430; // real .000
const XR = 615; // real .020
const X2 = 800; // real .050

const CODE = `class LamportClock:
    def __init__(self):
        self.t = 0
    def tick(self):              # local event or send
        self.t += 1
        return self.t
    def receive(self, t_msg):    # a message arrives
        self.t = max(self.t, t_msg) + 1
        return self.t`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3 || (s >= 5 && s <= 6);
  const lamport = s >= 5;
  const stampTone: Tone = lamport ? 'success' : 'warning';
  const counterA = s >= 5 ? '1' : '0';
  const counterB = s === 5 ? '2' : s >= 6 ? '3' : '0';

  return (
    <>
      <SceneTitle sub="timestamps vs a counter carried on messages">Ordering events</SceneTitle>

      {/* lanes and real time */}
      <Swimlane x={60} y={LA} w={880} h={LH} title="server A" sub={lamport ? `counter: ${counterA}` : 'clock runs 100 ms fast'} tone="info" active={s === 1 || s === 5} show={lanes} />
      <Swimlane x={60} y={LB} w={880} h={LH} title="server B" sub={lamport ? `counter: ${counterB}` : 'clock on time'} tone="accent" active={s === 2 || s >= 5} show={lanes} />
      <Arrow from={[200, AXIS_Y]} to={[940, AXIS_Y]} tone="faint" label="real time →" labelSize="xs" show={lanes} />
      {[
        [X1, '.000'],
        [X2, '.050'],
      ].map(([x, t]) => (
        <Label key={String(t)} x={Number(x)} y={AXIS_Y + 30} size="xs" mono tone="faint" show={lanes}>
          {String(t)}
        </Label>
      ))}
      <Label x={XR} y={AXIS_Y + 30} size="xs" mono tone="faint" show={lanes && lamport}>
        .020
      </Label>

      {/* the two writes */}
      <Box key={`e1-${lamport}`} x={X1} y={LA + 95} w={190} h={72} label="write x = 1" sub={lamport ? 'counter 1' : 'stamp .100'} labelSize="sm" tone="info" fill="soft" glow={s === 1 || s === 5} glowTone={stampTone} show={lanes && s >= 1} delay={s === 1 || s === 5 ? 0.4 : 0} from="scale" />
      <Box key={`e3-${lamport}`} x={X2} y={LB + 95} w={190} h={72} label="write x = 2" sub={lamport ? 'counter 3' : 'stamp .050'} labelSize="sm" tone="accent" fill="soft" glow={s === 2 || s === 6} glowTone={stampTone} show={lanes && (s >= 2 && s <= 3 ? true : s >= 6)} delay={s === 2 || s === 6 ? 0.4 : 0} from="scale" />
      <Label x={X1} y={LA + 170} size="xs" tone="warning" show={s === 1} delay={1}>
        A's clock already says .100
      </Label>

      {/* step 3: last write wins by stamp */}
      <Label x={500} y={700} size="sm" tone="danger" show={s === 3} delay={0.4}>
        biggest stamp is .100, so last-write-wins keeps x = 1: the newer x = 2 is lost
      </Label>

      {/* step 4: the rules */}
      <CodeBlock x={60} y={150} w={880} lineH={40} code={CODE} highlight={[4, 5, 7, 8]} show={s === 4} />
      <Label x={500} y={590} size="sm" wrap={840} show={s === 4} delay={0.6}>
        Every message carries the sender's counter; the receiver jumps past it.
      </Label>

      {/* steps 5-6: replay with counters */}
      {s === 5 && <Travel key="msg" path={[[X1 + 40, LA + 132], [X1 + 40, LB - 10], [XR - 70, LB + 95]]} label="x = 1 · counter 1" size="xs" tone="success" absorb delay={1.2} duration={1.4} />}
      <Box key="recv" x={XR} y={LB + 95} w={170} h={72} label="receive" sub="max(0, 1) + 1 = 2" labelSize="sm" tone="accent" fill="surface" show={lanes && s >= 5} delay={s === 5 ? 2.6 : 0} from="scale" glow={s === 5} glowTone="success" />
      <Label x={500} y={700} size="sm" tone="success" show={s === 6} delay={1.2}>
        1 &lt; 3, so x = 2 is correctly the later write
      </Label>

      <Table
        x={60}
        y={180}
        columns={['question', 'wall clocks', 'Lamport counter']}
        colW={[360, 250, 270]}
        rowH={62}
        rows={[
          ['cause before effect?', 'not reliably', 'always'],
          ['real-time order?', 'roughly', 'no'],
          ['spots simultaneous?', 'no', 'no (vector clock)'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        For two unrelated events, a smaller counter only gives a consistent order, with ties broken by server id.
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Wall clocks drift, so timestamps from different servers can order events wrongly. A Lamport clock is a counter sent with every message; receivers jump to max + 1, so effects always outnumber their causes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Counters, not clocks',
  steps: [
    { caption: 'Two servers, each with its own clock. Clocks drift, and syncing them over the network is never exact. Here server A\'s clock runs 100 ms fast.', duration: 9000 },
    { caption: 'At real time .000, a client writes `x = 1` on server A. A stamps it with its own clock: .100.', duration: 7500 },
    { caption: 'Fifty milliseconds later in real time, another write, `x = 2`, lands on server B. B\'s clock is right, so it stamps .050. In reality this write came second.', duration: 9500 },
    {
      caption: 'The database resolves the conflict with **last write wins**: keep the biggest timestamp. That is .100, so it keeps `x = 1` and silently throws away the newer write.',
      duration: 11000,
      checkpoint: {
        prompt: 'Last write wins keeps the value with the biggest timestamp. Which value survives: x = 1 (stamped .100) or x = 2 (stamped .050)?',
        options: ['x = 1', 'x = 2'],
        answer: 0,
        explanation: 'A\'s fast clock gave the older write the bigger stamp, so the newer x = 2 is dropped. Timestamps from different clocks can lie about order.',
      },
    },
    { caption: 'A **Lamport clock** counts instead of reading the time. Add 1 before each event or send. Attach the counter to every message. On receiving, jump to max(own, received) + 1.', duration: 11500 },
    { caption: 'Replay with counters. A\'s write gets counter 1, and A sends it to B with the counter attached. B was at 0, so it jumps to max(0, 1) + 1 = 2.', duration: 10500 },
    { caption: 'B\'s later write gets counter 3. Anything that happens after receiving a message gets a bigger number than the event that sent it, so 1 < 3 puts the writes in the right order.', duration: 11000 },
    { caption: 'The limit: counters follow cause and effect, not real time. For two unrelated events, a smaller counter just gives a consistent order. Spotting truly simultaneous events needs a **vector clock**, one counter per server.', duration: 12500 },
    { caption: 'The interview answer: wall clocks drift, so timestamps from different servers can order events wrongly. A Lamport clock is a counter sent with every message; receivers jump to max + 1, so effects always outnumber their causes.', duration: 12000 },
  ],
  Scene,
});
