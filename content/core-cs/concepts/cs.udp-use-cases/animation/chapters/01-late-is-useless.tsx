'use client';
import { Box, Cells, Label, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   UDP accent · TCP info · frames / messages sent warning
 *   lost frame danger · frozen or waiting time shown as a ghost segment
 * Times are illustrative units, not measurements.
 */

const FRAMES = [1, 2, 3, 4, 5, 6];
const LOST = 3;
const RESEND_AT = 6; // when TCP's resent frame 3 finally arrives (illustrative)

const frame = (n: number, at: number, tone: Segment['tone']): Segment => ({ start: at, end: at + 0.95, tone, label: String(n) });

const SENT: Segment[] = FRAMES.map((n) => ({ ...frame(n, n - 1, n === LOST ? 'danger' : 'warning'), label: n === LOST ? 'lost' : String(n) }));
// UDP shows each frame on time (one unit after sending); the lost one is a gap
const UDP: Segment[] = FRAMES.map((n) => (n === LOST ? { start: n, end: n + 0.95, ghost: true } : frame(n, n, 'accent')));
// TCP shows 1, 2, then freezes until 3 is resent, then plays the rest late
const TCP: Segment[] = [
  frame(1, 1, 'info'),
  frame(2, 2, 'info'),
  { start: 3, end: RESEND_AT, ghost: true, label: 'frozen' },
  ...FRAMES.filter((n) => n >= LOST).map((n) => frame(n, RESEND_AT + (n - LOST), 'info')),
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const call = s <= 3;
  const tcpShown = s >= 2;

  const lanes = [
    { id: 'sent', label: 'sent', segments: SENT },
    { id: 'udp', label: 'UDP screen', segments: s >= 1 ? UDP : [] },
    { id: 'tcp', label: 'TCP screen', segments: tcpShown ? TCP : [] },
  ];

  return (
    <>
      <SceneTitle sub="when late data is useless, do not wait for it">Why UDP?</SceneTitle>

      {/* steps 0 to 3: a live video call */}
      <Timeline lanes={lanes} x={60} y={170} w={880} laneH={76} labelW={190} domain={[0, 10.5]} until={s === 0 ? 6 : 10.5} ticks={[0, 2, 4, 6, 8, 10]} tickFormat={(v) => `t${v}`} show={call} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.6}>
        A live call sends a stream of frames. Each frame matters only at the moment it should be shown. Frame 3 is lost on the way.
      </Label>
      <Label x={500} y={470} size="sm" tone="accent" wrap={820} show={s === 1} delay={1.2}>
        UDP: a brief glitch where frame 3 should be, and everything else plays on time.
      </Label>
      <Label x={500} y={470} size="sm" tone="info" wrap={820} show={s === 2} delay={1.4}>
        TCP: the picture freezes until frame 3 is resent, then every later frame is late.
      </Label>
      <Box x={500} y={560} w={820} h={110} label="late data is useless" sub="a resent frame from the past only delays the present" labelSize="md" tone="accent" fill="soft" glow show={s === 3} delay={0.3} />

      {/* step 4: DNS, one question and one answer */}
      <Timeline
        lanes={[
          { id: 'dnsudp', label: 'DNS over UDP', segments: [{ start: 0, end: 1.95, tone: 'accent', label: 'ask + answer' }] },
          { id: 'dnstcp', label: 'over TCP', segments: [{ start: 0, end: 1.95, ghost: true, label: 'handshake' }, { start: 2, end: 3.95, tone: 'info', label: 'ask + answer' }] },
        ]}
        x={60}
        y={190}
        w={820}
        laneH={84}
        labelW={220}
        domain={[0, 4]}
        ticks={[0, 2, 4]}
        tickFormat={(v) => (v === 0 ? '0' : `${v / 2} round trip${v > 2 ? 's' : ''}`)}
        show={s === 4}
      />
      <Label x={160} y={475} size="sm" tone="muted" show={s === 4}>
        you
      </Label>
      <Label x={840} y={475} size="sm" tone="muted" show={s === 4}>
        DNS server
      </Label>
      {s === 4 && <Travel key="q" path={[[160, 520], [840, 520]]} label="example.com?" size="xs" tone="warning" absorb duration={1.4} delay={0.6} />}
      {s === 4 && <Travel key="a" path={[[840, 575], [160, 575]]} label="203.0.113.10" size="xs" tone="accent" duration={1.4} delay={2.1} />}
      <Label x={500} y={665} size="sm" tone="muted" wrap={820} show={s === 4} delay={3.4}>
        one small question, one small answer. No reply? Just ask again.
      </Label>

      {/* step 5: games, the newest update replaces a lost one */}
      <Cells x={140} y={330} cell={130} gap={10} indices={false} values={['x=10', 'x=12', 'lost', 'x=16', 'x=18']} highlight={{ 2: 'danger', 4: 'accent' }} dim={[0, 1]} label="position updates from a game" show={s === 5} stagger={0.25} />
      <Label x={500} y={460} size="sm" tone="accent" wrap={820} show={s === 5} delay={1.6}>
        Only the newest position matters. Resending x=14 now would be wasted work.
      </Label>

      {/* step 6: what the app gives up */}
      <Box x={270} y={380} w={400} h={250} tag="UDP gives up" label="delivery, order" sub="and built-in slowing down" labelSize="sm" tone="danger" fill="soft" show={s === 6} />
      <Box x={730} y={380} w={400} h={250} tag="the app adds only what it needs" label="numbers, retries" sub="glitch hiding · its own rate control" labelSize="sm" tone="accent" fill="soft" show={s === 6} delay={0.4} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Choose UDP when timeliness beats completeness: calls and games skip lost data, DNS asks once and retries.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When late data is useless',
  steps: [
    { caption: 'A live video call sends a steady stream of **frames**. Each frame is only useful at the moment it should be shown. On the way, frame 3 is lost.', duration: 10000 },
    { caption: 'Over **UDP** the receiver shows what arrives. Frame 3 leaves a brief **glitch**, and frames 4, 5 and 6 still play exactly on time.', duration: 10000 },
    {
      caption: 'Over **TCP** everything must arrive in order. Frames 4 to 6 wait while frame 3 is resent, so the picture **freezes**, and every frame after it is shown late.',
      duration: 12000,
      checkpoint: {
        prompt: 'The same call runs over TCP and frame 3 is lost. What does the viewer see?',
        options: ['A short glitch, then frames 4 to 6 on time', 'A freeze until frame 3 is resent, then everything late', 'Frame 3 is skipped silently'],
        answer: 1,
        explanation: 'TCP delivers in order, so frames 4 to 6 are held back until 3 is resent. The viewer sees a freeze, then late frames.',
      },
    },
    { caption: 'That is the rule: when **late data is useless**, resending it only delays the present. UDP lets the app skip the gap and carry on.', duration: 9500 },
    { caption: '**DNS** is one small question and one small answer. Over UDP that takes a single round trip. TCP would first spend a round trip on the handshake. If no answer comes, the client simply asks again.', duration: 12500 },
    { caption: '**Online games** send the player\'s position many times a second. A lost update is replaced by the next one, so resending an old position would be wasted work.', duration: 10000 },
    { caption: 'The price: UDP gives no delivery guarantee, no order and no built-in slowing down when the network is busy. The app adds only what it needs, such as sequence numbers, retries and its own rate control.', duration: 12500 },
    { caption: 'The interview answer: use UDP when timeliness beats completeness. Calls and games skip lost data instead of freezing for a resend; DNS fits one question and answer, retried on timeout.', duration: 10500 },
  ],
  Scene,
});
