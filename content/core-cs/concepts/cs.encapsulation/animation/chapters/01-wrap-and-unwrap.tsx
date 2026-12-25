'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   application data ink · TCP header (ports) info · IP header (addresses) accent
 *   frame header + trailer (MAC, check) warning · bits on the wire muted · arrived intact success
 */

const ROWS = { app: 240, tcp: 350, ip: 460, link: 570 } as const;
type Row = keyof typeof ROWS;
const LAYERS: [Row, string, string][] = [
  ['app', 'application', 'data'],
  ['tcp', 'transport', 'segment'],
  ['ip', 'internet', 'packet'],
  ['link', 'link', 'frame'],
];
type Part = { k: string; w: number; label: string; sub?: string; tone: Tone };
const PARTS: Record<string, Part> = {
  eth: { k: 'eth', w: 136, label: 'frame hdr', sub: 'router MAC', tone: 'warning' },
  ip: { k: 'ip', w: 136, label: 'IP hdr', sub: 'server IP', tone: 'accent' },
  tcp: { k: 'tcp', w: 136, label: 'TCP hdr', sub: 'port 80', tone: 'info' },
  data: { k: 'data', w: 150, label: 'GET /', sub: 'HTTP request', tone: 'ink' },
  trl: { k: 'trl', w: 76, label: 'check', tone: 'warning' },
};
const GAP = 6;
const MID = 620;

// which parts make up the unit, and on which row it sits, at each step
const UNIT: Record<number, { row: Row; parts: string[] }> = {
  0: { row: 'app', parts: ['data'] },
  1: { row: 'tcp', parts: ['tcp', 'data'] },
  2: { row: 'ip', parts: ['ip', 'tcp', 'data'] },
  3: { row: 'link', parts: ['eth', 'ip', 'tcp', 'data', 'trl'] },
  4: { row: 'link', parts: ['eth', 'ip', 'tcp', 'data', 'trl'] },
  5: { row: 'ip', parts: ['ip', 'tcp', 'data'] },
  6: { row: 'app', parts: ['data'] },
};

function layout(parts: string[]) {
  const total = parts.reduce((a, p) => a + PARTS[p]!.w, 0) + GAP * (parts.length - 1);
  let x = MID - total / 2;
  return parts.map((p) => {
    const part = PARTS[p]!;
    const cx = x + part.w / 2;
    x += part.w + GAP;
    return { ...part, cx };
  });
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stack = s <= 6;
  const unit = UNIT[Math.min(s, 6)]!;
  const receiver = s >= 5;
  const placed = layout(unit.parts);
  const unitTone = (row: Row) => (unit.row === row && stack ? 'ink' : 'faint');

  return (
    <>
      <SceneTitle sub="each layer adds its own header on the way down">Encapsulation</SceneTitle>

      <Swimlane x={40} y={150} w={920} h={505} title={receiver ? 'receiver: unwrapping, going up' : 'sender: wrapping, going down'} tone={receiver ? 'success' : 'ink'} show={stack && s !== 4} />
      {LAYERS.map(([row, name, unitName]) => (
        <Label key={`l${row}`} x={70} y={ROWS[row]} anchor="start" size="sm" weight={650} tone={unitTone(row)} show={stack && s !== 4}>
          {name}
        </Label>
      ))}
      {LAYERS.map(([row, , unitName]) => (
        <Label key={`u${row}`} x={70} y={ROWS[row] + 30} anchor="start" size="xs" tone="faint" show={stack && s !== 4 && unit.row === row} delay={0.6}>
          {`→ ${unitName}`}
        </Label>
      ))}

      {placed.map((p) => (
        <Box key={p.k} x={p.cx} y={ROWS[unit.row]} w={p.w} h={74} label={p.label} sub={p.sub} labelSize="sm" tone={p.tone} fill={p.k === 'data' ? 'surface' : 'soft'} glow={(s === 1 && p.k === 'tcp') || (s === 2 && p.k === 'ip') || (s === 3 && (p.k === 'eth' || p.k === 'trl')) || (s === 6 && p.k === 'data')} glowTone={s === 6 ? 'success' : p.tone} show={stack && s !== 4} />
      ))}

      {/* step 4: across the wire as bits */}
      <Box x={180} y={330} w={220} h={80} label="sender" sub="link layer" tone="ink" show={s === 4} />
      <Box x={820} y={330} w={220} h={80} label="receiver" sub="link layer" tone="success" show={s === 4} delay={0.2} />
      {s === 4 && <Travel key="bits" path={[[290, 330], [710, 330]]} label="0110 1001 0111 …" size="xs" tone="muted" absorb delay={0.5} duration={2.4} />}
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.4}>
        The physical layer sends the frame as bits: voltages on a cable or radio waves.
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 4} delay={1}>
        The receiver must now undo every wrapping, in reverse order.
      </Label>

      <Label x={500} y={685} size="sm" tone="success" wrap={860} show={s === 6} delay={0.6}>
        The web server reads exactly what the browser sent.
      </Label>

      {/* step 7: names */}
      <Table
        x={60}
        y={160}
        columns={['layer', 'unit', 'its header names']}
        colW={[260, 300, 320]}
        rowH={64}
        rows={[
          ['application', 'data (message)', 'the request itself'],
          ['transport', 'segment', 'ports'],
          ['internet', 'packet', 'IP addresses'],
          ['link', 'frame', 'MAC addresses'],
          ['physical', 'bits', 'none'],
        ]}
        highlightRows={{ 1: 'info', 2: 'accent', 3: 'warning' }}
        show={s === 7}
      />
      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.6}>
        Each layer reads only its own header. Switch cable for Wi-Fi and only the frame changes.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Down the stack each layer adds a header: segment (ports), packet (IP addresses), frame (MAC addresses + check). The receiver strips them in reverse.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wrap and unwrap',
  steps: [
    { caption: 'Your browser sends `GET /`, an HTTP request. At the top, the **application** layer, it is just **data**. Watch it travel down the sender\'s layers.', duration: 9000 },
    { caption: 'The **transport** layer (TCP) puts its **header** in front: a small block of control information naming the **ports**, which program it is from and for. Header + data is a **segment**.', duration: 11000 },
    { caption: 'The **internet** layer (IP) wraps the whole segment with its own header: the source and destination **IP addresses**, which machine, end to end. The result is a **packet**. IP never looks inside the segment.', duration: 11500 },
    { caption: 'The **link** layer (Ethernet or Wi-Fi) adds a header with **MAC addresses**, the hardware address of the next device on this local network, and a **trailer** with a check value to detect damage. This is a **frame**.', duration: 12500 },
    { caption: 'The frame leaves as **bits** over the cable or radio. Each layer has added one wrapping. This is **encapsulation**.', duration: 9000 },
    {
      caption: 'On the receiver it runs **up**, in reverse. The link layer checks the trailer, reads its MAC address, and strips the frame header and trailer. What is left is the **packet**, handed up to IP.',
      duration: 12000,
      checkpoint: {
        prompt: 'The frame reaches the receiver. Which header is removed first?',
        options: ['The TCP header', 'The IP header', 'The frame header (and trailer)', 'All of them at once'],
        answer: 2,
        explanation: 'Unwrapping goes in reverse: the outermost wrapping, added last by the link layer, comes off first. Then IP, then TCP.',
      },
    },
    { caption: 'IP reads its destination address and removes its header; TCP reads the port, removes its header and hands the data to the web server. This unwrapping is **decapsulation**. The server gets exactly `GET /`.', duration: 12000 },
    { caption: 'The names to remember: data at the application layer, **segment** at transport, **packet** at internet, **frame** at link, **bits** on the wire. Each layer reads only its own header.', duration: 10500 },
    { caption: 'The interview answer: encapsulation means each layer wraps the unit from above with its own header. Data becomes a segment (ports), a packet (IP addresses), a frame (MAC addresses plus a check), then bits. The receiver unwraps in reverse.', duration: 12000 },
  ],
  Scene,
});
