'use client';
import { Arrow, Box, Cells, Flow, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   endpoints and routers ink · links muted · the reserved circuit accent
 *   packets in flight warning · refused / idle waste danger · reassembled success
 *   another user's traffic info
 */

const N: Record<string, Point> = {
  A: [110, 420],
  R1: [330, 290],
  R2: [670, 290],
  R3: [330, 560],
  R4: [670, 560],
  B: [890, 420],
  C: [330, 160],
};
const LINKS: [string, string][] = [
  ['A', 'R1'], ['A', 'R3'], ['R1', 'R2'], ['R3', 'R4'], ['R1', 'R4'], ['R2', 'B'], ['R4', 'B'],
];
const TOP = ['A', 'R1', 'R2', 'B'].map((k) => N[k]!);
const BOTTOM = ['A', 'R3', 'R4', 'B'].map((k) => N[k]!);
const CROSS = ['A', 'R1', 'R4', 'B'].map((k) => N[k]!);
// packet n: its path and timing, chosen so they arrive in the order 2, 1, 4, 3
const PACKETS: { n: number; path: Point[]; delay: number; duration: number }[] = [
  { n: 1, path: BOTTOM, delay: 0.3, duration: 2.8 },
  { n: 2, path: TOP, delay: 0.6, duration: 2.0 },
  { n: 3, path: CROSS, delay: 0.9, duration: 3.6 },
  { n: 4, path: TOP, delay: 1.6, duration: 2.0 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 5;
  const circuit = s <= 1;
  const onTop = (a: string, b: string) => ['A-R1', 'R1-R2', 'R2-B'].includes(`${a}-${b}`);

  return (
    <>
      <SceneTitle sub="reserve a path, or share every link">Circuit vs packet switching</SceneTitle>

      {/* the network */}
      {LINKS.map(([a, b]) => (
        <Arrow key={`${a}${b}`} from={N[a]!} to={N[b]!} head="none" trim={[48, 48]} tone={circuit && onTop(a, b) ? 'accent' : 'muted'} width={circuit && onTop(a, b) ? 'bold' : 'base'} draw={false} show={net} />
      ))}
      <NetNode kind="client" x={N.A![0]} y={N.A![1]} size={90} label="A" show={net} />
      <NetNode kind="client" x={N.B![0]} y={N.B![1]} size={90} label="B" show={net} />
      {['R1', 'R2', 'R3', 'R4'].map((r) => (
        <Box key={r} x={N[r]![0]} y={N[r]![1]} w={96} h={60} label={r} labelSize="sm" tone="ink" show={net} />
      ))}

      {/* step 0: circuit set up and used */}
      <Label x={500} y={235} size="sm" tone="accent" show={circuit} delay={0.6}>
        reserved for A and B only
      </Label>
      <Flow from={[N.R1![0] + 50, N.R1![1]]} to={[N.R2![0] - 50, N.R2![1]]} tone="accent" show={s === 0} delay={1.2} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.6}>
        Steady, guaranteed rate, in order, for the whole call.
      </Label>

      {/* step 1: A is silent, C is refused */}
      <NetNode kind="client" x={N.C![0]} y={N.C![1]} size={70} label="" tone="info" show={s === 1 || s === 5} />
      <Label x={N.C![0] - 70} y={N.C![1]} size="sm" tone="info" anchor="end" show={s === 1 || s === 5}>C</Label>
      <Arrow from={[N.C![0], N.C![1] + 38]} to={[N.R1![0], N.R1![1] - 32]} head="none" tone="info" show={s === 1 || s === 5} draw={false} />
      {s === 1 && <Travel key="c" path={[[N.C![0], N.C![1] + 40], [N.R1![0], N.R1![1] - 34], [500, N.R1![1]]]} until={0.62} label="C→B" size="xs" tone="info" delay={0.6} duration={2} />}
      <Label x={560} y={160} size="sm" tone="danger" show={s === 1} delay={2.2}>
        refused: line busy
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" wrap={860} show={s === 1} delay={1}>
        A and B are silent, yet the reserved capacity sits idle.
      </Label>

      {/* steps 2-4: packets */}
      <Cells x={20} y={660} cell={48} gap={6} indices={false} values={[1, 2, 3, 4]} highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' }} label="message → packets" show={s === 2} stagger={0.15} />
      <Label x={560} y={660} size="sm" tone="muted" wrap={520} show={s === 2} delay={0.8}>
        each packet: "to B, number n"
      </Label>
      {s === 3 && PACKETS.map((p) => <Travel key={`p${p.n}`} path={p.path} label={String(p.n)} size="xs" tone="warning" absorb delay={p.delay} duration={p.duration} />)}
      <Cells x={700} y={660} cell={48} gap={6} indices={false} values={s >= 4 ? [1, 2, 3, 4] : [2, 1, 4, 3]} keys={s >= 4 ? [1, 2, 3, 4] : [2, 1, 4, 3]} highlight={s >= 4 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : { 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' }} label={s >= 4 ? 'B reorders: 1 2 3 4' : 'arrival order'} show={s === 3 || s === 4} delay={s === 3 ? 4.8 : 0} stagger={0.12} />

      {/* step 5: shared links */}
      {s === 5 && [0, 1, 2, 3, 4].map((i) => <Travel key={`ab${i}`} path={TOP} label="A" size="xs" tone="warning" absorb delay={i * 0.9} duration={2.4} />)}
      {s === 5 && [0, 1, 2, 3].map((i) => <Travel key={`cb${i}`} path={[[N.C![0], N.C![1] + 40], N.R1!, N.R2!, N.B!]} label="C" size="xs" tone="info" absorb delay={0.45 + i * 0.9} duration={1.8} />)}
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        A's and C's packets share R1→R2. Silence costs nothing; a busy link means a queue.
      </Label>

      {/* step 6: comparison */}
      <Table
        x={60}
        y={170}
        columns={['', 'circuit', 'packet']}
        colW={[240, 320, 320]}
        rowH={62}
        rows={[
          ['setup', 'path reserved first', 'none'],
          ['link use', 'one conversation', 'shared by all'],
          ['rate, delay', 'steady, guaranteed', 'varies with load'],
          ['silence', 'wasted capacity', 'free for others'],
          ['a link fails', 'session drops', 'packets reroute'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Old phone network: circuits. The internet: packets.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Circuit switching reserves a path: guaranteed, but idle capacity is wasted. Packet switching shares every link: efficient and resilient, but delay varies.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A reserved line or shared roads',
  steps: [
    { caption: '**Circuit switching**: before A and B talk, the network sets up one fixed path, A–R1–R2–B, and **reserves** capacity on every link of it for the whole session. The classic phone network worked this way.', duration: 11500 },
    { caption: 'Now A and B fall silent. The reserved line sits **idle**, yet when C wants to use R1→R2 it is **refused**: the line is busy. Reservation guarantees a rate, but wastes capacity.', duration: 11000 },
    { caption: '**Packet switching**: nothing is reserved. A cuts its message into **packets**. Each packet carries the destination address and a sequence number.', duration: 9000 },
    { caption: 'Each **router** (a device that forwards packets between networks) picks the next hop for each packet on its own. The packets take different paths and arrive in the order 2, 1, 4, 3.', duration: 11000 },
    {
      caption: 'B uses the **sequence numbers** to put them back in order: 1, 2, 3, 4. On the internet, TCP does this reordering before the app sees anything.',
      duration: 10000,
      checkpoint: {
        prompt: 'The packets arrived at B as 2, 1, 4, 3. What does B\'s application get?',
        options: ['2, 1, 4, 3: the order they arrived', '1, 2, 3, 4: reordered using sequence numbers', 'Nothing: out-of-order packets are thrown away'],
        answer: 1,
        explanation: 'Each packet carries a sequence number, so the receiver can rebuild the original order before handing the data to the application.',
      },
    },
    { caption: 'Every link is **shared**: A\'s and C\'s packets take turns on R1→R2. Silence costs nothing, so links are used efficiently. When many packets want one link, they **wait in a queue**, so delay varies.', duration: 11500 },
    { caption: 'The trade-off: circuits give a steady, guaranteed rate but waste idle capacity and drop when a link fails. Packets share links efficiently and reroute around failures, but delay varies with traffic.', duration: 11000 },
    { caption: 'The interview answer: circuit switching reserves a dedicated path for the session; packet switching splits data into addressed packets that share links, may take different paths and are reordered on arrival. The internet is packet switched.', duration: 11500 },
  ],
  Scene,
});
